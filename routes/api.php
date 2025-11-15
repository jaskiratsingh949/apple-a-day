<?php

use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminCategoryController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// Authenticated user route - Support both session and token auth
Route::middleware('auth:sanctum,web')->get('/user', function (Request $request) {
    $user = $request->user()->load('roles');
    return response()->json($user);
});

// Customer routes (authenticated) - Support both session and token auth
Route::middleware('auth:sanctum,web')->group(function () {
    // Cart
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::patch('/cart/{id}', [CartController::class, 'update']);
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::post('/orders', [OrderController::class, 'store']);
    
    // Customer phone suggestions and details
    Route::get('/phone-suggestions', [OrderController::class, 'getPhoneSuggestions']);
    Route::get('/customer-details', [OrderController::class, 'getCustomerDetails']);

    // Favorites
    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites/{product_id}/toggle', [FavoriteController::class, 'toggle']);

    // Payment
    Route::post('/payments/mock', [PaymentController::class, 'mockPayment']);
    Route::get('/payments/{transaction_id}/verify', [PaymentController::class, 'verifyPayment']);

    // Notifications
    Route::get('/notifications', function (Request $request) {
        $notifications = $request->user()
            ->notifications()
            ->orderBy('created_at', 'desc')
            ->paginate(20);
        return response()->json($notifications);
    });

    Route::patch('/notifications/{id}/read', function (Request $request, $id) {
        $notification = $request->user()
            ->notifications()
            ->findOrFail($id);
        $notification->update(['read' => true]);
        return response()->json($notification);
    });

    Route::post('/notifications/read-all', function (Request $request) {
        $request->user()->notifications()->update(['read' => true]);
        return response()->json(['message' => 'All notifications marked as read']);
    });
});

// Admin routes - Support both session (web) and token (sanctum) authentication
Route::middleware(['auth:sanctum,web', 'role:admin'])->prefix('admin')->group(function () {
    // Dashboard
    Route::get('/dashboard', [AdminDashboardController::class, 'index']);

    // Products
    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::get('/products/{id}', [AdminProductController::class, 'show']);
    Route::put('/products/{id}', [AdminProductController::class, 'update']);
    Route::patch('/products/{id}', [AdminProductController::class, 'update']);
    Route::delete('/products/{id}', [AdminProductController::class, 'destroy']);
    Route::post('/products/{id}/toggle-active', [AdminProductController::class, 'toggleActive']);

    // Product Variants
    Route::post('/products/{product_id}/variants', [AdminProductController::class, 'storeVariant']);
    Route::put('/products/{product_id}/variants/{variant_id}', [AdminProductController::class, 'updateVariant']);
    Route::patch('/products/{product_id}/variants/{variant_id}', [AdminProductController::class, 'updateVariant']);
    Route::delete('/products/{product_id}/variants/{variant_id}', [AdminProductController::class, 'destroyVariant']);

    // Categories
    Route::get('/categories', [AdminCategoryController::class, 'index']);
    Route::post('/categories', [AdminCategoryController::class, 'store']);
    Route::get('/categories/{id}', [AdminCategoryController::class, 'show']);
    Route::put('/categories/{id}', [AdminCategoryController::class, 'update']);
    Route::patch('/categories/{id}', [AdminCategoryController::class, 'update']);
    Route::delete('/categories/{id}', [AdminCategoryController::class, 'destroy']);
    Route::post('/categories/{id}/toggle-active', [AdminCategoryController::class, 'toggleActive']);

    // Orders
    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::get('/orders/statistics', [AdminOrderController::class, 'statistics']);
    Route::get('/orders/export', [AdminOrderController::class, 'export']);
    Route::get('/orders/{id}', [AdminOrderController::class, 'show']);
    Route::patch('/orders/{id}/status', [AdminOrderController::class, 'updateStatus']);

    // Users
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::post('/users', [AdminUserController::class, 'store']);
    Route::get('/users/statistics', [AdminUserController::class, 'statistics']);
    Route::get('/users/{id}', [AdminUserController::class, 'show']);
    Route::put('/users/{id}', [AdminUserController::class, 'update']);
    Route::post('/users/{id}/toggle-active', [AdminUserController::class, 'toggleActive']);
});
