<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\AppNotification;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class AdminOrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['user', 'items.product'])
            ->orderBy('created_at', 'desc');

        // Filter by order status
        if ($request->has('order_status')) {
            $query->where('order_status', $request->order_status);
        }

        // Filter by payment status
        if ($request->has('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Search by order code
        if ($request->has('search')) {
            $query->where('order_code', 'like', '%' . $request->search . '%');
        }

        // Date range filter
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->paginate($request->get('per_page', 15));

        // Transform orders to include user full name
        $orders->getCollection()->transform(function ($order) {
            if ($order->user) {
                $order->user->full_name = $order->user->first_name . ' ' . $order->user->last_name;
            }
            return $order;
        });

        return response()->json($orders);
    }

    public function show($id)
    {
        $order = Order::with(['user', 'items.product'])->findOrFail($id);

        if ($order->user) {
            $order->user->full_name = $order->user->first_name . ' ' . $order->user->last_name;
        }

        return response()->json($order);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'order_status' => ['required', Rule::in(['received', 'preparing', 'ready', 'handed_over', 'cancelled'])],
        ]);

        $order = Order::findOrFail($id);
        
        $oldStatus = $order->order_status;
        $order->update(['order_status' => $request->order_status]);

        // Create notification
        $statusMessages = [
            'received' => 'Your order has been received',
            'preparing' => 'Your order is being prepared',
            'ready' => 'Your order is ready for pickup',
            'handed_over' => 'Your order has been handed over',
            'cancelled' => 'Your order has been cancelled',
        ];

        if ($order->user_id) {
            AppNotification::create([
                'user_id' => $order->user_id,
                'title' => 'Order Status Updated',
                'message' => $statusMessages[$request->order_status] . " (Order: {$order->order_code})",
                'type' => 'order_status',
                'read_status' => false,
            ]);
        }

        return response()->json([
            'message' => 'Order status updated successfully',
            'order' => $order,
        ]);
    }

    public function export(Request $request)
    {
        $query = Order::with(['user', 'items.product']);

        // Apply same filters as index
        if ($request->has('order_status')) {
            $query->where('order_status', $request->order_status);
        }
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->get();

        $export = new class($orders) implements FromCollection, WithHeadings {
            private $orders;

            public function __construct($orders)
            {
                $this->orders = $orders;
            }

            public function collection()
            {
                return $this->orders->map(function ($order) {
                    $userName = 'Guest';
                    $userEmail = '';
                    $userPhone = '';
                    
                    if ($order->user) {
                        $userName = $order->user->first_name . ' ' . $order->user->last_name;
                        $userEmail = $order->user->email;
                        $userPhone = $order->user->mobile_no;
                    }

                    return [
                        'order_code' => $order->order_code,
                        'customer_name' => $userName,
                        'customer_email' => $userEmail,
                        'customer_phone' => $userPhone,
                        'items_count' => $order->items->count(),
                        'order_amount' => $order->order_amount,
                        'payment_status' => $order->payment_status,
                        'payment_mode' => $order->payment_mode,
                        'order_status' => $order->order_status,
                        'order_type' => $order->order_type,
                        'serving_type' => $order->serving_type,
                        'ordered_at' => $order->created_at->format('Y-m-d H:i:s'),
                    ];
                });
            }

            public function headings(): array
            {
                return [
                    'Order Code',
                    'Customer Name',
                    'Customer Email',
                    'Customer Phone',
                    'Items Count',
                    'Order Amount',
                    'Payment Status',
                    'Payment Mode',
                    'Order Status',
                    'Order Type',
                    'Serving Type',
                    'Ordered At',
                ];
            }
        };

        return Excel::download($export, 'orders-' . now()->format('Y-m-d') . '.xlsx');
    }

    public function statistics(Request $request)
    {
        $today = now()->startOfDay();
        $thisMonth = now()->startOfMonth();

        $stats = [
            'today_orders' => Order::whereDate('created_at', $today)->count(),
            'today_sales' => Order::whereDate('created_at', $today)
                ->where('payment_status', 'success')
                ->sum('order_amount'),
            'month_orders' => Order::whereDate('created_at', '>=', $thisMonth)->count(),
            'month_sales' => Order::whereDate('created_at', '>=', $thisMonth)
                ->where('payment_status', 'success')
                ->sum('order_amount'),
            'pending_orders' => Order::where('order_status', 'received')->count(),
            'preparing_orders' => Order::where('order_status', 'preparing')->count(),
            'ready_orders' => Order::where('order_status', 'ready')->count(),
            'handed_over_today' => Order::where('order_status', 'handed_over')
                ->whereDate('updated_at', $today)
                ->count(),
        ];

        return response()->json($stats);
    }
}
