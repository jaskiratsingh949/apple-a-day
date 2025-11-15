<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    public const TYPES = ['normal', 'bulk', 'vip'];
    public const STATUSES = ['pending', 'received', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    public const PAYMENT_STATUSES = ['pending', 'success', 'failed', 'refunded'];
    public const PAYMENT_MODES = ['online', 'wallet', 'cash'];
    public const SERVING_TYPES = ['dine_in', 'takeaway', 'delivery'];

    protected $fillable = [
        'user_id',
        'contact_name',
        'contact_phone',
        'contact_email',
        'address',
        'order_code',
        'order_amount',
        'subtotal',
        'grand_total',
        'payment_status',
        'order_status',
        'payment_mode',
        'transaction_id',
        'order_type',
        'serving_type',
        'addition_info',
        'special_requests',
    ];

    protected $casts = [
        'order_amount' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'grand_total' => 'decimal:2',
        'addition_info' => 'array',
        // address is now a simple string, not array
    ];

    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            if (empty($order->order_code)) {
                // Format: ORD20251107-00123
                $date = now()->format('Ymd');
                $sequence = str_pad((string) random_int(1, 99999), 5, '0', STR_PAD_LEFT);
                $order->order_code = "ORD{$date}-{$sequence}";
            }
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function scopeOrderStatus($query, string $status)
    {
        return $query->where('order_status', $status);
    }

    public function scopeType($query, string $type)
    {
        return $query->where('order_type', $type);
    }

    public function scopePaymentStatus($query, string $status)
    {
        return $query->where('payment_status', $status);
    }

    public function markAsHandedOver(): void
    {
        $this->update([
            'order_status' => 'handed_over',
        ]);
    }

    public function markAsCompleted(): void
    {
        $this->update([
            'order_status' => 'handed_over',
            'payment_status' => 'success',
        ]);
    }
}
