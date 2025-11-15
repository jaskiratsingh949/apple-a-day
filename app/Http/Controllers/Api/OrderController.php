<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Order::with(['items.product'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc');

        // Filter by order status
        if ($request->has('order_status')) {
            $query->where('order_status', $request->order_status);
        }

        $orders = $query->paginate($request->get('per_page', 10));

        return response()->json($orders);
    }

    public function show(Request $request, $id)
    {
        $user = $request->user();

        $order = Order::with(['items.product'])
            ->where('user_id', $user->id)
            ->findOrFail($id);

        return response()->json($order);
    }

    public function getPhoneSuggestions(Request $request)
    {
        $phone = $request->get('phone');
        
        if (!$phone || strlen($phone) < 3) {
            return response()->json(['suggestions' => []]);
        }

        // Get unique phone numbers from orders with customer names
        // Using whereNotNull to avoid null phone numbers
        $suggestions = Order::where('contact_phone', 'LIKE', "%{$phone}%")
            ->whereNotNull('contact_phone')
            ->whereNotNull('contact_name')
            ->select(DB::raw('MAX(id) as id'), 'contact_phone as phone', 'contact_name as name')
            ->groupBy('contact_phone', 'contact_name')
            ->orderBy('id', 'desc')
            ->limit(10)
            ->get()
            ->map(function($item) {
                return [
                    'phone' => $item->phone,
                    'name' => $item->name
                ];
            });

        \Log::info('Phone suggestions query', [
            'search' => $phone,
            'found' => $suggestions->count(),
            'results' => $suggestions->toArray()
        ]);

        return response()->json(['suggestions' => $suggestions]);
    }

    public function getCustomerDetails(Request $request)
    {
        $phone = $request->get('phone');
        
        if (!$phone) {
            return response()->json(['success' => false, 'message' => 'Phone number required'], 400);
        }

        \Log::info('Fetching customer details', ['phone' => $phone]);

        // Get the latest order with this phone number
        $latestOrder = Order::where('contact_phone', $phone)
            ->whereNotNull('contact_name')
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$latestOrder) {
            \Log::warning('No order found for phone', ['phone' => $phone]);
            return response()->json(['success' => false, 'message' => 'No previous order found'], 404);
        }

        \Log::info('Customer details found', [
            'phone' => $phone,
            'name' => $latestOrder->contact_name,
            'has_address' => !empty($latestOrder->address)
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'contact_name' => $latestOrder->contact_name,
                'address' => $latestOrder->address,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'cart_id' => 'required|exists:carts,id',
            'order_type' => ['required', Rule::in(['normal', 'bulk', 'vip'])],
            'contact_name' => 'required|string|max:255',
            'contact_phone' => 'required|string|max:20',
            'service_mode' => ['required', Rule::in(['delivery', 'takeaway', 'dine-in'])],
            'payment_method' => ['required', Rule::in(['card', 'upi', 'wallet', 'cash', 'credit'])],
            'address' => 'nullable|string|max:500', // Simple string, optional
            'special_requests' => 'nullable|string|max:1000',
            // Bulk order specific fields
            'addition_info' => 'nullable|array',
            'addition_info.class' => 'required_if:order_type,bulk|string',
            'addition_info.section' => 'required_if:order_type,bulk|string',
            'addition_info.supported_staff' => 'nullable|string',
            'addition_info.total_strength' => 'required_if:order_type,bulk|integer|min:1',
        ]);

        $user = $request->user();

        // Get cart with items
        $cart = Cart::with(['items.product', 'items.productVariant'])
            ->where('id', $request->cart_id)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->firstOrFail();

        if (!$cart->items || $cart->items->count() === 0) {
            return response()->json([
                'message' => 'Cart is empty',
            ], 422);
        }

        $order = DB::transaction(function () use ($request, $user, $cart) {
            // Map service_mode to serving_type and payment_method to payment_mode
            $servingType = str_replace('-', '_', $request->service_mode); // dine-in -> dine_in
            $paymentMode = match($request->payment_method) {
                'card', 'upi' => 'online',
                'wallet' => 'wallet',
                'cash' => 'cash',
                'credit' => 'online', // Credit by organization treated as online
                default => 'online',
            };

            // Prepare order data
            $orderData = [
                'user_id' => $user->id,
                'contact_name' => $request->contact_name,
                'contact_phone' => $request->contact_phone,
                'address' => $request->address, // Simple string, can be null
                'order_amount' => $cart->subtotal,
                'subtotal' => $cart->subtotal,
                'grand_total' => $cart->grand_total,
                'payment_status' => $paymentMode === 'cash' ? 'pending' : 'pending',
                'order_status' => 'received',
                'payment_mode' => $paymentMode,
                'order_type' => $request->order_type,
                'serving_type' => $servingType,
                'special_requests' => $request->special_requests,
            ];

            // Add addition_info for bulk/vip orders
            if ($request->order_type === 'bulk' || $request->order_type === 'vip') {
                $orderData['addition_info'] = $request->addition_info;
            }

            // Create order
            $order = Order::create($orderData);

            // Create order items from cart items
            foreach ($cart->items as $cartItem) {
                $order->items()->create([
                    'product_id' => $cartItem->product_id,
                    'product_variant_id' => $cartItem->product_variant_id,
                    'product_name' => $cartItem->product->name,
                    'variant_name' => $cartItem->productVariant->name ?? null,
                    'quantity' => $cartItem->quantity,
                    'unit_price' => $cartItem->unit_price,
                    'price' => $cartItem->unit_price,
                    'total_price' => $cartItem->total_price,
                ]);
            }

            // Mark cart as converted
            $cart->update(['status' => 'converted']);

            // Create notification for user
            AppNotification::create([
                'user_id' => $user->id,
                'title' => 'Order Received',
                'message' => "Your order {$order->order_code} has been received and is being processed.",
                'type' => 'order_status',
                'read_status' => false,
            ]);

            return $order;
        });

        $order->load(['items.product']);

        return response()->json([
            'message' => 'Order placed successfully',
            'order' => $order,
        ], 201);
    }
}
