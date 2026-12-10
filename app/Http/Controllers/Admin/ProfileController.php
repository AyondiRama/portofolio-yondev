<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateProfileRequest;
use App\Models\UserProfile;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        $profile = UserProfile::with('socialLinks')->firstOrCreate(
            ['user_id' => Auth::id()],
            [
                'headline' => 'Senior Software Architect',
                'location' => 'Indonesia',
                'contact_email' => Auth::user()?->email,
            ]
        );

        return Inertia::render('Admin/Profile/Index', [
            'profile' => $profile,
            'socialLinks' => $profile->socialLinks,
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $validated = $request->safe()->except(['resume', 'avatar']);

        $profile = UserProfile::firstOrCreate(['user_id' => Auth::id()]);
        $oldValues = $profile->toArray();

        if ($request->hasFile('avatar')) {
            if ($profile->avatar_path && Storage::disk('public')->exists($profile->avatar_path)) {
                Storage::disk('public')->delete($profile->avatar_path);
            }

            $validated['avatar_path'] = $request->file('avatar')->store('avatars', 'public');
        }

        if ($request->hasFile('resume')) {
            if ($profile->resume_path && Storage::disk('public')->exists($profile->resume_path)) {
                Storage::disk('public')->delete($profile->resume_path);
            }

            $validated['resume_path'] = $request->file('resume')->store('resumes', 'public');
        }

        $profile->update($validated);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: UserProfile::class,
            auditableId: $profile->id,
            oldValues: $oldValues,
            newValues: $profile->fresh()?->toArray(),
            request: $request,
        );

        return back()->with('success', 'Profil profesional Anda berhasil diperbarui.');
    }
}
