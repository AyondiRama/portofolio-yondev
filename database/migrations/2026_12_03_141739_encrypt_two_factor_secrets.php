<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Encryption\DecryptException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach (['two_factor_secret', 'two_factor_recovery_codes'] as $column) {
            DB::table('users')->whereNotNull($column)->orderBy('id')->chunkById(100, function (Collection $users) use ($column): void {
                foreach ($users as $user) {
                    $value = (string) $user->{$column};
                    if ($value === '') {
                        continue;
                    }

                    try {
                        Crypt::decryptString($value);
                    } catch (DecryptException) {
                        DB::table('users')->where('id', $user->id)->update([
                            $column => Crypt::encryptString($value),
                        ]);
                    }
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach (['two_factor_secret', 'two_factor_recovery_codes'] as $column) {
            DB::table('users')->whereNotNull($column)->orderBy('id')->chunkById(100, function (Collection $users) use ($column): void {
                foreach ($users as $user) {
                    $value = (string) $user->{$column};
                    if ($value === '') {
                        continue;
                    }

                    try {
                        $decryptedValue = Crypt::decryptString($value);
                    } catch (DecryptException) {
                        continue;
                    }

                    DB::table('users')->where('id', $user->id)->update([
                        $column => $decryptedValue,
                    ]);
                }
            });
        }
    }
};
