import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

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

export default function AdminOrders({ auth }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: '', search: '' });

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = () => {
        setLoading(true);
        let url = '/api/admin/orders?';
        
        if (filter.status) url += `status=${filter.status}&`;
        if (filter.search) url += `search=${filter.search}&`;

        axios.get(url)
            .then(res => {
                setOrders(res.data.data || res.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const updateStatus = (id, newStatus) => {
        axios.patch(`/api/admin/orders/${id}/status`, { status: newStatus })
            .then(() => {
                fetchOrders();
                alert('Order status updated');
            })
            .catch(error => console.error('Error:', error));
    };

    const exportOrders = () => {
        window.open('/api/admin/orders/export', '_blank');
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Order Management</h2>}
        >
            <Head title="Orders" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold">🛒 Orders</h1>
                        <button onClick={exportOrders} className="btn btn-secondary">
                            📥 Export CSV
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Search</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Order number, customer name..."
                                    className="input input-bordered"
                                    value={filter.search}
                                    onChange={(e) => setFilter({...filter, search: e.target.value})}
                                />
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Status</span>
                                </label>
                                <select
                                    className="select select-bordered"
                                    value={filter.status}
                                    onChange={(e) => setFilter({...filter, status: e.target.value})}
                                >
                                    <option value="">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="received">Received</option>
                                    <option value="preparing">Preparing</option>
                                    <option value="out_for_delivery">Out for Delivery</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">&nbsp;</span>
                                </label>
                                <button
                                    onClick={() => setFilter({ status: '', search: '' })}
                                    className="btn btn-outline"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Orders Table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <span className="loading loading-spinner loading-lg text-primary"></span>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="table table-zebra w-full">
                                    <thead>
                                        <tr>
                                            <th>Order #</th>
                                            <th>Customer</th>
                                            <th>Items</th>
                                            <th>Total</th>
                                            <th>Payment</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="text-center py-8 text-gray-500">
                                                    No orders found
                                                </td>
                                            </tr>
                                        ) : (
                                            orders.map((order) => (
                                                <tr key={order.id}>
                                                    <td>
                                                        <div>
                                                            <div className="font-bold">{order.order_number}</div>
                                                            <div className="text-sm text-gray-500">{order.order_code}</div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div>
                                                            <div className="font-bold">{order.user?.name || order.contact_name}</div>
                                                            <div className="text-sm text-gray-500">{order.contact_phone}</div>
                                                        </div>
                                                    </td>
                                                    <td>{order.items_count} items</td>
                                                    <td className="font-bold text-primary">${order.grand_total}</td>
                                                    <td>
                                                        <span className={`badge ${order.payment_status === 'success' ? 'badge-success' : order.payment_status === 'pending' ? 'badge-warning' : 'badge-error'}`}>
                                                            {order.payment_status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <select
                                                            value={order.status}
                                                            onChange={(e) => updateStatus(order.id, e.target.value)}
                                                            className={`select select-sm select-bordered ${statusColors[order.status]}`}
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="received">Received</option>
                                                            <option value="confirmed">Confirmed</option>
                                                            <option value="preparing">Preparing</option>
                                                            <option value="ready">Ready</option>
                                                            <option value="out_for_delivery">Out for Delivery</option>
                                                            <option value="delivered">Delivered</option>
                                                            <option value="cancelled">Cancelled</option>
                                                        </select>
                                                    </td>
                                                    <td className="text-sm">
                                                        {new Date(order.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td>
                                                        <button className="btn btn-sm btn-ghost">
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

