import { Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function BillingCounter({ auth }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cartLoading, setCartLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [orderSubmitting, setOrderSubmitting] = useState(false);
    const [error, setError] = useState(null);
    
    // Order form data
    const [formData, setFormData] = useState({
        order_type: 'normal',
        contact_name: '',
        contact_phone: '',
        service_mode: 'takeaway',
        payment_method: 'cash',
        address: '',
        special_requests: '',
        class: '',
        section: '',
        supported_staff: '',
        total_strength: '',
    });
    
    const [phoneSuggestions, setPhoneSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showFetchButton, setShowFetchButton] = useState(false);

    // Fetch products and categories on mount and when filters change
    useEffect(() => {
        let isMounted = true;
        
        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Fetch all data in parallel
                const [productsRes, categoriesRes, cartRes] = await Promise.allSettled([
                    (async () => {
                        const params = { limit: 'all', status: 'active' };
                        if (selectedCategory) params.category_id = selectedCategory;
                        if (searchQuery) params.search = searchQuery;
                        return axios.get('/api/admin/products', { params });
                    })(),
                    axios.get('/api/admin/categories'),
                    axios.get('/api/cart')
                ]);

                if (!isMounted) return;

                // Handle products
                if (productsRes.status === 'fulfilled') {
                    const productsData = productsRes.value.data.data || productsRes.value.data;
                    setProducts(Array.isArray(productsData) ? productsData : []);
                } else {
                    console.error('Error fetching products:', productsRes.reason);
                    setError('Failed to load products');
                }

                // Handle categories
                if (categoriesRes.status === 'fulfilled') {
                    setCategories(categoriesRes.value.data.data || categoriesRes.value.data || []);
                } else {
                    console.error('Error fetching categories:', categoriesRes.reason);
                }

                // Handle cart
                if (cartRes.status === 'fulfilled') {
                    setCart(cartRes.value.data);
                } else {
                    console.error('Error fetching cart:', cartRes.reason);
                }
            } catch (err) {
                console.error('Error loading data:', err);
                if (isMounted) {
                    setError('Failed to load data. Please refresh the page.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            isMounted = false;
        };
    }, [selectedCategory, searchQuery]);

    const fetchCart = async () => {
        try {
            const response = await axios.get('/api/cart');
            setCart(response.data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    // Add to cart
    const handleAddToCart = async (variant) => {
        if (!variant || !variant.id) {
            alert('Invalid variant selected');
            return;
        }

        setCartLoading(true);
        try {
            await axios.post('/api/cart', {
                product_variant_id: variant.id,
                quantity: 1,
            });
            await fetchCart();
            // Visual feedback - could add a toast notification here
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert(error?.response?.data?.message || 'Failed to add item to cart');
        } finally {
            setCartLoading(false);
        }
    };

    // Update cart item quantity
    const handleUpdateQuantity = async (itemId, quantity) => {
        if (quantity < 1) {
            handleRemoveFromCart(itemId);
            return;
        }

        setCartLoading(true);
        try {
            await axios.patch(`/api/cart/${itemId}`, { quantity });
            await fetchCart();
        } catch (error) {
            console.error('Error updating cart:', error);
            alert('Failed to update cart item');
        } finally {
            setCartLoading(false);
        }
    };

    // Remove from cart
    const handleRemoveFromCart = async (itemId) => {
        setCartLoading(true);
        try {
            await axios.delete(`/api/cart/${itemId}`);
            await fetchCart();
        } catch (error) {
            console.error('Error removing from cart:', error);
            alert('Failed to remove item from cart');
        } finally {
            setCartLoading(false);
        }
    };

    // Clear cart
    const handleClearCart = async () => {
        if (!confirm('Are you sure you want to clear the cart?')) return;
        
        if (!cart?.items || cart.items.length === 0) return;
        
        setCartLoading(true);
        try {
            for (const item of cart.items) {
                await axios.delete(`/api/cart/${item.id}`);
            }
            await fetchCart();
        } catch (error) {
            console.error('Error clearing cart:', error);
            alert('Failed to clear cart');
        } finally {
            setCartLoading(false);
        }
    };

    // Phone suggestions
    const fetchPhoneSuggestions = async (phone) => {
        if (phone.length < 3) {
            setShowSuggestions(false);
            return;
        }

        try {
            const response = await axios.get(`/api/phone-suggestions?phone=${phone}`);
            if (response.data.suggestions && response.data.suggestions.length > 0) {
                setPhoneSuggestions(response.data.suggestions);
                setShowSuggestions(true);
            } else {
                setShowSuggestions(false);
            }
        } catch (error) {
            console.error('Error fetching suggestions:', error);
        }
    };

    // Fetch customer details
    const fetchCustomerDetails = async () => {
        if (!formData.contact_phone || formData.contact_phone.length !== 10) {
            alert('Please enter a valid 10-digit phone number');
            return;
        }

        try {
            const response = await axios.get(`/api/customer-details?phone=${formData.contact_phone}`);
            if (response.data.success) {
                const details = response.data.data;
                setFormData({
                    ...formData,
                    contact_name: details.contact_name || formData.contact_name,
                    address: details.address || formData.address,
                });
                alert('✅ Customer details loaded!');
            }
        } catch (error) {
            if (error.response?.status === 404) {
                alert('❌ No previous orders found for this number');
            } else {
                alert('❌ Failed to fetch details');
            }
        }
    };

    // Handle form change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
        if (name === 'contact_phone') {
            if (value.length >= 3) {
                fetchPhoneSuggestions(value);
            } else {
                setShowSuggestions(false);
            }
            
            if (value.length === 10) {
                setShowFetchButton(true);
            } else {
                setShowFetchButton(false);
            }
        }
    };

    // Place order
    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        
        if (!cart?.items || cart.items.length === 0) {
            alert('Cart is empty');
            return;
        }

        if (!formData.contact_name || !formData.contact_phone) {
            alert('Please fill in customer details');
            return;
        }

        setOrderSubmitting(true);
        try {
            const orderData = {
                cart_id: cart.id,
                order_type: formData.order_type,
                contact_name: formData.contact_name,
                contact_phone: formData.contact_phone,
                service_mode: formData.service_mode,
                payment_method: formData.payment_method,
                special_requests: formData.special_requests,
            };

            if (formData.order_type === 'normal') {
                orderData.address = formData.address;
            } else if (formData.order_type === 'bulk') {
                orderData.addition_info = {
                    class: formData.class,
                    section: formData.section,
                    supported_staff: formData.supported_staff,
                    total_strength: formData.total_strength,
                };
            }

            const response = await axios.post('/api/orders', orderData);
            const order = response.data.order;

            // Process payment (mock for cash/credit)
            if (formData.payment_method === 'cash' || formData.payment_method === 'credit') {
                try {
                    await axios.post('/api/payments/mock', {
                        order_id: order.id,
                        amount: order.grand_total,
                    });
                } catch (error) {
                    console.error('Payment processing error:', error);
                }
            }

            alert(`✅ Order placed successfully! Order Code: ${order.order_code}`);
            
            // Reset form and cart
            setFormData({
                order_type: 'normal',
                contact_name: '',
                contact_phone: '',
                service_mode: 'takeaway',
                payment_method: 'cash',
                address: '',
                special_requests: '',
                class: '',
                section: '',
                supported_staff: '',
                total_strength: '',
            });
            await fetchCart();
        } catch (error) {
            console.error('Error placing order:', error);
            alert(error?.response?.data?.message || 'Failed to place order');
        } finally {
            setOrderSubmitting(false);
        }
    };

    // Filter products and variants
    const filteredProducts = products
        .filter(product => {
            if (selectedCategory && product.category_id !== selectedCategory) return false;
            if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        })
        .map(product => ({
            ...product,
            variants: (product.variants || []).filter(variant => variant.status === 'active')
        }))
        .filter(product => product.variants && product.variants.length > 0);

    // Get price for variant
    const getVariantPrice = (variant) => {
        const now = new Date();
        if (variant.special_price && 
            variant.special_price_from && 
            variant.special_price_till &&
            new Date(variant.special_price_from) <= now &&
            new Date(variant.special_price_till) >= now) {
            return variant.special_price;
        }
        return variant.price;
    };

    // Show error state
    if (error && !loading) {
        return (
            <AuthenticatedLayout
                user={auth?.user}
                header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Billing Counter</h2>}
            >
                <Head title="Billing Counter" />
                <div className="py-12">
                    <div className="max-w-7xl mx-auto px-4">
                        <div className="alert alert-error">
                            <span>{error}</span>
                            <button onClick={() => window.location.reload()} className="btn btn-sm">
                                Reload
                            </button>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Billing Counter</h2>}
        >
            <Head title="Billing Counter" />

            <div className="py-4">
                <div className="max-w-[1920px] mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ minHeight: 'calc(100vh - 120px)' }}>
                        {/* Left Side - Products */}
                        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-4 overflow-hidden flex flex-col">
                            {/* Search and Category Filter */}
                            <div className="mb-4 flex gap-2 flex-wrap">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="input input-bordered input-sm flex-1 min-w-[200px]"
                                />
                                <select
                                    value={selectedCategory || ''}
                                    onChange={(e) => setSelectedCategory(e.target.value || null)}
                                    className="select select-bordered select-sm"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={() => {
                                        setSelectedCategory(null);
                                        setSearchQuery('');
                                    }}
                                    className="btn btn-sm btn-ghost"
                                >
                                    Clear
                                </button>
                            </div>

                            {/* Products Grid */}
                            <div className="flex-1 overflow-y-auto">
                                {loading ? (
                                    <div className="flex items-center justify-center h-full min-h-[400px]">
                                        <span className="loading loading-spinner loading-lg"></span>
                                    </div>
                                ) : filteredProducts.length === 0 ? (
                                    <div className="text-center text-gray-500 mt-8">
                                        <p className="text-lg mb-2">No products found</p>
                                        <p className="text-sm">Try adjusting your search or category filter</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                                        {filteredProducts.map(product => (
                                            <div key={product.id} className="border rounded-lg p-2 hover:shadow-md transition-shadow bg-white">
                                                <div className="font-semibold text-sm mb-2 line-clamp-2 text-gray-800">{product.name}</div>
                                                {product.variants && product.variants.length > 0 ? (
                                                    <div className="space-y-1">
                                                        {product.variants.map(variant => (
                                                            <button
                                                                key={variant.id}
                                                                onClick={() => handleAddToCart(variant)}
                                                                disabled={cartLoading}
                                                                className="w-full text-left p-2 rounded hover:bg-primary hover:text-white active:bg-primary-focus disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300 hover:border-primary transition-all duration-150"
                                                                title={`Add ${variant.name} to cart`}
                                                            >
                                                                <div className="text-xs font-medium">{variant.name}</div>
                                                                <div className="text-xs font-bold">₹{getVariantPrice(variant).toFixed(2)}</div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-gray-400 p-2">No variants</div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Side - Cart and Order Form */}
                        <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-4 overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100vh - 120px)' }}>
                            {/* Cart Items */}
                            <div className="flex-1 overflow-y-auto mb-4" style={{ minHeight: '200px', maxHeight: '300px' }}>
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="font-bold text-lg">Cart</h3>
                                    {cart?.items && cart.items.length > 0 && (
                                        <button
                                            onClick={handleClearCart}
                                            className="btn btn-xs btn-error"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                                
                                {cartLoading ? (
                                    <div className="flex items-center justify-center h-32">
                                        <span className="loading loading-spinner"></span>
                                    </div>
                                ) : !cart?.items || cart.items.length === 0 ? (
                                    <div className="text-center text-gray-500 py-8">
                                        Cart is empty
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {cart.items.map(item => (
                                            <div key={item.id} className="border rounded-lg p-2 bg-gray-50">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-semibold text-sm truncate">{item.product?.name}</div>
                                                        {item.productVariant && (
                                                            <div className="text-xs text-gray-500 truncate">{item.productVariant.name}</div>
                                                        )}
                                                        <div className="text-xs font-bold text-primary mt-1">₹{item.total_price?.toFixed(2)}</div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveFromCart(item.id)}
                                                        className="btn btn-xs btn-error btn-circle ml-2 shrink-0"
                                                        title="Remove item"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-2 justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                                            className="btn btn-xs btn-circle btn-primary"
                                                            title="Decrease quantity"
                                                        >
                                                            −
                                                        </button>
                                                        <span className="text-sm font-bold min-w-[2rem] text-center">{item.quantity}</span>
                                                        <button
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                                            className="btn btn-xs btn-circle btn-primary"
                                                            title="Increase quantity"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        ₹{(item.unit_price || 0).toFixed(2)} each
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Cart Total */}
                            {cart?.items && cart.items.length > 0 && (
                                <div className="border-t pt-2 mb-4">
                                    <div className="flex justify-between mb-1">
                                        <span>Subtotal:</span>
                                        <span className="font-bold">₹{cart.subtotal?.toFixed(2) || '0.00'}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total:</span>
                                        <span className="text-primary">₹{cart.grand_total?.toFixed(2) || '0.00'}</span>
                                    </div>
                                </div>
                            )}

                            {/* Order Form */}
                            <form onSubmit={handlePlaceOrder} className="space-y-2 overflow-y-auto" style={{ maxHeight: '400px' }}>
                                <div className="form-control">
                                    <label className="label py-1">
                                        <span className="label-text text-xs font-bold">Order Type</span>
                                    </label>
                                    <select
                                        name="order_type"
                                        value={formData.order_type}
                                        onChange={handleChange}
                                        className="select select-bordered select-sm"
                                    >
                                        <option value="normal">Normal</option>
                                        <option value="bulk">Bulk</option>
                                        <option value="vip">VIP</option>
                                    </select>
                                </div>

                                <div className="form-control">
                                    <label className="label py-1">
                                        <span className="label-text text-xs font-bold">Customer Name *</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="contact_name"
                                        value={formData.contact_name}
                                        onChange={handleChange}
                                        className="input input-bordered input-sm"
                                        required
                                    />
                                </div>

                                <div className="form-control relative">
                                    <label className="label py-1">
                                        <span className="label-text text-xs font-bold">Phone *</span>
                                    </label>
                                    <div className="join w-full">
                                        <input
                                            type="tel"
                                            name="contact_phone"
                                            value={formData.contact_phone}
                                            onChange={handleChange}
                                            onFocus={() => formData.contact_phone.length >= 3 && phoneSuggestions.length > 0 && setShowSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                            className="input input-bordered input-sm join-item flex-1"
                                            placeholder="10 digits"
                                            maxLength="10"
                                            required
                                        />
                                        {showFetchButton && (
                                            <button
                                                type="button"
                                                onClick={fetchCustomerDetails}
                                                className="btn btn-sm btn-primary join-item"
                                                title="Load details"
                                            >
                                                📞
                                            </button>
                                        )}
                                    </div>
                                    {showSuggestions && phoneSuggestions.length > 0 && (
                                        <div className="absolute z-50 w-full bg-white shadow-lg rounded-lg mt-1 max-h-40 overflow-y-auto border">
                                            <ul className="menu menu-sm p-1">
                                                {phoneSuggestions.map((suggestion, index) => (
                                                    <li key={index}>
                                                        <a
                                                            onClick={() => {
                                                                setFormData({ ...formData, contact_phone: suggestion.phone });
                                                                setShowSuggestions(false);
                                                                setShowFetchButton(true);
                                                            }}
                                                        >
                                                            <span className="font-bold">{suggestion.phone}</span>
                                                            <span className="text-xs">{suggestion.name}</span>
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                {formData.order_type === 'normal' && (
                                    <div className="form-control">
                                        <label className="label py-1">
                                            <span className="label-text text-xs">Address</span>
                                        </label>
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            className="textarea textarea-bordered textarea-sm h-16"
                                        />
                                    </div>
                                )}

                                {formData.order_type === 'bulk' && (
                                    <>
                                        <div className="form-control">
                                            <label className="label py-1">
                                                <span className="label-text text-xs">Class *</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="class"
                                                value={formData.class}
                                                onChange={handleChange}
                                                className="input input-bordered input-sm"
                                                required={formData.order_type === 'bulk'}
                                            />
                                        </div>
                                        <div className="form-control">
                                            <label className="label py-1">
                                                <span className="label-text text-xs">Section *</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="section"
                                                value={formData.section}
                                                onChange={handleChange}
                                                className="input input-bordered input-sm"
                                                required={formData.order_type === 'bulk'}
                                            />
                                        </div>
                                        <div className="form-control">
                                            <label className="label py-1">
                                                <span className="label-text text-xs">Total Strength *</span>
                                            </label>
                                            <input
                                                type="number"
                                                name="total_strength"
                                                value={formData.total_strength}
                                                onChange={handleChange}
                                                className="input input-bordered input-sm"
                                                required={formData.order_type === 'bulk'}
                                                min="1"
                                            />
                                        </div>
                                    </>
                                )}

                                <div className="form-control">
                                    <label className="label py-1">
                                        <span className="label-text text-xs font-bold">Service Mode *</span>
                                    </label>
                                    <select
                                        name="service_mode"
                                        value={formData.service_mode}
                                        onChange={handleChange}
                                        className="select select-bordered select-sm"
                                    >
                                        <option value="takeaway">Takeaway</option>
                                        <option value="delivery">Delivery</option>
                                        <option value="dine-in">Dine In</option>
                                    </select>
                                </div>

                                <div className="form-control">
                                    <label className="label py-1">
                                        <span className="label-text text-xs font-bold">Payment *</span>
                                    </label>
                                    <select
                                        name="payment_method"
                                        value={formData.payment_method}
                                        onChange={handleChange}
                                        className="select select-bordered select-sm"
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="upi">UPI</option>
                                        <option value="wallet">Wallet</option>
                                        {formData.order_type === 'bulk' && <option value="credit">Credit</option>}
                                    </select>
                                </div>

                                <div className="form-control">
                                    <label className="label py-1">
                                        <span className="label-text text-xs">Notes</span>
                                    </label>
                                    <textarea
                                        name="special_requests"
                                        value={formData.special_requests}
                                        onChange={handleChange}
                                        className="textarea textarea-bordered textarea-sm h-16"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={orderSubmitting || !cart?.items || cart.items.length === 0}
                                    className="btn btn-primary btn-block btn-sm mt-2"
                                >
                                    {orderSubmitting ? (
                                        <span className="loading loading-spinner"></span>
                                    ) : (
                                        'Place Order'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

