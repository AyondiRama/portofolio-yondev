<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('certificates', function (Blueprint $table) {
            $table->string('holder_name', 255)->nullable()->after('issuer');
            $table->string('app_credential_code', 80)->nullable()->unique()->after('credential_url');
            $table->string('app_credential_secret_hash')->nullable()->after('app_credential_code');
            $table->string('app_credential_fingerprint', 32)->nullable()->after('app_credential_secret_hash');
            $table->string('app_credential_placement', 20)->nullable()->after('app_credential_fingerprint');
            $table->timestampTz('app_credential_generated_at')->nullable()->after('app_credential_placement');
            $table->string('locked_file_path', 500)->nullable()->after('private_file_path');
            $table->string('credential_thumbnail_path', 500)->nullable()->after('locked_file_path');
        });
    }

    public function down(): void
    {
        Schema::table('certificates', function (Blueprint $table) {
            $table->dropUnique(['app_credential_code']);
            $table->dropColumn([
                'holder_name',
                'app_credential_code',
                'app_credential_secret_hash',
                'app_credential_fingerprint',
                'app_credential_placement',
                'app_credential_generated_at',
                'locked_file_path',
                'credential_thumbnail_path',
            ]);
        });
    }
};
