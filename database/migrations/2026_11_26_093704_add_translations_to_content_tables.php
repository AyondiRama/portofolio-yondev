<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach ([
            'user_profiles',
            'social_links',
            'educations',
            'experiences',
            'skill_categories',
            'skills',
            'achievements',
            'categories',
            'technologies',
            'projects',
            'project_media',
            'project_links',
            'certificates',
            'tags',
            'articles',
        ] as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->json('translations')->nullable();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach ([
            'user_profiles',
            'social_links',
            'educations',
            'experiences',
            'skill_categories',
            'skills',
            'achievements',
            'categories',
            'technologies',
            'projects',
            'project_media',
            'project_links',
            'certificates',
            'tags',
            'articles',
        ] as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->dropColumn('translations');
            });
        }
    }
};
