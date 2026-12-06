<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'task_id', 'payment_id', 'withdrawal_id', 'type', 'amount',
        'balance_before', 'balance_after', 'status', 'description', 'metadata',
    ];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'balance_before' => 'decimal:2', 'balance_after' => 'decimal:2', 'metadata' => 'array'];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function task(): BelongsTo { return $this->belongsTo(Task::class); }
    public function payment(): BelongsTo { return $this->belongsTo(Payment::class); }
    public function withdrawal(): BelongsTo { return $this->belongsTo(Withdrawal::class); }
}
