<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const OLD_RESUME_PATH = 'resumes/muhammad-ayondi-ramadhan-cv.pdf';

    private const NEW_RESUME_PATH = 'resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf';

    private const PERSONAL_PHONE = '+6281353502244';

    public function up(): void
    {
        if (! Schema::hasTable('user_profiles')) {
            return;
        }

        DB::table('user_profiles')
            ->where(function (Builder $query): void {
                $query->where('resume_path', self::OLD_RESUME_PATH)
                    ->orWhereNull('resume_path');
            })
            ->update([
                'resume_path' => self::NEW_RESUME_PATH,
                'updated_at' => now(),
            ]);

        DB::table('user_profiles')
            ->whereNull('phone')
            ->update([
                'phone' => self::PERSONAL_PHONE,
                'updated_at' => now(),
            ]);
    }

    public function down(): void
    {
        if (! Schema::hasTable('user_profiles')) {
            return;
        }

        DB::table('user_profiles')
            ->where('resume_path', self::NEW_RESUME_PATH)
            ->update([
                'resume_path' => self::OLD_RESUME_PATH,
                'updated_at' => now(),
            ]);

        DB::table('user_profiles')
            ->where('phone', self::PERSONAL_PHONE)
            ->update([
                'phone' => null,
                'updated_at' => now(),
            ]);
    }
};
