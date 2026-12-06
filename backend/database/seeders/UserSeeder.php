<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'postman-test@example.com'],
            [
                'name' => 'Postman Tester',
                'password' => 'BantuinTest123!',
                'nim' => '25051204445',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => false,
                'is_suspended' => false,
                'is_admin' => false,
            ]
        );
    }
}
