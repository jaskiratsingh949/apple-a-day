<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        $cart = Cart::with(['items.product', 'items.productVariant'])
            ->firstOrCreate(
                ['user_id' => $user->id, 'status' => 'active'],
                ['session_id' => session()->getId()]
            );

        return response()->json($cart);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string|max:500',
        ]);

        $user = $request->user();
        $variant = ProductVariant::with('product')->findOrFail($request->product_variant_id);

        // Get or create active cart
        $cart = Cart::firstOrCreate(
            ['user_id' => $user->id, 'status' => 'active'],
            ['session_id' => session()->getId()]
        );

        DB::transaction(function () use ($cart, $variant, $request) {
            // Check if item already exists in cart
            $cartItem = $cart->items()
                ->where('product_variant_id', $variant->id)
                ->first();

            $unitPrice = $variant->getActivePrice() ?? $variant->price;

            if ($cartItem) {
                $newQuantity = $cartItem->quantity + $request->quantity;
                $cartItem->update([
                    'quantity' => $newQuantity,
                    'total_price' => $unitPrice * $newQuantity,
                ]);
            } else {
                $cart->items()->create([
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'quantity' => $request->quantity,
                    'unit_price' => $unitPrice,
                    'total_price' => $unitPrice * $request->quantity,
                    'notes' => $request->notes,
                ]);
            }

            // Update cart total
            $this->updateCartTotal($cart);
        });

        $cart->load(['items.product', 'items.productVariant']);

        return response()->json([
            'message' => 'Item added to cart successfully',
            'cart' => $cart,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        $cartItem = CartItem::whereHas('cart', function ($q) use ($user) {
            $q->where('user_id', $user->id)->where('status', 'active');
        })->findOrFail($id);

        DB::transaction(function () use ($cartItem, $request) {
            $cartItem->update([
                'quantity' => $request->quantity,
                'total_price' => $cartItem->unit_price * $request->quantity,
            ]);

            $this->updateCartTotal($cartItem->cart);
        });

        return response()->json([
            'message' => 'Cart item updated successfully',
            'cart_item' => $cartItem,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $cartItem = CartItem::whereHas('cart', function ($q) use ($user) {
            $q->where('user_id', $user->id)->where('status', 'active');
        })->findOrFail($id);

        $cart = $cartItem->cart;
        $cartItem->delete();

        $this->updateCartTotal($cart);

        return response()->json([
            'message' => 'Item removed from cart successfully',
        ]);
    }

    private function updateCartTotal($cart)
    {
        $cart->load('items');
        
        $subtotal = $cart->items->sum('total_price');
        $itemsCount = $cart->items->sum('quantity');

        $cart->update([
            'subtotal' => $subtotal,
            'items_count' => $itemsCount,
            'grand_total' => $subtotal, // Can add tax/delivery fee logic here
        ]);
    }
}
