<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('issuer');
            $table->string('credential_id')->nullable();
            $table->string('credential_url', 500)->nullable();
            $table->string('verification_code', 64)->unique();
            $table->date('issue_date');
            $table->date('expiration_date')->nullable();
            $table->boolean('does_not_expire')->default(false);
            $table->string('status', 50)->default('active'); // active, expired, revoked
            $table->string('revoked_reason', 500)->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->string('private_file_path');
            $table->string('public_preview_path')->nullable();
            $table->string('qr_code_path')->nullable();
            $table->timestamps();

            $table->index('status');
        });

        Schema::create('certificate_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('certificate_id')->constrained('certificates')->cascadeOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestampTz('verified_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificate_verifications');
        Schema::dropIfExists('certificates');
    }
};
