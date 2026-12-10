<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('experiences', function (Blueprint $table) {
            $table->string('experience_type', 50)->default('professional');
            $table->text('responsibilities')->nullable();
            $table->text('outcomes')->nullable();
        });

        DB::table('experiences')
            ->whereIn('company_name', [
                'Himpunan Mahasiswa Software Engineering Telkom University Surabaya',
                'BEM KEMA Telkom University Surabaya',
                'UKM Coder Telkom University Surabaya',
            ])
            ->update(['experience_type' => 'organization']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('experiences', function (Blueprint $table) {
            $table->dropColumn(['experience_type', 'responsibilities', 'outcomes']);
        });
    }
};
