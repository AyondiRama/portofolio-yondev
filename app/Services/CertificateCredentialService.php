<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Certificate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Issues the app-owned second credential layer for a certificate.
 *
 * Layer one belongs to the issuing organisation (credential_id / credential_url).
 * Layer two is generated here: a public code such as "AYONDEV(K7M2QX)", a secret
 * unlock key that is only shown once and stored hashed, plus a locked archive and
 * a watermarked thumbnail that carry the code.
 */
class CertificateCredentialService
{
    public const PLACEMENT_FILENAME = 'filename';

    public const PLACEMENT_THUMBNAIL = 'thumbnail';

    public const PLACEMENT_BOTH = 'both';

    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    /**
     * @return array{
     *     code: string,
     *     secret: string,
     *     fingerprint: string,
     *     placement: string,
     *     locked_file_path: string|null,
     *     thumbnail_path: string|null
     * }
     */
    public function generate(Certificate $certificate, string $holderName, string $placement): array
    {
        $code = $this->makeCode();
        $secret = Str::random(40);
        $fingerprint = $this->fingerprint($code, $secret);

        $this->deleteGeneratedFiles($certificate);

        $lockedPath = $this->wantsFilename($placement)
            ? $this->writeLockedArchive($certificate, $code, $fingerprint)
            : null;

        $thumbnailPath = $this->wantsThumbnail($placement)
            ? $this->writeThumbnail($certificate, $code, $holderName, $fingerprint)
            : null;

        $certificate->forceFill([
            'holder_name' => $holderName,
            'app_credential_code' => $code,
            'app_credential_secret_hash' => Hash::make($secret),
            'app_credential_fingerprint' => $fingerprint,
            'app_credential_placement' => $placement,
            'app_credential_generated_at' => now(),
            'locked_file_path' => $lockedPath,
            'credential_thumbnail_path' => $thumbnailPath,
        ])->save();

        $certificate->refresh();

        return [
            'code' => $code,
            'secret' => $secret,
            'fingerprint' => $fingerprint,
            'placement' => $placement,
            'locked_file_path' => $lockedPath,
            'thumbnail_path' => $thumbnailPath,
        ];
    }

    public function verifySecret(Certificate $certificate, string $secret): bool
    {
        if ($secret === '' || ! is_string($certificate->app_credential_secret_hash)) {
            return false;
        }

        return Hash::check($secret, $certificate->app_credential_secret_hash);
    }

    /**
     * Rewrites the locked archive when the original private file changes.
     */
    public function syncLockedArchive(Certificate $certificate): void
    {
        $source = (string) $certificate->private_file_path;
        $target = (string) $certificate->locked_file_path;

        if ($target === '' || $source === '' || ! Storage::disk('local')->exists($source)) {
            return;
        }

        Storage::disk('local')->put($target, Storage::disk('local')->get($source));
    }

    public function deleteGeneratedFiles(Certificate $certificate): void
    {
        if (filled($certificate->locked_file_path) && Storage::disk('local')->exists($certificate->locked_file_path)) {
            Storage::disk('local')->delete($certificate->locked_file_path);
        }

        if (filled($certificate->credential_thumbnail_path) && Storage::disk('public')->exists($certificate->credential_thumbnail_path)) {
            Storage::disk('public')->delete($certificate->credential_thumbnail_path);
        }
    }

    public function makeCode(): string
    {
        return 'AYONDEV('.self::randomToken(6).')';
    }

    private function fingerprint(string $code, string $secret): string
    {
        $digest = strtoupper(substr(hash('sha256', $code.'|'.$secret), 0, 16));

        return implode('-', str_split($digest, 4));
    }

    private function randomToken(int $length): string
    {
        $max = strlen(self::ALPHABET) - 1;
        $token = '';

        for ($i = 0; $i < $length; $i++) {
            $token .= self::ALPHABET[random_int(0, $max)];
        }

        return $token;
    }

    private function wantsFilename(string $placement): bool
    {
        return in_array($placement, [self::PLACEMENT_FILENAME, self::PLACEMENT_BOTH], true);
    }

    private function wantsThumbnail(string $placement): bool
    {
        return in_array($placement, [self::PLACEMENT_THUMBNAIL, self::PLACEMENT_BOTH], true);
    }

    private function writeLockedArchive(Certificate $certificate, string $code, string $fingerprint): ?string
    {
        $source = (string) $certificate->private_file_path;

        if ($source === '' || ! Storage::disk('local')->exists($source)) {
            return null;
        }

        $extension = strtolower(pathinfo($source, PATHINFO_EXTENSION)) ?: 'pdf';
        $slug = Str::slug(str_replace(['(', ')'], ' ', $code), '-');
        $digest = strtolower(str_replace('-', '', $fingerprint));
        $path = 'certificates/locked/'.$slug.'-'.$digest.'.'.$extension;

        Storage::disk('local')->put($path, Storage::disk('local')->get($source));

        return $path;
    }

    private function writeThumbnail(
        Certificate $certificate,
        string $code,
        string $holderName,
        string $fingerprint,
    ): string {
        $escape = static fn (string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_XML1, 'UTF-8');

        $svg = sprintf(
            <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400" role="img" aria-label="%1$s">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0B1220"/>
      <stop offset="1" stop-color="#111C31"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" fill="url(#bg)"/>
  <rect x="16" y="16" width="608" height="368" rx="20" fill="none" stroke="#2563EB" stroke-opacity="0.55" stroke-width="2"/>
  <text x="48" y="70" fill="#93C5FD" font-family="ui-sans-serif, system-ui, sans-serif" font-size="16" font-weight="700" letter-spacing="4">AYONDEV</text>
  <text x="48" y="96" fill="#64748B" font-family="ui-monospace, monospace" font-size="11" letter-spacing="3">KREDENSIAL APLIKASI / APP CREDENTIAL</text>
  <text x="48" y="180" fill="#F8FAFC" font-family="ui-monospace, monospace" font-size="38" font-weight="700">%2$s</text>
  <text x="48" y="222" fill="#CBD5E1" font-family="ui-sans-serif, system-ui, sans-serif" font-size="18" font-weight="600">%3$s</text>
  <text x="48" y="250" fill="#64748B" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13">%4$s</text>
  <rect x="48" y="286" width="248" height="36" rx="8" fill="#0F2A4D" stroke="#1D4ED8" stroke-opacity="0.6"/>
  <text x="62" y="309" fill="#93C5FD" font-family="ui-monospace, monospace" font-size="12">FINGERPRINT %5$s</text>
  <text x="592" y="352" text-anchor="end" fill="#475569" font-family="ui-monospace, monospace" font-size="10" letter-spacing="2">DOKUMEN TERKUNCI - AYONDEV</text>
</svg>
SVG,
            $escape('Kredensial '.$code),
            $escape($code),
            $escape($holderName),
            $escape((string) $certificate->issuer),
            $escape($fingerprint),
        );

        $slug = Str::slug(str_replace(['(', ')'], ' ', $code), '-');
        $path = 'certificates/credentials/'.$slug.'.svg';

        Storage::disk('public')->put($path, $svg);

        return $path;
    }
}
