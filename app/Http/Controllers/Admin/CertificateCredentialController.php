<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\GenerateCertificateCredentialRequest;
use App\Models\Certificate;
use App\Services\AuditLogger;
use App\Services\CertificateCredentialService;
use Illuminate\Http\RedirectResponse;

class CertificateCredentialController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function store(
        GenerateCertificateCredentialRequest $request,
        CertificateCredentialService $credentials,
        Certificate $certificate,
    ): RedirectResponse {
        $result = $credentials->generate(
            $certificate,
            (string) $request->validated('holder_name'),
            (string) $request->validated('placement'),
        );

        $this->auditLogger->log(
            event: 'credential_generated',
            auditableType: Certificate::class,
            auditableId: $certificate->id,
            newValues: [
                'app_credential_code' => $result['code'],
                'app_credential_fingerprint' => $result['fingerprint'],
                'placement' => $result['placement'],
                'has_locked_archive' => $result['locked_file_path'] !== null,
                'has_thumbnail' => $result['thumbnail_path'] !== null,
            ],
            request: $request,
        );

        $message = $result['locked_file_path'] === null
            ? "Kredensial aplikasi \"{$result['code']}\" dibuat, tetapi berkas PDF asli belum tersedia sehingga arsip terkunci belum bisa diunduh."
            : "Kredensial aplikasi \"{$result['code']}\" berhasil dibuat. Simpan kunci rahasianya sekarang, kunci hanya ditampilkan sekali.";

        return back()
            ->with('success', $message)
            ->with('credential', $result);
    }
}
