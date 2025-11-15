import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Home() {
    const { auth } = usePage().props;
    const [categories, setCategories] = useState([]);
    const [recentProducts, setRecentProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantities, setQuantities] = useState({});
    const [addingToCart, setAddingToCart] = useState({});

    useEffect(() => {
        Promise.all([
            axios.get('/api/categories'),
            axios.get('/api/products?limit=8')
        ])
        .then(([categoriesRes, productsRes]) => {
            setCategories(categoriesRes.data || []);
            const products = productsRes.data?.data || productsRes.data || [];
            setRecentProducts(products);
            // Initialize quantities to 1 for each product
            const initialQty = {};
            products.forEach(p => initialQty[p.id] = 1);
            setQuantities(initialQty);
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            setCategories([]);
            setRecentProducts([]);
        })
        .finally(() => setLoading(false));
    }, []);

    const updateQuantity = (productId, delta) => {
        setQuantities(prev => ({
            ...prev,
            [productId]: Math.max(1, (prev[productId] || 1) + delta)
        }));
    };

    const toggleFavorite = async (productId, e) => {
        e.preventDefault(); // Prevent card click
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        try {
            await axios.post(`/api/favorites/${productId}/toggle`);
            // Refresh products to update favorite status
            const productsRes = await axios.get('/api/products?limit=8');
            const products = productsRes.data?.data || productsRes.data || [];
            setRecentProducts(products);
        } catch (error) {
            console.error('Error toggling favorite:', error);
            alert('Failed to update favorite. Please try again.');
        }
    };

    const addToCart = async (product) => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        const firstVariant = product.variants?.[0];
        if (!firstVariant) {
            alert('Product has no variants available');
            return;
        }

        setAddingToCart(prev => ({ ...prev, [product.id]: true }));

        try {
            await axios.post('/api/cart', {
                product_variant_id: firstVariant.id,
                quantity: quantities[product.id] || 1,
            });
            alert('Added to cart successfully! 🛒');
            setQuantities(prev => ({ ...prev, [product.id]: 1 })); // Reset to 1
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert(error.response?.data?.message || 'Failed to add to cart. Please try again.');
        } finally {
            setAddingToCart(prev => ({ ...prev, [product.id]: false }));
        }
    };

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Home" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title="Home" />

            {/* Hero Section */}
            <div className="hero min-h-[280px] bg-gradient-to-r from-primary via-secondary to-accent py-8">
                <div className="hero-content text-center text-white">
                    <div className="max-w-2xl">
                        <h1 className="text-3xl md:text-4xl font-bold mb-3">🍎 An Apple A Day</h1>
                        <p className="text-base md:text-lg mb-5 opacity-90">
                            Fresh, healthy, and delicious food delivered to your doorstep
                        </p>
                        <Link href="/products" className="btn btn-secondary btn-md shadow-lg hover:shadow-xl">
                            Order Now
                        </Link>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Categories */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={`/products?category=${category.id}`}
                                className="card bg-base-100 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                            >
                                <figure className="px-3 pt-3">
                                    {category.image ? (
                                        <img
                                            src={`/storage/${category.image}`}
                                            alt={category.name}
                                            className="rounded-lg h-24 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="bg-base-200 rounded-lg h-24 w-full flex items-center justify-center text-3xl">
                                            🍴
                                        </div>
                                    )}
                                </figure>
                                <div className="card-body items-center text-center p-3">
                                    <h3 className="card-title text-base font-semibold">{category.name}</h3>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Recent Products */}
                <section>
                    <h2 className="text-2xl font-bold mb-6">Popular Dishes</h2>
                    {recentProducts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
                            {recentProducts.map((product) => (
                                <div key={product.id} className="card bg-base-100 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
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
                                                onClick={(e) => toggleFavorite(product.id, e)}
                                                className="absolute top-2 right-2 btn btn-circle btn-sm bg-white/80 hover:bg-white border-0 shadow-md"
                                            >
                                                {product.is_favorited ? '❤️' : '🤍'}
                                            </button>
                                        )}
                                    </figure>
                                    <div className="card-body">
                                        <h3 className="card-title">{product.name}</h3>
                                        <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                                        
                                        {/* Price */}
                                        <div className="mt-3">
                                            <span className="text-2xl font-bold text-primary">
                                                ₹{product.variants?.[0]?.price || 0}
                                            </span>
                                            {product.variants?.length > 1 && (
                                                <p className="text-xs text-gray-500">
                                                    {product.variants.length} variants available
                                                </p>
                                            )}
                                        </div>

                                        {/* Quantity Controls */}
                                        <div className="flex items-center gap-3 mt-4">
                                            <button
                                                onClick={() => updateQuantity(product.id, -1)}
                                                className="btn btn-sm btn-circle btn-outline"
                                                disabled={quantities[product.id] <= 1}
                                            >
                                                -
                                            </button>
                                            <span className="text-lg font-bold w-8 text-center">
                                                {quantities[product.id] || 1}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(product.id, 1)}
                                                className="btn btn-sm btn-circle btn-outline"
                                            >
                                                +
                                            </button>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="card-actions flex-col gap-2 mt-4">
                                            <button
                                                onClick={() => addToCart(product)}
                                                disabled={addingToCart[product.id]}
                                                className="btn btn-primary btn-block btn-sm"
                                            >
                                                {addingToCart[product.id] ? (
                                                    <>
                                                        <span className="loading loading-spinner loading-xs"></span>
                                                        Adding...
                                                    </>
                                                ) : (
                                                    <>🛒 Add to Cart</>
                                                )}
                                            </button>
                                            <Link
                                                href={`/product/${product.id}`}
                                                className="btn btn-outline btn-block btn-sm"
                                            >
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-xl text-gray-600">No products available yet.</p>
                            {auth.user?.role === 'admin' && (
                                <Link href="/admin/products/create" className="btn btn-primary mt-4">
                                    Add Products
                                </Link>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </GuestLayout>
    );
}

