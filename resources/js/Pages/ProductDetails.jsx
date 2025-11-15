import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ProductDetails({ productId }) {
    const { auth } = usePage().props;
    const [product, setProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        axios.get(`/api/products/${productId}`)
            .then(res => {
                setProduct(res.data);
                if (res.data.variants?.length > 0) {
                    setSelectedVariant(res.data.variants[0]);
                }
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    }, [productId]);

    const addToCart = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        setAdding(true);
        axios.post('/api/cart', {
            product_variant_id: selectedVariant.id,
            quantity: quantity
        })
        .then(res => {
            alert('Added to cart!');
        })
        .catch(error => {
            alert('Failed to add to cart');
            console.error('Error:', error);
        })
        .finally(() => setAdding(false));
    };

    const toggleFavorite = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        axios.post(`/api/favorites/${product.id}/toggle`)
            .then(res => {
                setProduct({...product, is_favorited: res.data.is_favorited});
            })
            .catch(error => console.error('Error:', error));
    };

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Loading..." />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    if (!product) {
        return (
            <GuestLayout>
                <Head title="Product Not Found" />
                <div className="container mx-auto px-4 py-12 text-center">
                    <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
                    <Link href="/" className="btn btn-primary">Back to Home</Link>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title={product.name} />

            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Product Image */}
                    <div>
                        {product.image ? (
                            <img
                                src={`/storage/${product.image}`}
                                alt={product.name}
                                className="w-full rounded-2xl shadow-2xl"
                            />
                        ) : (
                            <div className="bg-base-200 w-full h-96 rounded-2xl flex items-center justify-center text-9xl">
                                🍽️
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div>
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
                                <p className="text-sm text-gray-500">{product.category?.name}</p>
                            </div>
                            {auth.user && (
                                <button
                                    onClick={toggleFavorite}
                                    className={`btn btn-circle ${product.is_favorited ? 'btn-error' : 'btn-ghost'}`}
                                >
                                    ❤️
                                </button>
                            )}
                        </div>

                        <p className="text-lg text-gray-700 mb-6">{product.description}</p>

                        {/* Tags */}
                        {product.tags && product.tags.length > 0 && (
                            <div className="flex gap-2 mb-6">
                                {product.tags.map((tag, index) => (
                                    <span key={index} className="badge badge-primary badge-lg">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Variants */}
                        {product.variants && product.variants.length > 0 && (
                            <div className="mb-6">
                                <label className="label">
                                    <span className="label-text font-bold">Select Size</span>
                                </label>
                                <div className="flex gap-3">
                                    {product.variants.map((variant) => (
                                        <button
                                            key={variant.id}
                                            onClick={() => setSelectedVariant(variant)}
                                            className={`btn ${selectedVariant?.id === variant.id ? 'btn-primary' : 'btn-outline'}`}
                                        >
                                            {variant.name} - ₹{variant.price}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div className="mb-6">
                            <label className="label">
                                <span className="label-text font-bold">Quantity</span>
                            </label>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="btn btn-circle btn-outline"
                                >
                                    -
                                </button>
                                <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="btn btn-circle btn-outline"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Price and Add to Cart */}
                        <div className="flex items-center gap-6 mb-6">
                            <div>
                                <p className="text-sm text-gray-500">Total Price</p>
                                <p className="text-4xl font-bold text-primary">
                                    ₹{((selectedVariant?.price || 0) * quantity).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={addToCart}
                            disabled={adding}
                            className="btn btn-primary btn-lg w-full"
                        >
                            {adding ? (
                                <span className="loading loading-spinner"></span>
                            ) : (
                                <>🛒 Add to Cart</>
                            )}
                        </button>
                    </div>
                </div>

                {/* Reviews Section (Optional) */}
                {product.reviews && product.reviews.length > 0 && (
                    <div className="mt-16">
                        <h2 className="text-3xl font-bold mb-8">Customer Reviews</h2>
                        <div className="space-y-4">
                            {product.reviews.map((review) => (
                                <div key={review.id} className="card bg-base-100 shadow-xl">
                                    <div className="card-body">
                                        <div className="flex items-center gap-4">
                                            <div className="avatar placeholder">
                                                <div className="bg-primary text-white rounded-full w-12">
                                                    <span>{review.user?.name.charAt(0)}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="font-bold">{review.user?.name}</h3>
                                                <div className="rating rating-sm">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <input
                                                            key={star}
                                                            type="radio"
                                                            className="mask mask-star-2 bg-orange-400"
                                                            checked={star === review.rating}
                                                            disabled
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <p className="mt-4">{review.comment}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </GuestLayout>
    );
}

