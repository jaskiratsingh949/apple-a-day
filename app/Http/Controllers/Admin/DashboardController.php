<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function data()
    {
        $today = now()->startOfDay();
        $yesterday = now()->subDay()->startOfDay();
        $thisMonth = now()->startOfMonth();

        // Today's statistics
        $todayOrders = Order::whereDate('created_at', $today)->count();
        $todaySales = Order::whereDate('created_at', $today)
            ->where('payment_status', 'success')
            ->sum('order_amount');

        // Yesterday's statistics for comparison
        $yesterdayOrders = Order::whereDate('created_at', $yesterday)->count();
        $yesterdaySales = Order::whereDate('created_at', $yesterday)
            ->where('payment_status', 'success')
            ->sum('order_amount');

        // Overall statistics
        $totalOrders = Order::count();
        $totalRevenue = Order::where('payment_status', 'success')->sum('order_amount');
        $totalCustomers = User::where('role', 'student')->count();
        $totalProducts = Product::count();

        // Sales chart data (last 7 days)
        $salesChart = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->startOfDay();
            $sales = Order::whereDate('created_at', $date)
                ->where('payment_status', 'success')
                ->sum('order_amount');
            
            $salesChart[] = [
                'date' => $date->format('M d'),
                'sales' => (float) $sales,
            ];
        }

        // Top selling products (this month)
        $topProducts = OrderItem::select(
                'product_id',
                DB::raw('SUM(quantity) as total_quantity'),
                DB::raw('SUM(price * quantity) as total_revenue')
            )
            ->whereHas('order', function ($q) use ($thisMonth) {
                $q->whereDate('created_at', '>=', $thisMonth)
                    ->where('payment_status', 'success');
            })
            ->with('product')
            ->groupBy('product_id')
            ->orderBy('total_quantity', 'desc')
            ->limit(10)
            ->get();

        // Recent orders
        $recentOrders = Order::with(['user', 'items.product'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_code' => $order->order_code,
                    'user' => [
                        'name' => $order->user ? $order->user->first_name . ' ' . $order->user->last_name : 'Guest',
                        'email' => $order->user ? $order->user->email : null,
                    ],
                    'order_amount' => $order->order_amount,
                    'order_status' => $order->order_status,
                    'payment_status' => $order->payment_status,
                    'created_at' => $order->created_at,
                    'items_count' => $order->items->count(),
                ];
            });

        return response()->json([
            'today' => [
                'orders' => $todayOrders,
                'sales' => (float) $todaySales,
                'orders_change' => $yesterdayOrders > 0 
                    ? round((($todayOrders - $yesterdayOrders) / $yesterdayOrders) * 100, 2)
                    : 0,
                'sales_change' => $yesterdaySales > 0 
                    ? round((($todaySales - $yesterdaySales) / $yesterdaySales) * 100, 2)
                    : 0,
            ],
            'overall' => [
                'total_orders' => $totalOrders,
                'total_revenue' => (float) $totalRevenue,
                'total_customers' => $totalCustomers,
                'total_products' => $totalProducts,
            ],
            'top_products' => $topProducts,
            'recent_orders' => $recentOrders,
            'sales_chart' => $salesChart,
        ]);
    }
}
