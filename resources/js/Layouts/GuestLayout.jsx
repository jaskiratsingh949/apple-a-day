import { Link, usePage } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    return (
        <div className="min-h-screen bg-base-200" data-theme="appleaday">
            <nav className="navbar bg-base-100 shadow-lg sticky top-0 z-50">
                <div className="container mx-auto">
                    <div className="flex-1">
                        <Link href="/" className="btn btn-ghost normal-case text-lg font-bold">
                            🍎 Apple A Day
                        </Link>
                    </div>
                    <div className="flex-none gap-2">
                        <ul className="menu menu-horizontal px-1 text-base font-medium">
                            <li><Link href="/" className="hover:text-primary">Home</Link></li>
                            <li><Link href="/products" className="hover:text-primary">Menu</Link></li>
                            {user && (
                                <>
                                    <li><Link href="/favorites" className="hover:text-primary">Favorites</Link></li>
                                    <li><Link href="/orders" className="hover:text-primary">My Orders</Link></li>
                                    <li><Link href="/cart" className="btn btn-ghost btn-circle btn-sm">
                                        🛒
                                    </Link></li>
                                </>
                            )}
                        </ul>
                        
                        {user ? (
                            <div className="dropdown dropdown-end">
                                <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
                                    <div className="w-10 rounded-full bg-primary text-white flex items-center justify-center">
                                        {(user.first_name || user.name || 'U').charAt(0).toUpperCase()}
                                    </div>
                                </label>
                                <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
                                    <li className="menu-title">
                                        <span>{user.first_name ? `${user.first_name} ${user.last_name}` : user.name}</span>
                                    </li>
                                    <li><Link href="/dashboard">Dashboard</Link></li>
                                    <li><Link href="/profile">Profile</Link></li>
                                    {(user.role === 'admin' || user.roles?.some(r => r.name === 'admin')) && (
                                        <li><Link href="/admin">Admin Panel</Link></li>
                                    )}
                                    <li>
                                        <Link href="/logout" method="post" as="button">
                                            Logout
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <Link href="/login" className="btn btn-ghost btn-sm">Login</Link>
                                <Link href="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <main>{children}</main>

            <footer className="footer footer-center p-10 bg-base-300 text-base-content mt-16">
                <div>
                    <p className="font-bold text-lg">
                        🍎 Apple A Day <br />
                        Fresh & Healthy Food Delivery
                    </p>
                    <p>Copyright © 2025 - All rights reserved</p>
                </div>
            </footer>
        </div>
    );
}
