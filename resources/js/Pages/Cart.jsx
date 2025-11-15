import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Cart() {
    const { auth } = usePage().props;
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        fetchCart();
    }, []);

    const fetchCart = () => {
        axios.get('/api/cart')
            .then(res => {
                setCart(res.data);
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    };

    const updateQuantity = (itemId, newQuantity) => {
        if (newQuantity < 1) return;

        axios.patch(`/api/cart/${itemId}`, { quantity: newQuantity })
            .then(() => {
                fetchCart();
            })
            .catch(error => console.error('Error:', error));
    };

    const removeItem = (itemId) => {
        if (!confirm('Remove this item from cart?')) return;

        axios.delete(`/api/cart/${itemId}`)
            .then(() => {
                fetchCart();
            })
            .catch(error => console.error('Error:', error));
    };

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Cart" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    const isEmpty = !cart?.items || cart.items.length === 0;

    return (
        <GuestLayout>
            <Head title="Shopping Cart" />

            <div className="container mx-auto px-4 py-12">
                <h1 className="text-4xl font-bold mb-8">🛒 Shopping Cart</h1>

                {isEmpty ? (
                    <div className="text-center py-16">
                        <p className="text-2xl text-gray-500 mb-8">Your cart is empty</p>
                        <Link href="/" className="btn btn-primary btn-lg">
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.items.map((item) => (
                                <div key={item.id} className="card bg-base-100 shadow-xl">
                                    <div className="card-body">
                                        <div className="flex gap-6">
                                            {/* Product Image */}
                                            <div className="w-24 h-24 flex-shrink-0">
                                                {item.product?.image ? (
                                                    <img
                                                        src={`/storage/${item.product.image}`}
                                                        alt={item.product.name}
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-base-200 rounded-lg flex items-center justify-center text-4xl">
                                                        🍽️
                                                    </div>
                                                )}
                                            </div>

                                            {/* Product Info */}
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold">{item.product?.name}</h3>
                                                {item.product_variant && (
                                                    <p className="text-sm text-gray-500">{item.product_variant.name}</p>
                                                )}
                                                <p className="text-lg font-bold text-primary mt-2">
                                                    ₹{item.unit_price}
                                                </p>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex flex-col items-end justify-between">
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="btn btn-ghost btn-sm text-error"
                                                >
                                                    🗑️
                                                </button>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="btn btn-sm btn-circle btn-outline"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="text-lg font-bold w-8 text-center">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="btn btn-sm btn-circle btn-outline"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <p className="text-lg font-bold">
                                                    ₹{item.total_price}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="card bg-base-100 shadow-xl sticky top-4">
                                <div className="card-body">
                                    <h2 className="card-title">Order Summary</h2>

                                    <div className="divider"></div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span>Subtotal</span>
                                            <span className="font-bold">₹{cart.subtotal}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Items</span>
                                            <span className="font-bold">{cart.items_count}</span>
                                        </div>
                                    </div>

                                    <div className="divider"></div>

                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">₹{cart.grand_total}</span>
                                    </div>

                                    <Link
                                        href="/checkout"
                                        className="btn btn-primary btn-lg w-full mt-4"
                                    >
                                        Proceed to Checkout
                                    </Link>

                                    <Link
                                        href="/"
                                        className="btn btn-ghost w-full"
                                    >
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </GuestLayout>
    );
}

