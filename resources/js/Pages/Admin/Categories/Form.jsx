import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function CategoryForm({ auth, categoryId = null }) {
    const [submitting, setSubmitting] = useState(false);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        position: 0,
        available_from: '',
        available_till: '',
        status: 'active',
        parent_id: '',
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const isEdit = categoryId !== null;

    useEffect(() => {
        fetchCategories();
        if (isEdit) {
            fetchCategory();
        }
    }, []);

    const fetchCategories = () => {
        axios.get('/api/admin/categories')
            .then(res => setCategories(res.data))
            .catch(error => console.error('Error:', error));
    };

    const fetchCategory = () => {
        axios.get(`/api/admin/categories/${categoryId}`)
            .then(res => {
                const category = res.data;
                setFormData({
                    name: category.name || '',
                    slug: category.slug || '',
                    description: category.description || '',
                    position: category.position || 0,
                    available_from: category.available_from || '',
                    available_till: category.available_till || '',
                    status: category.status || 'active',
                    parent_id: category.parent_id || '',
                });
                if (category.image) {
                    setImagePreview(`/storage/${category.image}`);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Failed to fetch category details');
            });
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Auto-generate slug from name
        if (name === 'name' && !isEdit) {
            const slug = value.toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== '' && formData[key] !== null) {
                data.append(key, formData[key]);
            }
        });

        if (imageFile) {
            data.append('image', imageFile);
        }

        try {
            if (isEdit) {
                data.append('_method', 'PUT');
                await axios.post(`/api/admin/categories/${categoryId}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Category updated successfully!');
            } else {
                await axios.post('/api/admin/categories', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Category created successfully!');
            }
            router.visit('/admin/categories');
        } catch (error) {
            console.error('Error:', error);
            alert(error.response?.data?.message || 'Failed to save category');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    {isEdit ? 'Edit Category' : 'Create Category'}
                </h2>
            }
        >
            <Head title={isEdit ? 'Edit Category' : 'Create Category'} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white shadow-sm rounded-lg">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h1 className="text-3xl font-bold">
                                    {isEdit ? '✏️ Edit Category' : '➕ Create Category'}
                                </h1>
                                <Link href="/admin/categories" className="btn btn-ghost">
                                    ← Back
                                </Link>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Image Upload */}
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Category Image</span>
                                    </label>
                                    <div className="flex items-center gap-4">
                                        {imagePreview && (
                                            <div className="avatar">
                                                <div className="w-32 h-32 rounded">
                                                    <img src={imagePreview} alt="Preview" />
                                                </div>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="file-input file-input-bordered w-full max-w-xs"
                                        />
                                    </div>
                                </div>

                                {/* Name & Slug */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Name *</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Slug *</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="slug"
                                            value={formData.slug}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Description</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="textarea textarea-bordered h-24"
                                    ></textarea>
                                </div>

                                {/* Parent Category */}
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Parent Category</span>
                                    </label>
                                    <select
                                        name="parent_id"
                                        value={formData.parent_id}
                                        onChange={handleChange}
                                        className="select select-bordered"
                                    >
                                        <option value="">None (Top Level)</option>
                                        {categories.filter(c => c.id != categoryId).map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Position & Status */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Display Position</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="position"
                                            value={formData.position}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            min="0"
                                        />
                                        <label className="label">
                                            <span className="label-text-alt">Lower numbers appear first</span>
                                        </label>
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Status</span>
                                        </label>
                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleChange}
                                            className="select select-bordered"
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Availability Time */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Available From (Time)</span>
                                        </label>
                                        <input
                                            type="time"
                                            name="available_from"
                                            value={formData.available_from}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Available Till (Time)</span>
                                        </label>
                                        <input
                                            type="time"
                                            name="available_till"
                                            value={formData.available_till}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                        />
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end gap-2 pt-4">
                                    <Link href="/admin/categories" className="btn btn-ghost">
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
                                            isEdit ? 'Update Category' : 'Create Category'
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

