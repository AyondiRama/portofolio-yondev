<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (app()->runningUnitTests()) {
            return;
        }

        $timestamp = now();

        $experiences = [
            [
                'company_name' => 'Commonwealth Bank (Forage)',
                'experience_type' => 'job_simulation',
                'position' => 'Introduction to Software Engineering Job Simulation',
                'employment_type' => 'full_time',
                'location' => 'Online (Forage)',
                'is_remote' => true,
                'start_date' => '2026-12-01',
                'end_date' => '2026-12-06',
                'is_current' => false,
                'description' => "Menyelesaikan Commonwealth Bank's Introduction to Software Engineering Job Simulation di Forage untuk Commonwealth Bank Software Engineering Program.",
                'responsibilities' => implode("\n", [
                    'Menyelesaikan simulasi kerja pengembangan web dan keamanan siber untuk Commonwealth Bank Software Engineering Program.',
                    'Mengembangkan kemahiran HTML dan CSS untuk membuat serta menata halaman web responsif yang mengikuti pedoman merek tertentu.',
                    'Memperoleh pengetahuan dasar prinsip keamanan siber finansial dengan merangkum informasi kompleks menjadi saran klien yang jelas dan aplikatif.',
                    'Mengeksplorasi langkah keamanan web hosting dan menyusun proposal komprehensif mengenai praktik hosting aman guna mendukung ekspansi situs serta melindungi dari potensi ancaman siber.',
                ]),
                'outcomes' => 'Menghasilkan halaman web responsif sesuai pedoman merek, saran keamanan klien, dan proposal praktik web hosting aman (Kode Enrolmen: 6b153216927347bdafea1a37).',
            ],
            [
                'company_name' => 'Datacom (Forage)',
                'experience_type' => 'job_simulation',
                'position' => 'Software Development Job Simulation',
                'employment_type' => 'full_time',
                'location' => 'Online (Forage)',
                'is_remote' => true,
                'start_date' => '2026-11-01',
                'end_date' => '2026-12-05',
                'is_current' => false,
                'description' => "Menyelesaikan Datacom's Software Development Job Simulation di Forage mengenai cara tim pengembangan perangkat lunak di Datacom bekerja.",
                'responsibilities' => implode("\n", [
                    'Menyelesaikan simulasi yang berfokus pada cara tim pengembangan perangkat lunak di Datacom mengerjakan proyek mereka.',
                    'Meninjau sebuah aplikasi web dan merencanakan peningkatan di masa mendatang.',
                    'Mengidentifikasi akar penyebab bug dan mengimplementasikan perbaikan untuk menyempurnakan aplikasi.',
                ]),
                'outcomes' => 'Menghasilkan tinjauan peningkatan aplikasi web dan implementasi perbaikan bug berdasarkan analisis akar penyebab (Kode Enrolmen: 6afd36d1656e401666c1b302).',
            ],
        ];

        foreach ($experiences as $experience) {
            $exists = DB::table('experiences')
                ->where('experience_type', $experience['experience_type'])
                ->where('company_name', $experience['company_name'])
                ->where('position', $experience['position'])
                ->exists();

            if (! $exists) {
                $sortOrder = (int) (DB::table('experiences')->max('sort_order') ?? 0) + 1;

                DB::table('experiences')->insert([
                    ...$experience,
                    'sort_order' => $sortOrder,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }
        }

        $certificates = [
            [
                'verification_code' => 'FORAGE-DATACOM-2026',
                'title' => "Datacom's Software Development Job Simulation",
                'issuer' => 'Datacom (Forage)',
                'credential_id' => '6afd36d1656e401666c1b302',
                'credential_url' => null,
                'issue_date' => '2026-12-05',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'FORAGE-COMMBANK-2026',
                'title' => "Commonwealth Bank's Introduction to Software Engineering Job Simulation",
                'issuer' => 'Commonwealth Bank (Forage)',
                'credential_id' => '6b153216927347bdafea1a37',
                'credential_url' => null,
                'issue_date' => '2026-12-06',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'private_file_path' => '',
            ],
        ];

        foreach ($certificates as $certificate) {
            if (! DB::table('certificates')->where('verification_code', $certificate['verification_code'])->exists()) {
                $sortOrder = (int) (DB::table('certificates')->max('sort_order') ?? 0) + 1;

                DB::table('certificates')->insert([
                    ...$certificate,
                    'sort_order' => $sortOrder,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }
        }
    }

    public function down(): void
    {
        DB::table('experiences')
            ->where('experience_type', 'job_simulation')
            ->whereIn('company_name', ['Commonwealth Bank (Forage)', 'Datacom (Forage)'])
            ->delete();

        DB::table('certificates')
            ->whereIn('verification_code', ['FORAGE-DATACOM-2026', 'FORAGE-COMMBANK-2026'])
            ->delete();
    }
};
