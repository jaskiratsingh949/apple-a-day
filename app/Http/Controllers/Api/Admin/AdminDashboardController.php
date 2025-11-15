<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $today = now()->startOfDay();
        $yesterday = now()->subDay()->startOfDay();
        $thisMonth = now()->startOfMonth();
        $lastMonth = now()->subMonth()->startOfMonth();

        // Today's statistics
        $todayOrders = Order::whereDate('created_at', $today)->count();
        $todaySales = Order::whereDate('created_at', $today)
            ->where('payment_status', 'success')
            ->sum('grand_total');

        // Yesterday's statistics for comparison
        $yesterdayOrders = Order::whereDate('created_at', $yesterday)->count();
        $yesterdaySales = Order::whereDate('created_at', $yesterday)
            ->where('payment_status', 'success')
            ->sum('grand_total');

        // Month statistics
        $monthOrders = Order::whereDate('created_at', '>=', $thisMonth)->count();
        $monthSales = Order::whereDate('created_at', '>=', $thisMonth)
            ->where('payment_status', 'success')
            ->sum('grand_total');

        // Overall statistics
        $totalOrders = Order::count();
        $totalRevenue = Order::where('payment_status', 'success')->sum('grand_total');
        $totalCustomers = User::role('customer')->count();
        $totalProducts = Product::count();

        // Order status breakdown
        $ordersByStatus = Order::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->pluck('count', 'status');

        // Top selling products (this month)
        $topProducts = OrderItem::select(
                'product_id',
                DB::raw('SUM(quantity) as total_quantity'),
                DB::raw('SUM(total_price) as total_revenue')
            )
            ->whereHas('order', function ($q) use ($thisMonth) {
                $q->whereDate('created_at', '>=', $thisMonth)
                    ->where('payment_status', 'success');
            })
            ->with('product.media')
            ->groupBy('product_id')
            ->orderBy('total_quantity', 'desc')
            ->limit(10)
            ->get();

        // Recent orders
        $recentOrders = Order::with(['user', 'items'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        // Sales chart data (last 7 days)
        $salesChart = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->startOfDay();
            $sales = Order::whereDate('created_at', $date)
                ->where('payment_status', 'success')
                ->sum('grand_total');
            
            $salesChart[] = [
                'date' => $date->format('M d'),
                'sales' => (float) $sales,
            ];
        }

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
            'month' => [
                'orders' => $monthOrders,
                'sales' => (float) $monthSales,
            ],
            'overall' => [
                'total_orders' => $totalOrders,
                'total_revenue' => (float) $totalRevenue,
                'total_customers' => $totalCustomers,
                'total_products' => $totalProducts,
            ],
            'orders_by_status' => $ordersByStatus,
            'top_products' => $topProducts,
            'recent_orders' => $recentOrders,
            'sales_chart' => $salesChart,
        ]);
    }
}
