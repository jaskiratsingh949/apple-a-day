import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AdminUsers({ auth }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = () => {
        setLoading(true);
        axios.get('/api/admin/users')
            .then(res => {
                setUsers(res.data.data || res.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const toggleActive = (id) => {
        axios.post(`/api/admin/users/${id}/toggle-active`)
            .then(() => {
                fetchUsers();
                alert('User status updated');
            })
            .catch(error => {
                alert(error.response?.data?.message || 'Failed to update user');
            });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">User Management</h2>}
        >
            <Head title="Users" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold">👥 Users</h1>
                        <Link href="/admin/users/create" className="btn btn-primary">
                            + Add User
                        </Link>
                    </div>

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
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                            <th>Orders</th>
                                            <th>Status</th>
                                            <th>Joined</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <div className="avatar placeholder">
                                                            <div className="bg-primary text-white rounded-full w-10">
                                                                <span>{user.first_name?.charAt(0) || 'U'}</span>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="font-bold">{user.first_name} {user.last_name}</div>
                                                            <div className="text-sm opacity-50 capitalize">{user.role}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{user.email}</td>
                                                <td>{user.mobile_no || '-'}</td>
                                                <td>{user.orders_count || 0}</td>
                                                <td>
                                                    <button
                                                        onClick={() => toggleActive(user.id)}
                                                        className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-error'} cursor-pointer`}
                                                    >
                                                        {user.status === 'active' ? 'Active' : 'Inactive'}
                                                    </button>
                                                </td>
                                                <td className="text-sm">
                                                    {new Date(user.created_at).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    <div className="flex gap-2">
                                                        <Link href={`/admin/users/${user.id}/edit`} className="btn btn-sm btn-info">
                                                            Edit
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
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

