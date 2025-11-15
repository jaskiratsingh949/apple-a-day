import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Favorites() {
    const { auth } = usePage().props;
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        fetchFavorites();
    }, []);

    const fetchFavorites = () => {
        axios.get('/api/favorites')
            .then(res => {
                setProducts(res.data.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const removeFavorite = (productId) => {
        axios.post(`/api/favorites/${productId}/toggle`)
            .then(() => {
                fetchFavorites();
            })
            .catch(error => console.error('Error:', error));
    };

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Favorites" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title="My Favorites" />

            <div className="container mx-auto px-4 py-12">
                <h1 className="text-4xl font-bold mb-8">❤️ My Favorites</h1>

                {products.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-2xl text-gray-500 mb-8">No favorites yet</p>
                        <Link href="/" className="btn btn-primary btn-lg">
                            Discover Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <div key={product.id} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
                                <figure>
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
                                </figure>
                                <div className="card-body">
                                    <div className="flex justify-between items-start">
                                        <h3 className="card-title flex-1">{product.name}</h3>
                                        <button
                                            onClick={() => removeFavorite(product.id)}
                                            className="btn btn-ghost btn-sm btn-circle"
                                        >
                                            ❤️
                                        </button>
                                    </div>
                                    <p className="text-sm text-gray-600">{product.short_description}</p>
                                    <div className="card-actions justify-between items-center mt-4">
                                        <span className="text-2xl font-bold text-primary">
                                            ₹{product.variants?.[0]?.price || 0}
                                        </span>
                                        <Link
                                            href={`/product/${product.id}`}
                                            className="btn btn-primary btn-sm"
                                        >
                                            View Details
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

