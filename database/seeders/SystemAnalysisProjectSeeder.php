<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Seeder;

class SystemAnalysisProjectSeeder extends Seeder
{
    public function run(): void
    {
        $category = Category::query()->firstOrCreate(
            ['slug' => 'dokumen-proyek'],
            [
                'name' => 'Dokumen Proyek',
                'type' => 'project',
                'description' => 'Dokumen pendukung proyek seperti SRS, test case, dan diagram UML.',
            ],
        );

        $srsThumbnailPath = '/uploads/projects/system-analysis/srs-thumbnail.svg';
        $umlThumbnailPath = '/uploads/projects/system-analysis/uml-thumbnail.svg';

        $project = Project::query()->updateOrCreate(
            ['slug' => 'system-analysis-requirements-engineering'],
            [
                'category_id' => $category->id,
                'title' => 'System Analysis: SRS & UML',
                'short_description' => 'Pengalaman analisis kebutuhan perangkat lunak yang dirangkum dalam dokumentasi SRS dan pemodelan UML.',
                'description' => "Saya memiliki pengalaman menganalisis kebutuhan perangkat lunak dan menyusunnya menjadi dokumentasi SRS serta pemodelan UML.\n\nHalaman ini menampilkan thumbnail ilustratif untuk memperlihatkan jenis artefak yang saya kerjakan. Dokumen sumber tidak ditampilkan.",
                'role' => 'Requirements Engineer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 11,
                'cover_image_path' => $srsThumbnailPath,
                'demo_url' => null,
                'repository_url' => null,
                'published_at' => now(),
            ],
        );

        $project->media()->updateOrCreate(
            ['media_path' => $umlThumbnailPath],
            [
                'caption' => 'Thumbnail ilustratif diagram UML',
                'alt_text' => 'Preview ilustratif class diagram UML untuk pengalaman analisis kebutuhan perangkat lunak',
                'sort_order' => 1,
            ],
        );
    }
}
