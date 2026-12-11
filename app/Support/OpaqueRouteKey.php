<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Str;
use InvalidArgumentException;
use RuntimeException;

/**
 * Generates and verifies deterministic, scope-bound opaque route keys.
 *
 * Replaces sequential database primary keys in CRUD URLs so callers cannot
 * enumerate records, infer record counts, or replay tokens across resource types.
 */
final class OpaqueRouteKey
{
    private const CIPHER = 'aes-128-cbc';

    private const IV_BYTES = 16;

    private const CIPHERTEXT_BYTES = 16;

    private const MAC_BYTES = 12;

    public static function encode(string $scope, int|string $id): string
    {
        $numericId = (int) $id;

        if ($numericId <= 0) {
            throw new InvalidArgumentException('Opaque route keys require a positive integer identifier.');
        }

        [$encKey, $macKey] = self::deriveKeys($scope);
        $iv = substr(hash_hmac('sha256', "iv|{$scope}|{$numericId}", $macKey, true), 0, self::IV_BYTES);

        // Wasmer Edge serves PHP compiled to wasm32, where the 64-bit "J" pack
        // code raises a ValueError, so the identifier is carried as two
        // big-endian 32-bit words instead. Both branches emit the same eight
        // bytes for any identifier that fits in 32 bits.
        $identifier = PHP_INT_SIZE >= 8
            ? pack('N2', $numericId >> 32, $numericId & 0xFFFFFFFF)
            : pack('N2', 0, $numericId);

        $ciphertext = openssl_encrypt($identifier, self::CIPHER, $encKey, OPENSSL_RAW_DATA, $iv);

        if ($ciphertext === false || strlen($ciphertext) !== self::CIPHERTEXT_BYTES) {
            throw new RuntimeException('Failed to encrypt opaque route key.');
        }

        $payload = $iv.$ciphertext;
        $mac = substr(hash_hmac('sha256', $scope.'|'.$payload, $macKey, true), 0, self::MAC_BYTES);

        return rtrim(strtr(base64_encode($payload.$mac), '+/', '-_'), '=');
    }

    public static function decode(string $scope, string $token): ?int
    {
        if (! preg_match('/^[A-Za-z0-9_-]{32,80}$/', $token)) {
            return null;
        }

        $padded = strtr($token, '-_', '+/');
        $remainder = strlen($padded) % 4;
        if ($remainder !== 0) {
            $padded .= str_repeat('=', 4 - $remainder);
        }

        $raw = base64_decode($padded, true);
        if ($raw === false || strlen($raw) !== self::IV_BYTES + self::CIPHERTEXT_BYTES + self::MAC_BYTES) {
            return null;
        }

        [$encKey, $macKey] = self::deriveKeys($scope);
        $payload = substr($raw, 0, self::IV_BYTES + self::CIPHERTEXT_BYTES);
        $mac = substr($raw, self::IV_BYTES + self::CIPHERTEXT_BYTES, self::MAC_BYTES);
        $expectedMac = substr(hash_hmac('sha256', $scope.'|'.$payload, $macKey, true), 0, self::MAC_BYTES);

        if (! hash_equals($expectedMac, $mac)) {
            return null;
        }

        $iv = substr($payload, 0, self::IV_BYTES);
        $ciphertext = substr($payload, self::IV_BYTES, self::CIPHERTEXT_BYTES);
        $plaintext = openssl_decrypt($ciphertext, self::CIPHER, $encKey, OPENSSL_RAW_DATA, $iv);

        if ($plaintext === false || strlen($plaintext) !== 8) {
            return null;
        }

        $unpacked = unpack('Nhi/Nlo', $plaintext);
        if (! is_array($unpacked) || ! isset($unpacked['hi'], $unpacked['lo'])) {
            return null;
        }

        $identifier = ($unpacked['hi'] * 4294967296) + $unpacked['lo'];
        if ($identifier <= 0) {
            return null;
        }

        return (int) $identifier;
    }

    /**
     * @return array{0: string, 1: string}
     */
    private static function deriveKeys(string $scope): array
    {
        $configured = (string) config('app.key', '');
        if ($configured === '') {
            throw new RuntimeException('Application encryption key is not configured.');
        }

        $rawKey = Str::startsWith($configured, 'base64:')
            ? (base64_decode(substr($configured, 7), true) ?: $configured)
            : $configured;

        $encKey = substr(hash_hmac('sha256', "opaque-enc|{$scope}", $rawKey, true), 0, 16);
        $macKey = hash_hmac('sha256', "opaque-mac|{$scope}", $rawKey, true);

        return [$encKey, $macKey];
    }
}
