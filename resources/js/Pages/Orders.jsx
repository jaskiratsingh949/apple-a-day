import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

const statusColors = {
    'pending': 'badge-warning',
    'received': 'badge-info',
    'confirmed': 'badge-info',
    'preparing': 'badge-primary',
    'ready': 'badge-success',
    'out_for_delivery': 'badge-success',
    'delivered': 'badge-success',
    'cancelled': 'badge-error',
};

export default function Orders() {
    const { auth } = usePage().props;
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        axios.get('/api/orders')
            .then(res => {
                setOrders(res.data.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <GuestLayout>
                <Head title="My Orders" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title="My Orders" />

            <div className="container mx-auto px-4 py-12">
                <h1 className="text-4xl font-bold mb-8">📦 My Orders</h1>

                {orders.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-2xl text-gray-500 mb-8">No orders yet</p>
                        <Link href="/" className="btn btn-primary btn-lg">
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <Link 
                                key={order.id} 
                                href={`/orders/${order.id}`}
                                className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                            >
                                <div className="card-body">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                                        <div>
                                            <h3 className="text-2xl font-bold">{order.order_code}</h3>
                                            <p className="text-sm text-gray-500">
                                                {new Date(order.created_at).toLocaleDateString('en-IN', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <span className="badge badge-outline">{order.order_type?.toUpperCase() || 'NORMAL'}</span>
                                                <span className="badge badge-outline">{order.serving_type?.replace('_', ' ').toUpperCase()}</span>
                                            </div>
                                        </div>
                                        <div className="mt-4 md:mt-0 flex flex-col items-end gap-2">
                                            <span className={`badge badge-lg ${statusColors[order.order_status]}`}>
                                                {order.order_status?.replace('_', ' ').toUpperCase()}
                                            </span>
                                            <span className="text-2xl font-bold text-primary">
                                                ₹{order.grand_total || order.order_amount || 0}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Order Items */}
                                    <div className="divider"></div>
                                    <div className="space-y-2">
                                        {order.items?.map((item) => (
                                            <div key={item.id} className="flex items-center gap-4">
                                                <div className="w-16 h-16 flex-shrink-0">
                                                    {item.product?.image ? (
                                                        <img
                                                            src={`/storage/${item.product.image}`}
                                                            alt={item.product_name}
                                                            className="w-full h-full object-cover rounded-lg"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-base-200 rounded-lg flex items-center justify-center text-2xl">
                                                            🍽️
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold">{item.product_name}</p>
                                                    {item.variant_name && (
                                                        <p className="text-sm text-gray-500">{item.variant_name}</p>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                    <p className="font-bold">₹{item.total_price || (item.price * item.quantity)}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Contact & Delivery Info */}
                                    <div className="divider"></div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="font-bold mb-1">Contact:</p>
                                            <p className="text-gray-600">{order.contact_name}</p>
                                            <p className="text-gray-600">{order.contact_phone}</p>
                                        </div>
                                        {order.address && (
                                            <div>
                                                <p className="font-bold mb-1">Address:</p>
                                                <p className="text-gray-600">{order.address}</p>
                                            </div>
                                        )}
                                        {order.addition_info && (
                                            <div>
                                                <p className="font-bold mb-1">Additional Info:</p>
                                                {order.addition_info.class && (
                                                    <p className="text-gray-600">Class: {order.addition_info.class} - {order.addition_info.section}</p>
                                                )}
                                                {order.addition_info.total_strength && (
                                                    <p className="text-gray-600">Students: {order.addition_info.total_strength}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* View Details Button */}
                                    <div className="divider"></div>
                                    <div className="text-right">
                                        <span className="text-primary font-semibold">Click to view full details →</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </GuestLayout>
    );
}

