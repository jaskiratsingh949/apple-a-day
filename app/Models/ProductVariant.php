<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductVariant extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'name',
        'price',
        'special_price',
        'special_price_from',
        'special_price_till',
        'status',
        'position',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'special_price' => 'decimal:2',
        'special_price_from' => 'datetime',
        'special_price_till' => 'datetime',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function getActivePrice()
    {
        $now = now();
        
        if ($this->special_price 
            && $this->special_price_from 
            && $this->special_price_till 
            && $now->between($this->special_price_from, $this->special_price_till)
        ) {
            return $this->special_price;
        }

        return $this->price;
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }
}
