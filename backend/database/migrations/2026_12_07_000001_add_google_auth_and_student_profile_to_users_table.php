<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('google_id')->nullable()->unique()->after('id');
            $table->string('nim', 30)->nullable()->unique()->after('phone');
            $table->string('program_studi')->nullable()->after('nim');
            $table->string('fakultas')->nullable()->after('program_studi');
            $table->timestamp('profile_completed_at')->nullable()->after('fakultas');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['google_id']);
            $table->dropUnique(['nim']);
            $table->dropColumn(['google_id', 'nim', 'program_studi', 'fakultas', 'profile_completed_at']);
        });
    }
};
