<?php

namespace App\Http\Controllers;

use Illuminate\Auth\Events\Registered;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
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

        $user = User::where('email', $credentials['email'])->first();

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
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'nim' => $user->nim,
                'program_studi' => $user->program_studi,
                'fakultas' => $user->fakultas,
                'campus_verified' => $user->campus_verified,
                'is_admin' => $user->is_admin,
            ],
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
            'user' => $request->user(),
        ]);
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