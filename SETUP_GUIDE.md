# 🍎 Apple A Day - Complete Setup Guide

## 📋 Prerequisites

- PHP >= 8.1
- Composer
- Node.js >= 16.x
- MySQL/MariaDB
- XAMPP (as you're using)

## 🚀 Installation Steps

### 1. Database Configuration

Create a database in phpMyAdmin:
```sql
CREATE DATABASE apple_a_day CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Environment Setup

The `.env` file should already exist, but ensure these settings:

```env
APP_NAME="Apple A Day"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=apple_a_day
DB_USERNAME=root
DB_PASSWORD=

# If using XAMPP default, password is usually empty
```

### 3. Install Dependencies

```bash
# Navigate to project directory
cd E:\xamppnew\htdocs\apple_a_day

# Install PHP dependencies
composer install

# Install JavaScript dependencies
npm install
```

### 4. Generate Application Key

```bash
php artisan key:generate
```

### 5. Run Database Migrations & Seeders

```bash
# Fresh migration with seeding (WARNING: This will drop all tables!)
php artisan migrate:fresh --seed

# This creates:
# - All database tables
# - Roles: admin, customer
# - Admin user: admin@appleaday.com / admin123
# - 3 test customers
# - 4 categories
# - 10 sample products with variants
```

### 6. Create Storage Symlink

```bash
php artisan storage:link
```

This creates a symbolic link from `public/storage` to `storage/app/public` for media uploads.

### 7. Build Frontend Assets

For development (with hot reload):
```bash
npm run dev
```

For production:
```bash
npm run build
```

### 8. Start Laravel Development Server

Open a **new terminal** and run:
```bash
php artisan serve
```

The application will be available at: **http://localhost:8000**

## 🔐 Default Credentials

### Admin Account
- **Email:** admin@appleaday.com
- **Password:** admin123
- **Access:** Full admin panel at `/admin`

### Test Customer Accounts
- **Email:** john@example.com / **Password:** password
- **Email:** jane@example.com / **Password:** password
- **Email:** bob@example.com / **Password:** password

## 📁 Project Structure Overview

```
apple_a_day/
├── app/
│   ├── Http/Controllers/Api/           # API Controllers
│   │   ├── ProductController           # ✅ Browse products
│   │   ├── CartController              # ✅ Cart management
│   │   ├── OrderController             # ✅ Place orders
│   │   ├── FavoriteController          # ✅ Favorites
│   │   ├── PaymentController           # ✅ Mock payment
│   │   └── Admin/                      # Admin controllers
│   └── Models/                         # Eloquent models
│
├── database/
│   ├── migrations/                     # ✅ 10+ tables
│   └── seeders/                        # ✅ Sample data
│
├── resources/
│   ├── js/Pages/                       # React pages
│   │   ├── Home.jsx                    # ✅ Homepage
│   │   ├── ProductDetails.jsx          # ✅ Product detail
│   │   ├── Cart.jsx                    # ✅ Shopping cart
│   │   ├── Checkout.jsx                # ✅ Checkout flow
│   │   ├── Orders.jsx                  # ✅ Order history
│   │   ├── Favorites.jsx               # ✅ Favorites
│   │   └── Admin/Dashboard.jsx         # ✅ Admin dashboard
│   └── css/app.css                     # Tailwind styles
│
├── routes/
│   ├── api.php                         # ✅ REST API routes
│   └── web.php                         # Inertia routes
│
└── tests/Feature/                      # ✅ Unit tests
    ├── CartTest.php
    ├── CheckoutTest.php
    └── OrderStatusTest.php
```

## 🧪 Running Tests

```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/CartTest.php

# Run with coverage
php artisan test --coverage
```

## 🎨 Design Theme

- **Primary Color:** #1f8a70 (Teal Green)
- **Secondary Color:** #f6ad55 (Warm Orange)
- **UI Library:** Tailwind CSS + DaisyUI
- **Style:** Zomato-inspired, modern, clean

## 🔌 API Endpoints

### Public Endpoints

```
GET  /api/categories              List all categories
GET  /api/categories/{id}         Category details
GET  /api/products                List products (filterable)
GET  /api/products/{id}           Product details
```

### Customer Endpoints (Authenticated)

```
GET    /api/cart                  View cart
POST   /api/cart                  Add to cart
PATCH  /api/cart/{id}             Update quantity
DELETE /api/cart/{id}             Remove from cart

GET    /api/orders                Order history
POST   /api/orders                Place order
GET    /api/orders/{id}           Order details

GET    /api/favorites             View favorites
POST   /api/favorites/{id}/toggle Toggle favorite

POST   /api/payments/mock         Process mock payment
```

### Admin Endpoints (Admin Only)

```
GET    /api/admin/dashboard       Analytics & stats

GET    /api/admin/products        List products
POST   /api/admin/products        Create product
PUT    /api/admin/products/{id}   Update product
DELETE /api/admin/products/{id}   Delete product
POST   /api/admin/products/{id}/toggle-active  Toggle status

GET    /api/admin/categories      List categories
POST   /api/admin/categories      Create category
PUT    /api/admin/categories/{id} Update category
DELETE /api/admin/categories/{id} Delete category

GET    /api/admin/orders          All orders
PATCH  /api/admin/orders/{id}/status  Update status
GET    /api/admin/orders/export   Export CSV

GET    /api/admin/users           List users
POST   /api/admin/users/{id}/toggle-active  Block/unblock
```

## 📱 Features Implemented

### ✅ Customer Features
- [x] Browse products by category
- [x] Search products
- [x] Product details with variants (sizes)
- [x] Add to cart with quantity selection
- [x] Update/remove cart items
- [x] Favorite products (❤️)
- [x] Checkout with address form
- [x] Multiple payment methods
- [x] Order placement with mock payment
- [x] Order history with status tracking
- [x] Real-time order status updates
- [x] Notifications system

### ✅ Admin Features
- [x] Admin dashboard with analytics
- [x] Sales charts (last 7 days)
- [x] Top selling products
- [x] Product CRUD with image uploads
- [x] Product variants management (sizes, special pricing)
- [x] Category CRUD with images
- [x] Order management (view all, filter, search)
- [x] Update order status (received → preparing → delivered)
- [x] Export orders to CSV
- [x] User management (view, block/unblock)
- [x] Real-time statistics

### ✅ Technical Features
- [x] Laravel 10 + React + Inertia.js
- [x] Laravel Sanctum authentication
- [x] Spatie Laravel Permission (role-based)
- [x] Spatie Media Library (image uploads)
- [x] REST API architecture
- [x] Mock payment gateway
- [x] Notification system
- [x] Responsive design (mobile-friendly)
- [x] Unit tests

## 🛠️ Troubleshooting

### Issue: "Class 'Spatie\Permission\PermissionServiceProvider' not found"
**Solution:**
```bash
composer dump-autoload
php artisan config:clear
php artisan cache:clear
```

### Issue: "npm run dev" not working
**Solution:**
```bash
npm install
npm run build
```

### Issue: Images not displaying
**Solution:**
```bash
php artisan storage:link
# Ensure storage/app/public exists
# Check file permissions
```

### Issue: Database connection error
**Solution:**
- Verify XAMPP MySQL is running
- Check `.env` database credentials
- Ensure database exists in phpMyAdmin

### Issue: "419 Page Expired" on forms
**Solution:**
```bash
php artisan config:clear
php artisan cache:clear
```

## 📦 Adding More Products

You can add products via:
1. **Admin Panel** (recommended): http://localhost:8000/admin/products
2. **Seeder:** Edit `database/seeders/SampleDataSeeder.php` and run `php artisan db:seed`

## 🔄 Development Workflow

1. **Backend changes:** Edit controllers/models, refresh browser
2. **Frontend changes:** `npm run dev` watches for changes automatically
3. **Database changes:** Create migration → `php artisan migrate`
4. **New features:** Follow MVC pattern + API endpoints

## 📊 Database Schema

**10 Main Tables:**
1. `users` - Customers & admins with roles
2. `categories` - Food categories
3. `products` - Food items
4. `product_variants` - Size variations with special pricing
5. `carts` & `cart_items` - Shopping cart
6. `orders` & `order_items` - Order management
7. `favorites` - User favorites (pivot)
8. `payments` - Transaction records
9. `app_notifications` - User notifications
10. `roles` & `permissions` - Spatie permission tables

## 🚀 Deployment (Production)

When deploying to production:

1. Set `.env` variables:
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com
```

2. Optimize:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
npm run build
```

3. Set file permissions:
```bash
chmod -R 755 storage bootstrap/cache
```

4. Enable HTTPS and configure web server (Apache/Nginx)

## 📞 Support

For issues or questions:
- Check `PROJECT_STRUCTURE.md` for architecture overview
- Review API documentation in `routes/api.php`
- Run tests: `php artisan test`

## 🎉 You're All Set!

Visit **http://localhost:8000** and start using the application!

- Register as a customer or login as admin
- Browse products, add to cart, place orders
- Admin panel at `/admin` for management

**Happy Coding! 🍎**

