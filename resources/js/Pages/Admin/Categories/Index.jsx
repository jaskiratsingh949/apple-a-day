import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AdminCategories({ auth }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = () => {
        setLoading(true);
        axios.get('/api/admin/categories')
            .then(res => {
                setCategories(res.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const toggleActive = (id) => {
        axios.post(`/api/admin/categories/${id}/toggle-active`)
            .then(() => {
                fetchCategories();
                alert('Category status updated');
            })
            .catch(error => console.error('Error:', error));
    };

    const deleteCategory = (id) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        axios.delete(`/api/admin/categories/${id}`)
            .then(() => {
                fetchCategories();
                alert('Category deleted successfully');
            })
            .catch(error => {
                alert(error.response?.data?.message || 'Failed to delete category');
            });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Category Management</h2>}
        >
            <Head title="Categories" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold">📁 Categories</h1>
                        <Link href="/admin/categories/create" className="btn btn-primary">
                            + Add Category
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <span className="loading loading-spinner loading-lg text-primary"></span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {categories.map((category) => (
                                <div key={category.id} className="card bg-base-100 shadow-xl">
                                    <figure>
                                        {category.image ? (
                                            <img
                                                src={`/storage/${category.image}`}
                                                alt={category.name}
                                                className="h-40 w-full object-cover"
                                            />
                                        ) : (
                                            <div className="bg-base-200 h-40 w-full flex items-center justify-center text-6xl">
                                                🍴
                                            </div>
                                        )}
                                    </figure>
                                    <div className="card-body">
                                        <h3 className="card-title">{category.name}</h3>
                                        <p className="text-sm text-gray-600">{category.description}</p>
                                        <div className="flex justify-between items-center mt-4">
                                            <span className="badge badge-ghost">{category.products_count || 0} products</span>
                                            <button
                                                onClick={() => toggleActive(category.id)}
                                                className={`badge ${category.status === 'active' ? 'badge-success' : 'badge-error'} cursor-pointer`}
                                            >
                                                {category.status === 'active' ? 'Active' : 'Inactive'}
                                            </button>
                                        </div>
                                        <div className="card-actions justify-end mt-4">
                                            <Link href={`/admin/categories/${category.id}/edit`} className="btn btn-sm btn-info">
                                                Edit
                                            </Link>
                                            <button onClick={() => deleteCategory(category.id)} className="btn btn-sm btn-error">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

