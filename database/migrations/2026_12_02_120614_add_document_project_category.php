<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('categories')->where('slug', 'dokumen-proyek')->exists()) {
            return;
        }

        DB::table('categories')->insert([
            'name' => 'Dokumen Proyek',
            'slug' => 'dokumen-proyek',
            'type' => 'project',
            'description' => 'Dokumen pendukung proyek seperti SKPL, test case, dan diagram UML.',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        $categoryId = DB::table('categories')
            ->where('slug', 'dokumen-proyek')
            ->value('id');

        if ($categoryId === null || DB::table('projects')->where('category_id', $categoryId)->exists()) {
            return;
        }

        DB::table('categories')->where('id', $categoryId)->delete();
    }
};
