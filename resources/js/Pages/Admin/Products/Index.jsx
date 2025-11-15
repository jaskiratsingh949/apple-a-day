import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AdminProducts({ auth }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ category_id: '', search: '', is_active: '' });

    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, [filter]);

    const fetchCategories = () => {
        axios.get('/api/admin/categories')
            .then(res => setCategories(res.data))
            .catch(error => console.error('Error:', error));
    };

    const fetchProducts = () => {
        setLoading(true);
        let url = '/api/admin/products?';
        
        if (filter.category_id) url += `category_id=${filter.category_id}&`;
        if (filter.search) url += `search=${filter.search}&`;
        if (filter.is_active !== '') url += `is_active=${filter.is_active}&`;

        axios.get(url)
            .then(res => {
                setProducts(res.data.data || res.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const toggleActive = (id) => {
        axios.post(`/api/admin/products/${id}/toggle-active`)
            .then(() => {
                fetchProducts();
                alert('Product status updated');
            })
            .catch(error => console.error('Error:', error));
    };

    const deleteProduct = (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        axios.delete(`/api/admin/products/${id}`)
            .then(() => {
                fetchProducts();
                alert('Product deleted successfully');
            })
            .catch(error => {
                alert('Failed to delete product');
                console.error('Error:', error);
            });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Product Management</h2>}
        >
            <Head title="Products" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Header with Add Button */}
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold">📦 Products</h1>
                        <Link href="/admin/products/create" className="btn btn-primary">
                            + Add Product
                        </Link>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Search</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    className="input input-bordered"
                                    value={filter.search}
                                    onChange={(e) => setFilter({...filter, search: e.target.value})}
                                />
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Category</span>
                                </label>
                                <select
                                    className="select select-bordered"
                                    value={filter.category_id}
                                    onChange={(e) => setFilter({...filter, category_id: e.target.value})}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Status</span>
                                </label>
                                <select
                                    className="select select-bordered"
                                    value={filter.is_active}
                                    onChange={(e) => setFilter({...filter, is_active: e.target.value})}
                                >
                                    <option value="">All Status</option>
                                    <option value="1">Active</option>
                                    <option value="0">Inactive</option>
                                </select>
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">&nbsp;</span>
                                </label>
                                <button
                                    onClick={() => setFilter({ category_id: '', search: '', is_active: '' })}
                                    className="btn btn-outline"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Products Table */}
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
                                            <th>Image</th>
                                            <th>Name</th>
                                            <th>Category</th>
                                            <th>Price</th>
                                            <th>Variants</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center py-8 text-gray-500">
                                                    No products found
                                                </td>
                                            </tr>
                                        ) : (
                                            products.map((product) => (
                                                <tr key={product.id}>
                                                    <td>
                                                        <div className="w-16 h-16">
                                                            {product.image ? (
                                                                <img
                                                                    src={`/storage/${product.image}`}
                                                                    alt={product.name}
                                                                    className="w-full h-full object-cover rounded-lg"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full bg-base-200 rounded-lg flex items-center justify-center">
                                                                    🍽️
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div>
                                                            <div className="font-bold">{product.name}</div>
                                                            <div className="text-sm text-gray-500">{product.sku}</div>
                                                        </div>
                                                    </td>
                                                    <td>{product.category?.name}</td>
                                                    <td className="font-bold text-primary">
                                                        ₹{product.variants?.[0]?.price || 0}
                                                    </td>
                                                    <td>
                                                        <span className="badge badge-ghost">
                                                            {product.variants?.length || 0} variants
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button
                                                            onClick={() => toggleActive(product.id)}
                                                            className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-error'} cursor-pointer`}
                                                        >
                                                            {product.status === 'active' ? 'Active' : 'Inactive'}
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <div className="flex gap-2">
                                                            <Link
                                                                href={`/admin/products/${product.id}/edit`}
                                                                className="btn btn-sm btn-info"
                                                            >
                                                                Edit
                                                            </Link>
                                                            <button
                                                                onClick={() => deleteProduct(product.id)}
                                                                className="btn btn-sm btn-error"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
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

