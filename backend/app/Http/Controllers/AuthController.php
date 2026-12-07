<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Registrasi akun mahasiswa UNESA.
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'regex:/^[A-Z0-9._%+-]+@mhs\.unesa\.ac\.id$/i',
                'unique:users,email',
            ],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'email.regex' => 'Gunakan email mahasiswa UNESA dengan domain @mhs.unesa.ac.id.',
            'email.unique' => 'Email ini sudah terdaftar.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
            'password.min' => 'Password minimal 8 karakter.',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => $validated['password'],
            'campus_verified' => false,
        ]);

        event(new Registered($user));

        return response()->json([
            'message' => 'Pendaftaran berhasil. Silakan cek email kampus untuk melakukan verifikasi.',
        ], 201);
    }

    /**
     * Login menggunakan email dan password.
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower($credentials['email']))->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password yang kamu masukkan salah.'],
            ]);
        }

        if ($user->is_suspended) {
            return response()->json([
                'message' => 'Akun kamu sedang ditangguhkan.',
            ], 403);
        }

        if (! $user->hasVerifiedEmail()) {
            return response()->json([
                'message' => 'Email kamu belum diverifikasi. Silakan cek email kampus terlebih dahulu.',
            ], 403);
        }

        $token = $user->createToken('bantuin-frontend')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $token,
            'user' => $this->userProfileData($user),
        ]);
    }

    /**
     * Mengirim ulang email verifikasi.
     */
    public function resendVerification(Request $request)
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'regex:/^[A-Z0-9._%+-]+@mhs\.unesa\.ac\.id$/i',
            ],
        ], [
            'email.regex' => 'Gunakan email mahasiswa UNESA dengan domain @mhs.unesa.ac.id.',
        ]);

        $user = User::where('email', strtolower($validated['email']))->first();

        if ($user && ! $user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();
        }

        return response()->json([
            'message' => 'Jika email terdaftar dan belum diverifikasi, tautan verifikasi akan dikirim kembali.',
        ]);
    }

    /**
     * Meminta tautan reset password.
     */
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'regex:/^[A-Z0-9._%+-]+@mhs\.unesa\.ac\.id$/i',
            ],
        ], [
            'email.regex' => 'Gunakan email mahasiswa UNESA dengan domain @mhs.unesa.ac.id.',
        ]);

        Password::sendResetLink([
            'email' => strtolower($validated['email']),
        ]);

        return response()->json([
            'message' => 'Jika email terdaftar, tautan reset password akan dikirim. Silakan periksa email kamu.',
        ]);
    }

    /**
     * Memproses reset password menggunakan token.
     */
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'regex:/^[A-Z0-9._%+-]+@mhs\.unesa\.ac\.id$/i',
            ],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'password_confirmation' => ['required', 'string'],
        ], [
            'email.regex' => 'Gunakan email mahasiswa UNESA dengan domain @mhs.unesa.ac.id.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $status = Password::reset([
            'email' => strtolower($validated['email']),
            'token' => $validated['token'],
            'password' => $validated['password'],
            'password_confirmation' => $validated['password_confirmation'],
        ], function (User $user, string $password) {
            $user->forceFill([
                'password' => $password,
            ])->save();
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Token reset password tidak valid, sudah kedaluwarsa, atau sudah digunakan. Silakan minta tautan baru.',
            ], 422);
        }

        return response()->json([
            'message' => 'Password berhasil diubah. Silakan login menggunakan password baru.',
        ]);
    }

    /**
     * Memproses tautan verifikasi dari email.
     */
    public function verifyEmail(Request $request, string $id, string $hash)
    {
        $user = User::findOrFail($id);

        if (! hash_equals(
            (string) $hash,
            sha1($user->getEmailForVerification())
        )) {
            abort(403, 'Tautan verifikasi tidak valid.');
        }

        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        $frontendUrl = 'http://localhost:5173';

        return redirect($frontendUrl . '/login?verified=1');
    }

    /**
     * Mengambil data pengguna yang sedang login.
     */
    public function me(Request $request)
    {
        return response()->json([
            'user' => $this->userProfileData($request->user()),
        ]);
    }

    /**
     * Memperbarui profil dan informasi mahasiswa.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'nim' => [
                'required',
                'string',
                'max:30',
                Rule::unique('users', 'nim')->ignore($user->id),
            ],
            'program_studi' => ['required', 'string', 'max:255'],
            'fakultas' => ['required', 'string', 'max:255'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'nim.required' => 'NIM wajib diisi.',
            'nim.unique' => 'NIM tersebut sudah digunakan oleh akun lain.',
            'program_studi.required' => 'Program studi wajib diisi.',
            'fakultas.required' => 'Fakultas wajib diisi.',
        ]);

        $user->name = $validated['name'];
        $user->nim = $validated['nim'];
        $user->program_studi = $validated['program_studi'];
        $user->fakultas = $validated['fakultas'];

        if (
            $user->name &&
            $user->nim &&
            $user->program_studi &&
            $user->fakultas
        ) {
            $user->profile_completed_at ??= now();
        }

        $user->save();

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'user' => $this->userProfileData($user),
        ]);
    }

    /**
     * Mengunggah atau mengganti foto profil.
     */
    public function updateProfilePhoto(Request $request)
    {
        $validated = $request->validate([
            'avatar' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ], [
            'avatar.required' => 'Pilih foto profil terlebih dahulu.',
            'avatar.image' => 'File harus berupa gambar.',
            'avatar.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'avatar.max' => 'Ukuran foto maksimal 2 MB.',
        ]);

        $user = $request->user();

        $newPath = $validated['avatar']->store('avatars', 'public');

        if (! $newPath) {
            return response()->json([
                'message' => 'Foto profil gagal disimpan. Silakan coba lagi.',
            ], 500);
        }

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $user->avatar_path = $newPath;
        $user->save();

        return response()->json([
            'message' => 'Foto profil berhasil diperbarui.',
            'user' => $this->userProfileData($user),
        ]);
    }

    /**
     * Format data pengguna untuk frontend.
     */
    private function userProfileData(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'nim' => $user->nim,
            'program_studi' => $user->program_studi,
            'fakultas' => $user->fakultas,
            'avatar_url' => $user->avatar_path
                ? url(Storage::disk('public')->url($user->avatar_path))
                : null,
            'campus_verified' => $user->campus_verified,
            'is_admin' => $user->is_admin,
            'profile_completed_at' => $user->profile_completed_at,
        ];
    }

    /**
     * Logout dan menghapus token yang sedang digunakan.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }
}
