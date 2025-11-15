import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AdminDashboard({ auth }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Use web route instead of API route to avoid Sanctum auth issues
        axios.get('/admin/dashboard-data')
            .then(res => {
                setStats(res.data);
                setError(null);
            })
            .catch(error => {
                console.error('Error loading dashboard:', error);
                setError(error.response?.data?.message || 'Failed to load dashboard data');
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <AuthenticatedLayout user={auth.user} header={<h2 className="font-semibold text-xl">Admin Dashboard</h2>}>
                <Head title="Admin Dashboard" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </AuthenticatedLayout>
        );
    }

    if (error) {
        return (
            <AuthenticatedLayout user={auth.user} header={<h2 className="font-semibold text-xl">Admin Dashboard</h2>}>
                <Head title="Admin Dashboard" />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="text-6xl mb-4">⚠️</div>
                        <h2 className="text-2xl font-bold mb-2">Error Loading Dashboard</h2>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <button onClick={() => window.location.reload()} className="btn btn-primary">
                            Retry
                        </button>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    if (!stats) {
        return (
            <AuthenticatedLayout user={auth.user} header={<h2 className="font-semibold text-xl">Admin Dashboard</h2>}>
                <Head title="Admin Dashboard" />
                <div className="flex items-center justify-center min-h-screen">
                    <p className="text-gray-500">No data available</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Admin Dashboard</h2>}
        >
            <Head title="Admin Dashboard" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="stats shadow">
                            <div className="stat">
                                <div className="stat-figure text-primary">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                                <div className="stat-title">Today's Orders</div>
                                <div className="stat-value text-primary">{stats?.today?.orders || 0}</div>
                                <div className="stat-desc">
                                    {(stats?.today?.orders_change || 0) > 0 ? '↗︎' : '↘︎'} {Math.abs(stats?.today?.orders_change || 0)}% from yesterday
                                </div>
                            </div>
                        </div>

                        <div className="stats shadow">
                            <div className="stat">
                                <div className="stat-figure text-secondary">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path>
                                    </svg>
                                </div>
                                <div className="stat-title">Today's Sales</div>
                                <div className="stat-value text-secondary">${stats?.today?.sales || 0}</div>
                                <div className="stat-desc">
                                    {(stats?.today?.sales_change || 0) > 0 ? '↗︎' : '↘︎'} {Math.abs(stats?.today?.sales_change || 0)}% from yesterday
                                </div>
                            </div>
                        </div>

                        <div className="stats shadow">
                            <div className="stat">
                                <div className="stat-title">Total Customers</div>
                                <div className="stat-value">{stats?.overall?.total_customers || 0}</div>
                                <div className="stat-desc">Registered users</div>
                            </div>
                        </div>

                        <div className="stats shadow">
                            <div className="stat">
                                <div className="stat-title">Total Products</div>
                                <div className="stat-value">{stats?.overall?.total_products || 0}</div>
                                <div className="stat-desc">Active items</div>
                            </div>
                        </div>
                    </div>

                    {/* Sales Chart */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-8">
                        <div className="p-6">
                            <h3 className="text-lg font-bold mb-4">Sales (Last 7 Days)</h3>
                            <div className="h-64 flex items-end gap-2">
                                {stats.sales_chart.map((day, index) => (
                                    <div key={index} className="flex-1 flex flex-col items-center">
                                        <div
                                            className="w-full bg-primary rounded-t transition-all hover:bg-primary-focus"
                                            style={{
                                                height: `${(day.sales / Math.max(...stats.sales_chart.map(d => d.sales))) * 100}%`,
                                                minHeight: '4px'
                                            }}
                                        ></div>
                                        <p className="text-xs mt-2">{day.date}</p>
                                        <p className="text-xs font-bold">${day.sales}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Top Products */}
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <h3 className="text-lg font-bold mb-4">Top Selling Products</h3>
                                <div className="space-y-4">
                                    {stats.top_products.slice(0, 5).map((item, index) => (
                                        <div key={item.product_id} className="flex items-center gap-4">
                                            <div className="text-2xl font-bold text-primary w-8">#{index + 1}</div>
                                            <div className="w-12 h-12">
                                                {item.product?.image ? (
                                                    <img
                                                        src={`/storage/${item.product.image}`}
                                                        alt={item.product.name}
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-base-200 rounded-lg flex items-center justify-center">
                                                        🍽️
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold">{item.product?.name}</p>
                                                <p className="text-sm text-gray-500">{item.total_quantity} sold</p>
                                            </div>
                                            <p className="font-bold text-primary">${item.total_revenue}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Orders */}
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold">Recent Orders</h3>
                                    <Link href="/admin/orders" className="btn btn-sm btn-primary">View All</Link>
                                </div>
                                <div className="space-y-4">
                                    {stats.recent_orders.slice(0, 5).map((order) => (
                                        <div key={order.id} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-bold">{order.order_number}</p>
                                                <p className="text-sm text-gray-500">{order.user?.name || 'Guest'}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-primary">${order.grand_total}</p>
                                                <span className="badge badge-sm badge-primary">{order.status}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Link href="/admin/billing-counter" className="btn btn-lg btn-success">
                            💰 Billing Counter
                        </Link>
                        <Link href="/admin/products" className="btn btn-lg btn-primary">
                            📦 Manage Products
                        </Link>
                        <Link href="/admin/categories" className="btn btn-lg btn-secondary">
                            📁 Manage Categories
                        </Link>
                        <Link href="/admin/orders" className="btn btn-lg btn-accent">
                            🛒 View Orders
                        </Link>
                        <Link href="/admin/users" className="btn btn-lg btn-info">
                            👥 Manage Users
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

