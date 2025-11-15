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
    'handed_over': 'badge-success',
    'cancelled': 'badge-error',
};

const paymentStatusColors = {
    'pending': 'badge-warning',
    'success': 'badge-success',
    'failed': 'badge-error',
    'refunded': 'badge-info',
};

export default function OrderDetails({ orderId }) {
    const { auth } = usePage().props;
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        axios.get(`/api/orders/${orderId}`)
            .then(res => {
                setOrder(res.data);
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Failed to load order details');
                router.visit('/orders');
            })
            .finally(() => setLoading(false));
    }, [orderId]);

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Order Details" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    if (!order) {
        return (
            <GuestLayout>
                <Head title="Order Not Found" />
                <div className="container mx-auto px-4 py-12 text-center">
                    <h1 className="text-4xl font-bold mb-4">Order Not Found</h1>
                    <Link href="/orders" className="btn btn-primary">
                        Back to Orders
                    </Link>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title={`Order ${order.order_code}`} />

            <div className="container mx-auto px-4 py-12">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/orders" className="btn btn-ghost mb-4">
                        ← Back to Orders
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-4xl font-bold mb-2">{order.order_code}</h1>
                            <p className="text-gray-500">
                                Ordered on {new Date(order.created_at).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true
                                })}
                            </p>
                        </div>
                        <div className="mt-4 md:mt-0">
                            <div className="text-right">
                                <p className="text-3xl font-bold text-primary mb-2">
                                    ₹{order.grand_total || order.order_amount}
                                </p>
                                <span className={`badge badge-lg ${statusColors[order.order_status]}`}>
                                    {order.order_status?.replace('_', ' ').toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Items */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body">
                                <h2 className="card-title text-2xl mb-4">Order Items</h2>
                                <div className="space-y-4">
                                    {order.items?.map((item) => (
                                        <div key={item.id} className="flex items-center gap-4 p-4 bg-base-200 rounded-lg">
                                            <div className="w-20 h-20 flex-shrink-0">
                                                {item.product?.image ? (
                                                    <img
                                                        src={`/storage/${item.product.image}`}
                                                        alt={item.product_name}
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-base-300 rounded-lg flex items-center justify-center text-3xl">
                                                        🍽️
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-lg">{item.product_name}</p>
                                                {item.variant_name && (
                                                    <p className="text-sm text-gray-500">{item.variant_name}</p>
                                                )}
                                                <p className="text-sm text-gray-600 mt-1">
                                                    ₹{item.unit_price || item.price} × {item.quantity}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xl font-bold text-primary">
                                                    ₹{item.total_price || (item.price * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Order Summary */}
                                <div className="divider"></div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-lg">
                                        <span>Subtotal</span>
                                        <span className="font-bold">₹{order.subtotal || order.order_amount}</span>
                                    </div>
                                    <div className="flex justify-between text-lg">
                                        <span>Items</span>
                                        <span className="font-bold">{order.items?.length || 0}</span>
                                    </div>
                                    <div className="divider"></div>
                                    <div className="flex justify-between text-2xl font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">₹{order.grand_total || order.order_amount}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Special Requests */}
                        {order.special_requests && (
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title">Special Requests</h2>
                                    <p className="text-gray-600">{order.special_requests}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Order Information */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body">
                                <h2 className="card-title mb-4">Order Information</h2>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Order Type</p>
                                        <p className="font-semibold">{order.order_type?.toUpperCase() || 'NORMAL'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Service Mode</p>
                                        <p className="font-semibold">{order.serving_type?.replace('_', ' ').toUpperCase()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Payment Mode</p>
                                        <p className="font-semibold">{order.payment_mode?.toUpperCase()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Payment Status</p>
                                        <span className={`badge ${paymentStatusColors[order.payment_status]}`}>
                                            {order.payment_status?.toUpperCase()}
                                        </span>
                                    </div>
                                    {order.transaction_id && (
                                        <div>
                                            <p className="text-sm text-gray-500">Transaction ID</p>
                                            <p className="font-mono text-sm">{order.transaction_id}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body">
                                <h2 className="card-title mb-4">Contact Information</h2>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Name</p>
                                        <p className="font-semibold">{order.contact_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Phone</p>
                                        <p className="font-semibold">{order.contact_phone}</p>
                                    </div>
                                    {order.contact_email && (
                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-semibold text-sm break-all">{order.contact_email}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Delivery Address */}
                        {order.address && (
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title mb-4">Delivery Address</h2>
                                    <p className="text-gray-600">{order.address}</p>
                                </div>
                            </div>
                        )}

                        {/* Bulk Order Info */}
                        {order.addition_info && order.order_type === 'bulk' && (
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title mb-4">Bulk Order Details</h2>
                                    <div className="space-y-3">
                                        {order.addition_info.class && (
                                            <div>
                                                <p className="text-sm text-gray-500">Class</p>
                                                <p className="font-semibold">{order.addition_info.class}</p>
                                            </div>
                                        )}
                                        {order.addition_info.section && (
                                            <div>
                                                <p className="text-sm text-gray-500">Section</p>
                                                <p className="font-semibold">{order.addition_info.section}</p>
                                            </div>
                                        )}
                                        {order.addition_info.supported_staff && (
                                            <div>
                                                <p className="text-sm text-gray-500">Staff</p>
                                                <p className="font-semibold">{order.addition_info.supported_staff}</p>
                                            </div>
                                        )}
                                        {order.addition_info.total_strength && (
                                            <div>
                                                <p className="text-sm text-gray-500">Total Students</p>
                                                <p className="font-semibold">{order.addition_info.total_strength}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Timestamps */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body">
                                <h2 className="card-title mb-4">Timeline</h2>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Ordered At</p>
                                        <p className="font-semibold text-sm">
                                            {new Date(order.created_at).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Last Updated</p>
                                        <p className="font-semibold text-sm">
                                            {new Date(order.updated_at).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}


