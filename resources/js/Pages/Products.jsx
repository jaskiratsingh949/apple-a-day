import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Products({ categoryId = null }) {
    const { auth } = usePage().props;
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState(categoryId);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, [selectedCategory, searchTerm]);

    const fetchCategories = () => {
        axios.get('/api/categories')
            .then(res => {
                setCategories(res.data);
            })
            .catch(error => console.error('Error fetching categories:', error));
    };

    const fetchProducts = () => {
        setLoading(true);
        let url = '/api/products?';
        
        if (selectedCategory) {
            url += `category_id=${selectedCategory}&`;
        }
        if (searchTerm) {
            url += `search=${searchTerm}&`;
        }

        axios.get(url)
            .then(res => {
                setProducts(res.data.data || res.data);
            })
            .catch(error => {
                console.error('Error fetching products:', error);
                setProducts([]);
            })
            .finally(() => setLoading(false));
    };

    const toggleFavorite = (productId) => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        axios.post(`/api/favorites/${productId}/toggle`)
            .then(() => {
                fetchProducts(); // Refresh to update favorite status
            })
            .catch(error => console.error('Error:', error));
    };

    return (
        <GuestLayout>
            <Head title="Products" />

            <div className="container mx-auto px-4 py-12">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-4">🍽️ Our Menu</h1>
                    <p className="text-gray-600">Browse our delicious selection of fresh, healthy food</p>
                </div>

                {/* Search Bar */}
                <div className="mb-8">
                    <div className="form-control max-w-md">
                        <div className="input-group">
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="input input-bordered w-full"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="btn btn-square btn-primary">
                                🔍
                            </button>
                        </div>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="mb-8">
                    <div className="flex gap-3 overflow-x-auto pb-4">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`btn ${!selectedCategory ? 'btn-primary' : 'btn-outline'}`}
                        >
                            All
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setSelectedCategory(category.id)}
                                className={`btn ${selectedCategory === category.id ? 'btn-primary' : 'btn-outline'}`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Products Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <span className="loading loading-spinner loading-lg text-primary"></span>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-2xl text-gray-500 mb-4">No products found</p>
                        <button onClick={() => { setSearchTerm(''); setSelectedCategory(null); }} className="btn btn-primary">
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <div key={product.id} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all">
                                <figure className="relative">
                                    {product.image ? (
                                        <img
                                            src={`/storage/${product.image}`}
                                            alt={product.name}
                                            className="h-48 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="bg-base-200 h-48 w-full flex items-center justify-center text-6xl">
                                            🍽️
                                        </div>
                                    )}
                                    {auth.user && (
                                        <button
                                            onClick={() => toggleFavorite(product.id)}
                                            className="absolute top-2 right-2 btn btn-circle btn-sm bg-white/80 hover:bg-white border-0"
                                        >
                                            {product.is_favorited ? '❤️' : '🤍'}
                                        </button>
                                    )}
                                    {product.is_featured && (
                                        <div className="absolute top-2 left-2 badge badge-secondary">
                                            Featured
                                        </div>
                                    )}
                                </figure>
                                <div className="card-body">
                                    <h3 className="card-title text-lg">
                                        {product.name}
                                        {product.tags?.includes('vegetarian') && (
                                            <span className="badge badge-success badge-sm">🌱</span>
                                        )}
                                    </h3>
                                    <p className="text-sm text-gray-600 line-clamp-2">
                                        {product.short_description}
                                    </p>
                                    <div className="card-actions justify-between items-center mt-4">
                                        <div>
                                            <span className="text-2xl font-bold text-primary">
                                                ₹{product.variants?.[0]?.price || 0}
                                            </span>
                                            {product.variants?.length > 1 && (
                                                <p className="text-xs text-gray-500">
                                                    {product.variants.length} sizes
                                                </p>
                                            )}
                                        </div>
                                        <Link
                                            href={`/product/${product.id}`}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Order Now
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </GuestLayout>
    );
}

