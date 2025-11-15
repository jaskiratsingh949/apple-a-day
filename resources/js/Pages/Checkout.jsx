import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Checkout() {
    const { auth } = usePage().props;
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        order_type: 'normal',
        contact_name: auth.user?.name || '',
        contact_phone: auth.user?.phone || '',
        service_mode: 'delivery',
        payment_method: 'card',
        address: '',
        special_requests: '',
        // Bulk order specific fields
        class: '',
        section: '',
        supported_staff: '',
        total_strength: '',
    });
    
    const [phoneSuggestions, setPhoneSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showFetchButton, setShowFetchButton] = useState(false);

    useEffect(() => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }

        axios.get('/api/cart')
            .then(res => {
                if (!res.data.items || res.data.items.length === 0) {
                    router.visit('/cart');
                } else {
                    setCart(res.data);
                }
            })
            .catch(error => console.error('Error:', error))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
        // Phone number autocomplete
        if (name === 'contact_phone') {
            if (value.length >= 3) {
                fetchPhoneSuggestions(value);
            } else {
                setShowSuggestions(false);
                setShowFetchButton(false);
            }
            
            // Show fetch button if phone number is 10 digits
            if (value.length === 10) {
                setShowFetchButton(true);
            } else if (value.length < 10) {
                setShowFetchButton(false);
            }
        }
    };
    
    const fetchPhoneSuggestions = async (phone) => {
        try {
            console.log('Fetching suggestions for:', phone);
            const response = await axios.get(`/api/phone-suggestions?phone=${phone}`);
            console.log('Suggestions response:', response.data);
            
            if (response.data.suggestions && response.data.suggestions.length > 0) {
                setPhoneSuggestions(response.data.suggestions);
                setShowSuggestions(true);
                console.log('Found suggestions:', response.data.suggestions.length);
            } else {
                setShowSuggestions(false);
                console.log('No suggestions found');
            }
        } catch (error) {
            console.error('Error fetching suggestions:', error);
            console.error('Error details:', error.response?.data);
        }
    };
    
    const selectPhone = (phone) => {
        setFormData({ ...formData, contact_phone: phone });
        setShowSuggestions(false);
        setShowFetchButton(true);
    };
    
    const fetchPreviousDetails = async () => {
        try {
            console.log('Fetching details for:', formData.contact_phone);
            const response = await axios.get(`/api/customer-details?phone=${formData.contact_phone}`);
            console.log('Details response:', response.data);
            
            if (response.data.success) {
                const details = response.data.data;
                setFormData({
                    ...formData,
                    contact_name: details.contact_name || formData.contact_name,
                    address: details.address || formData.address,
                });
                alert('✅ Previous details loaded successfully!');
            }
        } catch (error) {
            console.error('Error fetching details:', error);
            console.error('Error details:', error.response?.data);
            if (error.response?.status === 404) {
                alert('❌ No previous orders found for this number');
            } else {
                alert('❌ Failed to fetch details. Please try again.');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            // Prepare order data based on order type
            const orderData = {
                cart_id: cart.id,
                order_type: formData.order_type,
                contact_name: formData.contact_name,
                contact_phone: formData.contact_phone,
                service_mode: formData.service_mode,
                payment_method: formData.payment_method,
                special_requests: formData.special_requests,
            };

            // Add type-specific fields
            if (formData.order_type === 'normal') {
                orderData.address = formData.address; // Simple string now
            } else if (formData.order_type === 'bulk') {
                orderData.addition_info = {
                    class: formData.class,
                    section: formData.section,
                    supported_staff: formData.supported_staff,
                    total_strength: formData.total_strength,
                };
            }

            // Create order
            const orderRes = await axios.post('/api/orders', orderData);

            const order = orderRes.data.order;

            // Process payment
            const paymentRes = await axios.post('/api/payments/mock', {
                order_id: order.id,
                amount: order.grand_total,
            });

            if (paymentRes.data.success) {
                alert('Order placed successfully!');
                router.visit(`/orders/${order.id}`);
            } else {
                alert('Payment failed. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to place order');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <GuestLayout>
                <Head title="Checkout" />
                <div className="flex items-center justify-center min-h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </GuestLayout>
        );
    }

    return (
        <GuestLayout>
            <Head title="Checkout" />

            <div className="container mx-auto px-4 py-12">
                <h1 className="text-4xl font-bold mb-8">
                    {formData.order_type === 'bulk' ? 'Bulk Order' : formData.order_type === 'vip' ? 'VIP Checkout' : 'Checkout'}
                </h1>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Checkout Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Order Type Selection */}
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title">Order Type</h2>
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text">Select Order Type *</span>
                                        </label>
                                        <select
                                            name="order_type"
                                            value={formData.order_type}
                                            onChange={handleChange}
                                            className="select select-bordered select-primary"
                                        >
                                            <option value="normal">Normal Order</option>
                                            <option value="bulk">Bulk Order</option>
                                            <option value="vip">VIP Order</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title">Contact Information</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text">Full Name *</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="contact_name"
                                                value={formData.contact_name}
                                                onChange={handleChange}
                                                className="input input-bordered"
                                                required
                                            />
                                        </div>
                                        <div className="form-control relative md:col-span-2">
                                            <label className="label">
                                                <span className="label-text">Phone Number *</span>
                                                {formData.contact_phone.length >= 3 && (
                                                    <span className="label-text-alt text-info">
                                                        {phoneSuggestions.length > 0 ? `${phoneSuggestions.length} suggestions` : 'Searching...'}
                                                    </span>
                                                )}
                                            </label>
                                            <div className="join w-full">
                                                <input
                                                    type="tel"
                                                    name="contact_phone"
                                                    value={formData.contact_phone}
                                                    onChange={handleChange}
                                                    onFocus={() => formData.contact_phone.length >= 3 && phoneSuggestions.length > 0 && setShowSuggestions(true)}
                                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                                    className="input input-bordered join-item flex-1"
                                                    placeholder="Enter 10 digit phone number"
                                                    maxLength="10"
                                                    required
                                                />
                                                {showFetchButton && formData.contact_phone.length === 10 && (
                                                    <button
                                                        type="button"
                                                        onClick={fetchPreviousDetails}
                                                        className="btn btn-primary join-item"
                                                        title="Load previous details"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                                                        </svg>
                                                        <span className="hidden md:inline">Fetch Details</span>
                                                    </button>
                                                )}
                                            </div>
                                            
                                            {/* Phone Suggestions Dropdown */}
                                            {showSuggestions && phoneSuggestions.length > 0 && (
                                                <div className="absolute z-50 w-full bg-base-100 shadow-2xl rounded-lg mt-1 max-h-60 overflow-y-auto border border-primary" style={{ top: '100%' }}>
                                                    <div className="p-2 bg-primary/10 border-b border-primary/20">
                                                        <p className="text-xs font-semibold text-primary">📞 Existing Customers - Click to select</p>
                                                    </div>
                                                    <ul className="menu p-2">
                                                        {phoneSuggestions.map((suggestion, index) => (
                                                            <li key={index}>
                                                                <a 
                                                                    onClick={() => selectPhone(suggestion.phone)}
                                                                    className="hover:bg-primary hover:text-primary-content"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="avatar placeholder">
                                                                            <div className="bg-primary text-primary-content rounded-full w-10">
                                                                                <span className="text-sm">{suggestion.name?.charAt(0) || '?'}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div>
                                                                            <div className="font-bold">{suggestion.phone}</div>
                                                                            <div className="text-xs opacity-70">{suggestion.name}</div>
                                                                        </div>
                                                                    </div>
                                                                </a>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bulk Order Specific Fields */}
                            {formData.order_type === 'bulk' && (
                                <div className="card bg-base-100 shadow-xl">
                                    <div className="card-body">
                                        <h2 className="card-title">Bulk Order Details</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="form-control">
                                                <label className="label">
                                                    <span className="label-text">Select Class *</span>
                                                </label>
                                                <select
                                                    name="class"
                                                    value={formData.class}
                                                    onChange={handleChange}
                                                    className="select select-bordered"
                                                    required
                                                >
                                                    <option value="">Select Class</option>
                                                    <option value="Class1">Class 1</option>
                                                    <option value="Class2">Class 2</option>
                                                    <option value="Class3">Class 3</option>
                                                    <option value="Class4">Class 4</option>
                                                    <option value="Class5">Class 5</option>
                                                    <option value="Class6">Class 6</option>
                                                    <option value="Class7">Class 7</option>
                                                    <option value="Class8">Class 8</option>
                                                    <option value="Class9">Class 9</option>
                                                    <option value="Class10">Class 10</option>
                                                    <option value="Class11">Class 11</option>
                                                    <option value="Class12">Class 12</option>
                                                </select>
                                            </div>
                                            <div className="form-control">
                                                <label className="label">
                                                    <span className="label-text">Select Section *</span>
                                                </label>
                                                <select
                                                    name="section"
                                                    value={formData.section}
                                                    onChange={handleChange}
                                                    className="select select-bordered"
                                                    required
                                                >
                                                    <option value="">Select Section</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                    <option value="D">D</option>
                                                    <option value="E">E</option>
                                                </select>
                                            </div>
                                            <div className="form-control">
                                                <label className="label">
                                                    <span className="label-text">Supported Staff</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="supported_staff"
                                                    value={formData.supported_staff}
                                                    onChange={handleChange}
                                                    className="input input-bordered"
                                                    placeholder="Staff name"
                                                />
                                            </div>
                                            <div className="form-control">
                                                <label className="label">
                                                    <span className="label-text">Total Strength *</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    name="total_strength"
                                                    value={formData.total_strength}
                                                    onChange={handleChange}
                                                    className="input input-bordered"
                                                    placeholder="Number of students"
                                                    required
                                                    min="1"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Delivery Address - Only for Normal Orders */}
                            {formData.order_type === 'normal' && (
                                <div className="card bg-base-100 shadow-xl">
                                    <div className="card-body">
                                        <h2 className="card-title">Delivery Address</h2>
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text">Address (Optional)</span>
                                            </label>
                                            <textarea
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                className="textarea textarea-bordered h-24"
                                                placeholder="Enter complete delivery address..."
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Service Mode & Payment */}
                            <div className="card bg-base-100 shadow-xl">
                                <div className="card-body">
                                    <h2 className="card-title">Service & Payment</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text">Service Mode *</span>
                                            </label>
                                            <select
                                                name="service_mode"
                                                value={formData.service_mode}
                                                onChange={handleChange}
                                                className="select select-bordered"
                                            >
                                                {formData.order_type === 'bulk' ? (
                                                    <>
                                                        <option value="dine-in">Dine In</option>
                                                        <option value="takeaway">Takeaway</option>
                                                    </>
                                                ) : formData.order_type === 'vip' ? (
                                                    <>
                                                        <option value="delivery">Delivery</option>
                                                        <option value="dine-in">Dine In</option>
                                                    </>
                                                ) : (
                                                    <>
                                                        <option value="delivery">Delivery</option>
                                                        <option value="takeaway">Takeaway</option>
                                                        <option value="dine-in">Dine-in</option>
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text">Payment Method *</span>
                                            </label>
                                            <select
                                                name="payment_method"
                                                value={formData.payment_method}
                                                onChange={handleChange}
                                                className="select select-bordered"
                                            >
                                                {formData.order_type === 'bulk' ? (
                                                    <>
                                                        <option value="credit">Credit By Organization</option>
                                                        <option value="cash">Cash</option>
                                                        <option value="upi">UPI</option>
                                                    </>
                                                ) : formData.order_type === 'vip' ? (
                                                    <>
                                                        <option value="credit">Credit By Organization</option>
                                                        <option value="card">Credit/Debit Card</option>
                                                        <option value="upi">UPI</option>
                                                    </>
                                                ) : (
                                                    <>
                                                        <option value="card">Credit/Debit Card</option>
                                                        <option value="upi">UPI</option>
                                                        <option value="wallet">Wallet</option>
                                                        <option value="cash">Cash on Delivery</option>
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text">Special Remarks</span>
                                        </label>
                                        <textarea
                                            name="special_requests"
                                            value={formData.special_requests}
                                            onChange={handleChange}
                                            className="textarea textarea-bordered h-24"
                                            placeholder="Any special instructions..."
                                        ></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="card bg-base-100 shadow-xl sticky top-4">
                                <div className="card-body">
                                    <h2 className="card-title">Order Summary</h2>
                                    <div className="divider"></div>

                                    <div className="space-y-2 max-h-64 overflow-y-auto">
                                        {cart.items?.map((item) => (
                                            <div key={item.id} className="flex justify-between text-sm">
                                                <span>{item.quantity}x {item.product?.name}</span>
                                                <span className="font-bold">₹{item.total_price}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="divider"></div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span>Subtotal</span>
                                            <span className="font-bold">₹{cart.subtotal}</span>
                                        </div>
                                    </div>

                                    <div className="divider"></div>

                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">₹{cart.grand_total}</span>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="btn btn-primary btn-lg w-full mt-4"
                                    >
                                        {submitting ? (
                                            <span className="loading loading-spinner"></span>
                                        ) : (
                                            'Place Order'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}

