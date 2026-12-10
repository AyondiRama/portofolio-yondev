<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveCertificateRequest;
use App\Models\Certificate;
use App\Services\AuditLogger;
use App\Services\CertificateCredentialService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CertificateController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly CertificateCredentialService $credentials,
    ) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Admin/Certificates/Index', [
            'certificates' => Certificate::select([
                'id',
                'title',
                'issuer',
                'credential_id',
                'verification_code',
                'holder_name',
                'app_credential_code',
                'app_credential_fingerprint',
                'app_credential_placement',
                'credential_thumbnail_path',
                'locked_file_path',
                'status',
                'issue_date',
                'sort_order',
            ])
                ->withCount('verifications')
                ->orderBy('sort_order')
                ->get(),
            // Pulled once so the one-time secret never rides along in shared flash props.
            'credential' => $request->session()->pull('credential'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Certificates/Form');
    }

    public function store(SaveCertificateRequest $request): RedirectResponse
    {
        $validated = $request->safe()->except(['private_file']);
        $code = $validated['verification_code'] ?: ('AYONDEV-CERT-'.strtoupper(Str::random(6)));

        $privatePath = $request->hasFile('private_file')
            ? $request->file('private_file')->store('certificates', 'local')
            : 'certificates/'.Str::random(32).'.pdf';

        $certificate = Certificate::create([
            ...$validated,
            'verification_code' => $code,
            'private_file_path' => $privatePath,
        ]);

        $this->auditLogger->log(
            event: 'created',
            auditableType: Certificate::class,
            auditableId: $certificate->id,
            newValues: $certificate->toArray(),
            request: $request,
        );

        return redirect()->route('admin.certificates.index')
            ->with('success', "Sertifikat \"{$certificate->title}\" berhasil diterbitkan.");
    }

    public function edit(Certificate $certificate): Response
    {
        return Inertia::render('Admin/Certificates/Form', [
            'certificate' => $certificate,
        ]);
    }

    public function update(SaveCertificateRequest $request, Certificate $certificate): RedirectResponse
    {
        $oldValues = $certificate->toArray();
        $validated = $request->safe()->except(['private_file']);

        if ($request->hasFile('private_file')) {
            if ($certificate->private_file_path && Storage::disk('local')->exists($certificate->private_file_path)) {
                Storage::disk('local')->delete($certificate->private_file_path);
            }

            $validated['private_file_path'] = $request->file('private_file')->store('certificates', 'local');
        }

        $certificate->update($validated);

        if ($request->hasFile('private_file')) {
            $this->credentials->syncLockedArchive($certificate->refresh());
        }

        $this->auditLogger->log(
            event: 'updated',
            auditableType: Certificate::class,
            auditableId: $certificate->id,
            oldValues: $oldValues,
            newValues: $certificate->fresh()?->toArray(),
            request: $request,
        );

        return redirect()->route('admin.certificates.index')
            ->with('success', "Sertifikat \"{$certificate->title}\" berhasil diperbarui.");
    }

    public function destroy(Request $request, Certificate $certificate): RedirectResponse
    {
        $certificateId = $certificate->id;
        $title = $certificate->title;
        $oldData = $certificate->toArray();

        if ($certificate->private_file_path && Storage::disk('local')->exists($certificate->private_file_path)) {
            Storage::disk('local')->delete($certificate->private_file_path);
        }

        $this->credentials->deleteGeneratedFiles($certificate);

        $certificate->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Certificate::class,
            auditableId: $certificateId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.certificates.index')
            ->with('success', "Sertifikat \"{$title}\" berhasil dihapus.");
    }
}
