<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('experiences', function (Blueprint $table): void {
            $table->index(['experience_type', 'sort_order'], 'experiences_type_sort_idx');
            $table->index(['experience_type', 'start_date'], 'experiences_type_start_idx');
        });

        Schema::table('projects', function (Blueprint $table): void {
            $table->index(['status', 'visibility', 'sort_order'], 'projects_status_visibility_sort_idx');
        });

        Schema::table('certificates', function (Blueprint $table): void {
            $table->index(['status', 'is_featured', 'sort_order'], 'certificates_status_featured_sort_idx');
            $table->index('sort_order', 'certificates_sort_order_idx');
        });

        Schema::table('categories', function (Blueprint $table): void {
            $table->index(['type', 'id'], 'categories_type_id_idx');
        });

        Schema::table('social_links', function (Blueprint $table): void {
            $table->index(['user_profile_id', 'is_visible', 'sort_order'], 'social_links_profile_visible_sort_idx');
        });

        Schema::table('skills', function (Blueprint $table): void {
            $table->index(['category_id', 'sort_order'], 'skills_category_sort_idx');
        });

        Schema::table('audit_logs', function (Blueprint $table): void {
            $table->index('created_at', 'audit_logs_created_at_idx');
        });

        Schema::table('login_histories', function (Blueprint $table): void {
            $table->index(['user_id', 'attempted_at'], 'login_histories_user_attempted_idx');
            $table->index('attempted_at', 'login_histories_attempted_at_idx');
        });

        Schema::table('integration_sync_logs', function (Blueprint $table): void {
            $table->index(['service_name', 'status', 'executed_at'], 'integration_sync_logs_lookup_idx');
        });

        Schema::table('github_repositories', function (Blueprint $table): void {
            $table->index(['is_private', 'synced_at', 'stars_count'], 'github_repositories_public_sync_idx');
        });
    }

    public function down(): void
    {
        Schema::table('experiences', function (Blueprint $table): void {
            $table->dropIndex('experiences_type_sort_idx');
            $table->dropIndex('experiences_type_start_idx');
        });

        Schema::table('projects', function (Blueprint $table): void {
            $table->dropIndex('projects_status_visibility_sort_idx');
        });

        Schema::table('certificates', function (Blueprint $table): void {
            $table->dropIndex('certificates_status_featured_sort_idx');
            $table->dropIndex('certificates_sort_order_idx');
        });

        Schema::table('categories', function (Blueprint $table): void {
            $table->dropIndex('categories_type_id_idx');
        });

        Schema::table('social_links', function (Blueprint $table): void {
            $table->dropIndex('social_links_profile_visible_sort_idx');
        });

        Schema::table('skills', function (Blueprint $table): void {
            $table->dropIndex('skills_category_sort_idx');
        });

        Schema::table('audit_logs', function (Blueprint $table): void {
            $table->dropIndex('audit_logs_created_at_idx');
        });

        Schema::table('login_histories', function (Blueprint $table): void {
            $table->dropIndex('login_histories_user_attempted_idx');
            $table->dropIndex('login_histories_attempted_at_idx');
        });

        Schema::table('integration_sync_logs', function (Blueprint $table): void {
            $table->dropIndex('integration_sync_logs_lookup_idx');
        });

        Schema::table('github_repositories', function (Blueprint $table): void {
            $table->dropIndex('github_repositories_public_sync_idx');
        });
    }
};
