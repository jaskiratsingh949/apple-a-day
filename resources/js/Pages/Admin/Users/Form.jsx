import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function UserForm({ auth, userId = null }) {
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        mobile_no: '',
        password: '',
        password_confirmation: '',
        role: 'student',
        status: 'active',
    });

    const isEdit = userId !== null;

    useEffect(() => {
        if (isEdit) {
            fetchUser();
        }
    }, []);

    const fetchUser = () => {
        axios.get(`/api/admin/users/${userId}`)
            .then(res => {
                const user = res.data;
                setFormData({
                    first_name: user.first_name || '',
                    last_name: user.last_name || '',
                    email: user.email || '',
                    mobile_no: user.mobile_no || '',
                    password: '',
                    password_confirmation: '',
                    role: user.role || 'student',
                    status: user.status || 'active',
                });
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Failed to fetch user details');
            });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate password match
        if (!isEdit && formData.password !== formData.password_confirmation) {
            alert('Passwords do not match!');
            return;
        }

        if (isEdit && formData.password && formData.password !== formData.password_confirmation) {
            alert('Passwords do not match!');
            return;
        }

        setSubmitting(true);

        const data = { ...formData };
        
        // Remove password fields if empty on edit
        if (isEdit && !data.password) {
            delete data.password;
            delete data.password_confirmation;
        }

        try {
            if (isEdit) {
                await axios.put(`/api/admin/users/${userId}`, data);
                alert('User updated successfully!');
            } else {
                await axios.post('/api/admin/users', data);
                alert('User created successfully!');
            }
            router.visit('/admin/users');
        } catch (error) {
            console.error('Error:', error);
            const message = error.response?.data?.message || 'Failed to save user';
            const errors = error.response?.data?.errors;
            
            if (errors) {
                const errorMessages = Object.values(errors).flat().join('\n');
                alert(message + '\n\n' + errorMessages);
            } else {
                alert(message);
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    {isEdit ? 'Edit User' : 'Create User'}
                </h2>
            }
        >
            <Head title={isEdit ? 'Edit User' : 'Create User'} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white shadow-sm rounded-lg">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h1 className="text-3xl font-bold">
                                    {isEdit ? '✏️ Edit User' : '➕ Create New User'}
                                </h1>
                                <Link href="/admin/users" className="btn btn-ghost">
                                    ← Back
                                </Link>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Name Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">First Name *</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Last Name *</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Email & Mobile */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Email *</span>
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Mobile Number</span>
                                        </label>
                                        <input
                                            type="tel"
                                            name="mobile_no"
                                            value={formData.mobile_no}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            placeholder="+91 9876543210"
                                        />
                                    </div>
                                </div>

                                {/* Password Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">
                                                Password {!isEdit && '*'}
                                            </span>
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required={!isEdit}
                                            minLength="6"
                                        />
                                        {isEdit && (
                                            <label className="label">
                                                <span className="label-text-alt">Leave blank to keep current password</span>
                                            </label>
                                        )}
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">
                                                Confirm Password {!isEdit && '*'}
                                            </span>
                                        </label>
                                        <input
                                            type="password"
                                            name="password_confirmation"
                                            value={formData.password_confirmation}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required={!isEdit}
                                            minLength="6"
                                        />
                                    </div>
                                </div>

                                {/* Role & Status */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Role *</span>
                                        </label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            className="select select-bordered"
                                            required
                                        >
                                            <option value="student">Student</option>
                                            <option value="staff">Staff</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                        <label className="label">
                                            <span className="label-text-alt">
                                                <span className="font-semibold">Student:</span> Can place orders
                                                <br />
                                                <span className="font-semibold">Staff:</span> Can manage kitchen
                                                <br />
                                                <span className="font-semibold">Admin:</span> Full access
                                            </span>
                                        </label>
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Status *</span>
                                        </label>
                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleChange}
                                            className="select select-bordered"
                                            required
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                        <label className="label">
                                            <span className="label-text-alt">
                                                Inactive users cannot login
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end gap-2 pt-4">
                                    <Link href="/admin/users" className="btn btn-ghost">
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="btn btn-primary"
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="loading loading-spinner"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            isEdit ? 'Update User' : 'Create User'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

