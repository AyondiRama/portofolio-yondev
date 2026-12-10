<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = strtolower(trim((string) config('app.admin.email')));
        $adminPassword = (string) config('app.admin.password');

        if (! filter_var($adminEmail, FILTER_VALIDATE_EMAIL) || strlen($adminPassword) < 16) {
            throw new \RuntimeException(
                'Configure ADMIN_EMAIL and ADMIN_PASSWORD (at least 16 characters) before running the database seeder.'
            );
        }

        // 1. Granular Permissions
        $permissions = [
            'dashboard.view',
            'profile.view',
            'profile.update',
            'projects.view',
            'projects.create',
            'projects.update',
            'projects.delete',
            'projects.publish',
            'certificates.view',
            'certificates.create',
            'certificates.update',
            'certificates.delete',
            'certificates.verify',
            'articles.view',
            'articles.create',
            'articles.update',
            'articles.delete',
            'articles.publish',
            'media.view',
            'media.upload',
            'media.delete',
            'users.view',
            'users.create',
            'users.update',
            'users.delete',
            'roles.view',
            'roles.manage',
            'settings.view',
            'settings.update',
            'audit.view',
        ];

        foreach ($permissions as $p) {
            Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']);
        }

        // 2. Single Role: this CMS is operated by one administrator only.
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions($permissions);

        // 3. Single Administrator Account.
        $admin = User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Muhammad Ayondi Ramadhan',
                'password' => Hash::make($adminPassword),
                'is_active' => true,
                'email_verified_at' => now(),
                'remember_token' => Str::random(60),
            ]
        );
        $admin->syncRoles([$adminRole]);

        if ($adminEmail !== 'admin@ayondev.com') {
            User::query()
                ->where('email', 'admin@ayondev.com')
                ->where('id', '!=', $admin->id)
                ->update([
                    'is_active' => false,
                    'password' => Hash::make(Str::random(64)),
                    'remember_token' => Str::random(60),
                ]);
        }

        // Retire the demo editorial account and the legacy multi-role names.
        User::where('email', 'editor@ayondev.com')->delete();
        Role::query()
            ->where('name', '!=', $adminRole->name)
            ->get()
            ->each(fn (Role $role) => $role->delete());

        // 4. Portfolio content taken from the owner's CV.
        $this->call(PortfolioContentSeeder::class);

        // 14. Site Settings
        $settingsData = [
            ['key' => 'site_name', 'value' => 'Ayondev Portofolio', 'type' => 'string', 'group' => 'general', 'description' => 'Nama situs web resmi'],
            ['key' => 'site_headline', 'value' => 'Full Stack Developer & UI/UX Enthusiast', 'type' => 'string', 'group' => 'general', 'description' => 'Tajuk utama profesional'],
            ['key' => 'contact_email', 'value' => 'ayondi.kerja@gmail.com', 'type' => 'string', 'group' => 'general', 'description' => 'Email kontak resmi'],
            ['key' => 'meta_title', 'value' => 'Muhammad Ayondi Ramadhan - AYONDEV | Full Stack Developer & UI/UX Enthusiast', 'type' => 'string', 'group' => 'seo', 'description' => 'Judul meta SEO bawaan'],
            ['key' => 'meta_description', 'value' => 'Portofolio Muhammad Ayondi Ramadhan (AYONDEV) - Full Stack Developer dan UI/UX Enthusiast yang membangun aplikasi web Laravel, React, dan sistem informasi berpusat pada pengguna.', 'type' => 'string', 'group' => 'seo', 'description' => 'Deskripsi meta SEO'],
            ['key' => 'maintenance_mode', 'value' => '0', 'type' => 'boolean', 'group' => 'system', 'description' => 'Status mode pemeliharaan situs'],
            ['key' => 'allow_public_registration', 'value' => '0', 'type' => 'boolean', 'group' => 'security', 'description' => 'Izinkan registrasi publik tanpa undangan'],
        ];

        foreach ($settingsData as $st) {
            SiteSetting::updateOrCreate(['key' => $st['key']], $st);
        }

        // 15. Audit Logs
        AuditLog::create([
            'auditable_type' => 'App\\Models\\Project',
            'auditable_id' => 1,
            'event' => 'published',
            'user_id' => $admin->id,
            'old_values' => ['status' => 'draft', 'visibility' => 'unlisted'],
            'new_values' => ['status' => 'published', 'visibility' => 'public'],
            'ip_address' => '127.0.0.1',
            'user_agent' => 'Ayondev Enterprise Browser Client',
            'created_at' => now()->subMinutes(15),
        ]);
    }
}
