<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'campus_verified',
        'avatar_path',
        'google_id',
        'nim',
        'program_studi',
        'fakultas',
        'profile_completed_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'profile_completed_at' => 'datetime',
            'password' => 'hashed',
            'campus_verified' => 'boolean',
            'is_suspended' => 'boolean',
            'is_admin' => 'boolean',
            'trust_score' => 'decimal:2',
            'wallet_balance' => 'decimal:2',
        ];
    }

    public function taskApplications(): HasMany
    {
        return $this->hasMany(TaskApplication::class, 'applicant_id');
    }

    public function conversationsAsRequester(): HasMany
    {
        return $this->hasMany(Conversation::class, 'requester_id');
    }

    public function conversationsAsRunner(): HasMany
    {
        return $this->hasMany(Conversation::class, 'runner_id');
    }

    public function walletTransactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class);
    }

    public function tasksRequested(): HasMany
    {
        return $this->hasMany(Task::class, 'requester_id');
    }

    public function tasksRun(): HasMany
    {
        return $this->hasMany(Task::class, 'runner_id');
    }

    public function receivedReviews(): HasMany
    {
        return $this->hasMany(Review::class, 'reviewee_id');
    }

    public function givenReviews(): HasMany
    {
        return $this->hasMany(Review::class, 'reviewer_id');
    }

    public function trustScoreLogs(): HasMany
    {
        return $this->hasMany(TrustScoreLog::class);
    }

    public function withdrawals(): HasMany
    {
        return $this->hasMany(Withdrawal::class);
    }

    /**
     * Memeriksa kelengkapan data sebelum pengguna mengambil pekerjaan.
     * Foto profil tidak menjadi persyaratan.
     */
    public function isEligibleToClaimTasks(): bool
    {
        $profileIsComplete =
            filled($this->name) &&
            filled($this->nim) &&
            filled($this->program_studi) &&
            filled($this->fakultas);

        return $profileIsComplete && ! $this->is_suspended;
    }
}
