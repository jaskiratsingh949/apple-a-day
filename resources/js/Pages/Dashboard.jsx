import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const baseApi = `${window.location.origin}/api`;

export default function Dashboard({ auth }) {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState(null);
    const [toast, setToast] = useState(null);
    const [cartBusyId, setCartBusyId] = useState(null);

    useEffect(() => {
        let isMounted = true;
        async function bootstrap() {
            try {
                const [categoryRes, productRes] = await Promise.all([
                    axios.get(`${baseApi}/categories`),
                    axios.get(`${baseApi}/products`),
                ]);
                if (!isMounted) return;
                setCategories(categoryRes.data.data ?? categoryRes.data ?? []);
                setProducts(productRes.data.data ?? productRes.data ?? []);
            } catch (error) {
                console.error(error);
                triggerToast('error', 'Unable to load menu right now. Please try again.');
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        bootstrap();
        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    const filteredProducts = useMemo(() => {
        if (!activeCategory) return products;
        return products.filter((product) => product.category_id === activeCategory);
    }, [activeCategory, products]);

    const handleCategoryClick = async (categoryId) => {
        setActiveCategory(categoryId);
        setLoading(true);
        try {
            const response = await axios.get(`${baseApi}/products`, {
                params: categoryId ? { category_id: categoryId } : {},
            });
            setProducts(response.data.data ?? response.data ?? []);
        } catch (error) {
            console.error(error);
            triggerToast('error', 'Unable to filter products. Showing all.');
        } finally {
            setLoading(false);
        }
    };

    const triggerToast = (type, message) => {
        setToast({ type, message });
    };

    const handleAddToCart = async (product) => {
        setCartBusyId(product.id);
        try {
            await axios.post(`${baseApi}/cart`, {
                product_id: product.id,
                quantity: 1,
            });
            triggerToast('success', `${product.name} added to cart`);
        } catch (error) {
            console.error(error);
            const message =
                error?.response?.data?.message ??
                'Could not add item to cart. Please try again.';
            triggerToast('error', message);
        } finally {
            setCartBusyId(null);
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Apple A Day" />
            <div className="min-h-screen bg-base-100">
                <nav className="navbar bg-base-100 shadow-sm px-4 md:px-8">
                    <div>
                        <span className="text-2xl font-semibold text-primary flex items-center gap-2">
                            <span role="img" aria-label="apple">
                                🍎
                            </span>
                            Apple A Day
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/cart"
                            className="btn btn-ghost btn-circle"
                            aria-label="Go to cart"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                                className="w-6 h-6"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M2.25 3h1.386c.51 0 .955.343 1.08.835l.383 1.53M7.5 14.25h9.75m0 0L18.75 6H4.125m3.375 8.25a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5zm9.75 0a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z"
                                />
                            </svg>
                        </Link>
                    </div>
                </nav>

                <main className="mx-auto max-w-6xl px-4 md:px-6 py-8 space-y-8">
                    <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-neutral">Healthy cravings, delivered</h1>
                            <p className="text-base text-neutral/60">
                                Choose from thoughtfully curated meals, right from the campus kitchen.
                            </p>
                        </div>
                        <Link href="/cart" className="btn btn-primary">
                            Go to Cart
                        </Link>
                    </header>

                    <section className="space-y-4">
                        <h2 className="text-xl font-semibold text-neutral">Browse Categories</h2>
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => handleCategoryClick(null)}
                                className={`btn btn-sm rounded-full ${
                                    activeCategory === null ? 'btn-primary' : 'btn-outline'
                                }`}
                            >
                                All items
                            </button>
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => handleCategoryClick(category.id)}
                                    className={`btn btn-sm rounded-full ${
                                        activeCategory === category.id ? 'btn-primary' : 'btn-outline'
                                    }`}
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-semibold text-neutral">Popular dishes</h2>
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, index) => (
                                    <div key={index} className="skeleton h-64 w-full rounded-3xl" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredProducts.length === 0 && (
                                    <div className="col-span-full alert alert-info shadow">
                                        <span>No items found for this category. Try another filter!</span>
                                    </div>
                                )}
                                {filteredProducts.map((product) => (
                                    <article
                                        key={product.id}
                                        className="card bg-base-100 shadow-lg hover:shadow-xl transition"
                                    >
                                        {product.thumbnail_url ? (
                                            <figure className="h-48 overflow-hidden rounded-t-2xl bg-base-200">
                                                <img
                                                    src={product.thumbnail_url}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </figure>
                                        ) : (
                                            <div className="h-48 bg-base-200 rounded-t-2xl grid place-content-center text-neutral/40">
                                                🍽️
                                            </div>
                                        )}
                                        <div className="card-body gap-3">
                                            <div className="space-y-1">
                                                <h3 className="card-title text-lg">{product.name}</h3>
                                                <p className="text-sm text-neutral/70 line-clamp-2">
                                                    {product.description ?? 'Made fresh every single day.'}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xl font-semibold text-primary">
                                                    ₹{Number(product.base_price).toFixed(2)}
                                                </span>
                                                {product.meal_period && (
                                                    <span className="badge badge-outline capitalize">
                                                        {product.meal_period}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="card-actions justify-end">
                                                <button
                                                    type="button"
                                                    disabled={cartBusyId === product.id}
                                                    onClick={() => handleAddToCart(product)}
                                                    className={`btn btn-primary w-full ${
                                                        cartBusyId === product.id ? 'loading' : ''
                                                    }`}
                                                >
                                                    {cartBusyId === product.id ? 'Adding...' : 'Add to Cart'}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                {toast && (
                    <div className="toast toast-end toast-top z-50">
                        <div
                            className={`alert ${
                                toast.type === 'error' ? 'alert-error' : 'alert-success'
                            } shadow-lg`}
                        >
                            <span>{toast.message}</span>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
