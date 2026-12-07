<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            // AKUN PENGUJIAN POSTMAN
            [
                'name' => 'Postman Tester',
                'email' => 'postman-test@example.com',
                'nim' => '25051204445',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => false,
            ],

            // AKUN PENGGUNA LAMA
            [
                'name' => 'Andi Pratama',
                'email' => 'andi@example.com',
                'nim' => '25051204446',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],
            [
                'name' => 'Siti Amelia',
                'email' => 'siti@example.com',
                'nim' => '25051204447',
                'program_studi' => 'Sistem Informasi',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
                'nim' => '25051204448',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],

            // AKUN MAHASISWA UNESA TAMBAHAN
            [
                'name' => 'Demo Mahasiswa 1',
                'email' => 'demo1@mhs.unesa.ac.id',
                'nim' => '25051204449',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],
            [
                'name' => 'Demo Mahasiswa 2',
                'email' => 'demo2@mhs.unesa.ac.id',
                'nim' => '25051204450',
                'program_studi' => 'Sistem Informasi',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],
            [
                'name' => 'Demo Mahasiswa 3',
                'email' => 'demo3@mhs.unesa.ac.id',
                'nim' => '25051204451',
                'program_studi' => 'Teknik Informatika',
                'fakultas' => 'Teknik',
                'campus_verified' => true,
            ],
        ];

        foreach ($users as $data) {
            User::updateOrCreate(
                ['email' => $data['email']],
                array_merge($data, [
                    'password' => 'BantuinTest123!',
                    'email_verified_at' => now(),
                    'is_suspended' => false,
                    'is_admin' => false,
                ])
            );
        }
    }
}
