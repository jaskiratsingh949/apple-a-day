<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Http\Request;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// Sanctum CSRF cookie route is already provided by Laravel Sanctum
// No need to add it here - it's auto-registered

// Home page - renders the Apple A Day homepage
Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

// Dashboard - protected route
Route::get('/dashboard', function () {
    $user = auth()->user();
    
    // Redirect admin users to admin dashboard
    if ($user->hasRole('admin')) {
        return redirect('/admin');
    }
    
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

// Customer routes
Route::middleware(['auth'])->group(function () {
    // Profile management
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    // Products listing
    Route::get('/products', function () {
        $categoryId = request()->get('category');
        return Inertia::render('Products', ['categoryId' => $categoryId]);
    })->withoutMiddleware(['auth'])->name('products.index');
    
    // Product detail
    Route::get('/product/{id}', function ($id) {
        return Inertia::render('ProductDetails', ['productId' => $id]);
    })->withoutMiddleware(['auth'])->name('products.show');
    
    // Cart
    Route::get('/cart', function () {
        return Inertia::render('Cart');
    })->name('cart');
    
    // Checkout
    Route::get('/checkout', function () {
        return Inertia::render('Checkout');
    })->name('checkout');
    
    // Orders
    Route::get('/orders', function () {
        return Inertia::render('Orders');
    })->name('orders');
    
    Route::get('/orders/{id}', function ($id) {
        return Inertia::render('OrderDetails', ['orderId' => $id]);
    })->name('orders.show');
    
    // Favorites
    Route::get('/favorites', function () {
        return Inertia::render('Favorites');
    })->name('favorites');
});

// Admin routes
Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    // Dashboard pages
    Route::get('/', function () {
        return Inertia::render('Admin/Dashboard');
    })->name('admin.dashboard');
    
    Route::get('/dashboard', function () {
        return Inertia::render('Admin/Dashboard');
    })->name('admin.dashboard.index');
    
    // Dashboard data endpoint (web-based, uses session auth)
    Route::get('/dashboard-data', [DashboardController::class, 'data'])->name('admin.dashboard.data');
    
    // Products
    Route::get('/products', function () {
        return Inertia::render('Admin/Products/Index');
    })->name('admin.products.index');
    
    Route::get('/products/create', function () {
        return Inertia::render('Admin/Products/Form');
    })->name('admin.products.create');
    
    Route::get('/products/{id}/edit', function ($id) {
        return Inertia::render('Admin/Products/Form', ['productId' => $id]);
    })->name('admin.products.edit');
    
    // Categories
    Route::get('/categories', function () {
        return Inertia::render('Admin/Categories/Index');
    })->name('admin.categories.index');
    
    Route::get('/categories/create', function () {
        return Inertia::render('Admin/Categories/Form');
    })->name('admin.categories.create');
    
    Route::get('/categories/{id}/edit', function ($id) {
        return Inertia::render('Admin/Categories/Form', ['categoryId' => $id]);
    })->name('admin.categories.edit');
    
    // Orders
    Route::get('/orders', function () {
        return Inertia::render('Admin/Orders/Index');
    })->name('admin.orders.index');
    
    // Users
    Route::get('/users', function () {
        return Inertia::render('Admin/Users/Index');
    })->name('admin.users.index');
    
    Route::get('/users/create', function () {
        return Inertia::render('Admin/Users/Form');
    })->name('admin.users.create');
    
    Route::get('/users/{id}/edit', function ($id) {
        return Inertia::render('Admin/Users/Form', ['userId' => $id]);
    })->name('admin.users.edit');
    
    // Billing Counter
    Route::get('/billing-counter', function () {
        return Inertia::render('Admin/BillingCounter');
    })->name('admin.billing-counter');
});

// Auth routes (login, register, etc.)
require __DIR__.'/auth.php';
