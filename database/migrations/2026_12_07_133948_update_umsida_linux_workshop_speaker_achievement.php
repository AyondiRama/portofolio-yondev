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

        $payload = [
            'title' => 'Pembicara Workshop Linux - Building a Powerful Server with NGINX',
            'issuer' => 'HIMATIKA - Universitas Muhammadiyah Sidoarjo',
            'date' => '2025-04-26',
            'description' => 'Terpilih sebagai pemateri utama Workshop Linux di Universitas Muhammadiyah Sidoarjo dengan topik "Building a Powerful Server with NGINX": praktik langsung cloud computing, DevOps, kontainerisasi Docker, orkestrasi layanan, CI/CD, infrastructure-as-code, keamanan server, manajemen jaringan, dan performance tuning menuju server NGINX siap produksi.',
            'certificate_url' => '/documentation#documentation-speaker-workshop-heading',
            'updated_at' => now(),
        ];

        $existingId = DB::table('achievements')
            ->where(function ($query) use ($payload): void {
                $query->where('title', 'Apresiasi Pembicara Workshop Linux')
                    ->orWhere('title', $payload['title']);
            })
            ->value('id');

        if ($existingId !== null) {
            DB::table('achievements')->where('id', $existingId)->update($payload);

            return;
        }

        DB::table('achievements')->insert([
            ...$payload,
            'created_at' => now(),
        ]);
    }

    public function down(): void
    {
        DB::table('achievements')
            ->where('title', 'Pembicara Workshop Linux - Building a Powerful Server with NGINX')
            ->update([
                'title' => 'Apresiasi Pembicara Workshop Linux',
                'issuer' => 'Universitas Muhammadiyah Sidoarjo',
                'date' => '2025-06-15',
                'description' => 'Piagam apresiasi sebagai pembicara workshop Linux bagi mahasiswa dan komunitas.',
                'certificate_url' => null,
                'updated_at' => now(),
            ]);
    }
};
