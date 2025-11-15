import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function ProductForm({ auth, productId = null }) {
    const [categories, setCategories] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        category_id: '',
        name: '',
        short_description: '',
        description: '',
        base_price: '',
        is_featured: false,
        is_active: true,
        available_from: '',
        available_until: '',
        tags: '',
    });
    const [variants, setVariants] = useState([
        { name: 'Regular', price: '', is_active: true }
    ]);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const isEdit = productId !== null;

    useEffect(() => {
        fetchCategories();
        if (isEdit) {
            fetchProduct();
        }
    }, []);

    const fetchCategories = () => {
        axios.get('/api/admin/categories')
            .then(res => setCategories(res.data))
            .catch(error => console.error('Error:', error));
    };

    const fetchProduct = () => {
        axios.get(`/api/admin/products/${productId}`)
            .then(res => {
                const product = res.data;
                setFormData({
                    category_id: product.category_id,
                    name: product.name,
                    short_description: product.short_description || '',
                    description: product.description || '',
                    base_price: product.base_price,
                    is_featured: product.is_featured,
                    is_active: product.is_active,
                    available_from: product.available_from || '',
                    available_until: product.available_until || '',
                    tags: product.tags?.join(', ') || '',
                });
                if (product.variants?.length > 0) {
                    setVariants(product.variants.map(v => ({
                        id: v.id,
                        name: v.name,
                        price: v.price,
                        special_price: v.special_price || '',
                        is_active: v.is_active
                    })));
                }
                if (product.image) {
                    setImagePreview(`/storage/${product.image}`);
                }
            })
            .catch(error => console.error('Error:', error));
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const addVariant = () => {
        setVariants([...variants, { name: '', price: '', is_active: true }]);
    };

    const removeVariant = (index) => {
        setVariants(variants.filter((_, i) => i !== index));
    };

    const updateVariant = (index, field, value) => {
        const updated = [...variants];
        updated[index] = { ...updated[index], [field]: value };
        setVariants(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const data = new FormData();
            
            // Add basic fields
            Object.keys(formData).forEach(key => {
                if (key === 'tags') {
                    // Convert comma-separated tags to array
                    const tagsArray = formData[key].split(',').map(t => t.trim()).filter(t => t);
                    data.append(key, JSON.stringify(tagsArray));
                } else {
                    data.append(key, formData[key]);
                }
            });

            // Add image if present
            if (imageFile) {
                data.append('image', imageFile);
            }

            // Add variants
            data.append('variants', JSON.stringify(variants));

            const url = isEdit ? `/api/admin/products/${productId}` : '/api/admin/products';
            const method = isEdit ? 'put' : 'post';

            // For Laravel, we need to send PUT requests as POST with _method
            if (isEdit) {
                data.append('_method', 'PUT');
                await axios.post(url, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await axios.post(url, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            alert(isEdit ? 'Product updated successfully!' : 'Product created successfully!');
            router.visit('/admin/products');
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to save product');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">
                {isEdit ? 'Edit Product' : 'Create Product'}
            </h2>}
        >
            <Head title={isEdit ? 'Edit Product' : 'Create Product'} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Product Name *</span>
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
                                            <span className="label-text font-bold">Category *</span>
                                        </label>
                                        <select
                                            name="category_id"
                                            value={formData.category_id}
                                            onChange={handleChange}
                                            className="select select-bordered"
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Short Description</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="short_description"
                                        value={formData.short_description}
                                        onChange={handleChange}
                                        className="input input-bordered"
                                    />
                                </div>

                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Full Description</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="textarea textarea-bordered h-24"
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Base Price *</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            name="base_price"
                                            value={formData.base_price}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            required
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text font-bold">Tags (comma-separated)</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="tags"
                                            value={formData.tags}
                                            onChange={handleChange}
                                            className="input input-bordered"
                                            placeholder="vegetarian, spicy, healthy"
                                        />
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-bold">Product Image</span>
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="file-input file-input-bordered w-full"
                                    />
                                    {imagePreview && (
                                        <div className="mt-4">
                                            <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                                        </div>
                                    )}
                                </div>

                                {/* Product Variants */}
                                <div className="border-t pt-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-bold">Product Variants (Sizes)</h3>
                                        <button type="button" onClick={addVariant} className="btn btn-sm btn-outline">
                                            + Add Variant
                                        </button>
                                    </div>

                                    {variants.map((variant, index) => (
                                        <div key={index} className="grid grid-cols-12 gap-4 mb-4 items-end">
                                            <div className="col-span-4 form-control">
                                                <label className="label">
                                                    <span className="label-text">Variant Name</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={variant.name}
                                                    onChange={(e) => updateVariant(index, 'name', e.target.value)}
                                                    className="input input-bordered input-sm"
                                                    placeholder="Small / Medium / Large"
                                                />
                                            </div>
                                            <div className="col-span-3 form-control">
                                                <label className="label">
                                                    <span className="label-text">Price</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={variant.price}
                                                    onChange={(e) => updateVariant(index, 'price', e.target.value)}
                                                    className="input input-bordered input-sm"
                                                />
                                            </div>
                                            <div className="col-span-3 form-control">
                                                <label className="label">
                                                    <span className="label-text">Special Price</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={variant.special_price || ''}
                                                    onChange={(e) => updateVariant(index, 'special_price', e.target.value)}
                                                    className="input input-bordered input-sm"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                {variants.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeVariant(index)}
                                                        className="btn btn-sm btn-error w-full"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Checkboxes */}
                                <div className="flex gap-6">
                                    <label className="label cursor-pointer gap-2">
                                        <input
                                            type="checkbox"
                                            name="is_featured"
                                            checked={formData.is_featured}
                                            onChange={handleChange}
                                            className="checkbox checkbox-primary"
                                        />
                                        <span className="label-text">Featured Product</span>
                                    </label>

                                    <label className="label cursor-pointer gap-2">
                                        <input
                                            type="checkbox"
                                            name="is_active"
                                            checked={formData.is_active}
                                            onChange={handleChange}
                                            className="checkbox checkbox-primary"
                                        />
                                        <span className="label-text">Active</span>
                                    </label>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex gap-4 pt-6 border-t">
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
                                            isEdit ? 'Update Product' : 'Create Product'
                                        )}
                                    </button>
                                    <Link href="/admin/products" className="btn btn-ghost">
                                        Cancel
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

