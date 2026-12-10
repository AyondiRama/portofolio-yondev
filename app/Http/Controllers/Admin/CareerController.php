<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEducationRequest;
use App\Http\Requests\Admin\StoreExperienceRequest;
use App\Models\Education;
use App\Models\Experience;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CareerController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Career/Index', [
            'experiences' => Experience::select([
                'id',
                'experience_type',
                'company_name',
                'position',
                'employment_type',
                'location',
                'is_remote',
                'start_date',
                'end_date',
                'is_current',
                'description',
                'responsibilities',
                'outcomes',
                'sort_order',
            ])
                ->orderBy('sort_order')
                ->get(),
            'educations' => Education::select([
                'id',
                'institution',
                'degree',
                'field_of_study',
                'grade',
                'start_date',
                'end_date',
                'is_current',
                'description',
                'sort_order',
            ])
                ->orderBy('sort_order')
                ->get(),
        ]);
    }

    public function storeExperience(StoreExperienceRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $validated['sort_order'] = (Experience::max('sort_order') ?? 0) + 1;

        if (! empty($validated['is_current'])) {
            $validated['end_date'] = null;
        }

        $experience = Experience::create($validated);

        $this->auditLogger->log(
            event: 'created',
            auditableType: Experience::class,
            auditableId: $experience->id,
            newValues: $experience->toArray(),
            request: $request,
        );

        $typeLabel = $this->experienceTypeLabel($experience->experience_type);

        return redirect()->route('admin.career.index')
            ->with('success', "Pengalaman {$typeLabel} di \"{$experience->company_name}\" berhasil ditambahkan.");
    }

    public function updateExperience(StoreExperienceRequest $request, Experience $experience): RedirectResponse
    {
        $oldValues = $experience->toArray();
        $validated = $request->validated();

        if (! empty($validated['is_current'])) {
            $validated['end_date'] = null;
        }

        $experience->update($validated);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: Experience::class,
            auditableId: $experience->id,
            oldValues: $oldValues,
            newValues: $experience->fresh()?->toArray(),
            request: $request,
        );

        return redirect()->route('admin.career.index')
            ->with('success', 'Data pengalaman berhasil diperbarui.');
    }

    public function destroyExperience(Request $request, Experience $experience): RedirectResponse
    {
        $experienceId = $experience->id;
        $oldData = $experience->toArray();
        $company = $experience->company_name;
        $typeLabel = $this->experienceTypeLabel($experience->experience_type);

        $experience->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Experience::class,
            auditableId: $experienceId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.career.index')
            ->with('success', "Pengalaman {$typeLabel} di \"{$company}\" berhasil dihapus.");
    }

    public function storeEducation(StoreEducationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $validated['sort_order'] = (Education::max('sort_order') ?? 0) + 1;

        if (! empty($validated['is_current'])) {
            $validated['end_date'] = null;
        }

        $education = Education::create($validated);

        $this->auditLogger->log(
            event: 'created',
            auditableType: Education::class,
            auditableId: $education->id,
            newValues: $education->toArray(),
            request: $request,
        );

        return redirect()->route('admin.career.index')
            ->with('success', "Riwayat pendidikan di \"{$education->institution}\" berhasil ditambahkan.");
    }

    public function updateEducation(StoreEducationRequest $request, Education $education): RedirectResponse
    {
        $oldValues = $education->toArray();
        $validated = $request->validated();

        if (! empty($validated['is_current'])) {
            $validated['end_date'] = null;
        }

        $education->update($validated);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: Education::class,
            auditableId: $education->id,
            oldValues: $oldValues,
            newValues: $education->fresh()?->toArray(),
            request: $request,
        );

        return redirect()->route('admin.career.index')
            ->with('success', 'Riwayat pendidikan berhasil diperbarui.');
    }

    public function destroyEducation(Request $request, Education $education): RedirectResponse
    {
        $educationId = $education->id;
        $oldData = $education->toArray();
        $institution = $education->institution;

        $education->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Education::class,
            auditableId: $educationId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.career.index')
            ->with('success', "Riwayat pendidikan di \"{$institution}\" berhasil dihapus.");
    }

    private function experienceTypeLabel(string $experienceType): string
    {
        return match ($experienceType) {
            'organization' => 'organisasi',
            'job_simulation' => 'job simulation',
            default => 'kerja',
        };
    }
}
