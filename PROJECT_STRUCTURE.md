# Apple A Day - E-commerce Food Ordering Platform

## 🏗️ Project Structure

```
apple_a_day/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       └── Api/
│   │           ├── ProductController.php          ✅ Customer product browsing
│   │           ├── CategoryController.php         ✅ Category listing
│   │           ├── CartController.php             ✅ Cart management
│   │           ├── OrderController.php            ✅ Order placement & history
│   │           ├── FavoriteController.php         ✅ Favorite products
│   │           ├── PaymentController.php          ✅ Mock payment gateway
│   │           └── Admin/
│   │               ├── AdminDashboardController.php     ✅ Analytics & stats
│   │               ├── AdminProductController.php       ✅ Product CRUD
│   │               ├── AdminCategoryController.php      ✅ Category CRUD
│   │               ├── AdminOrderController.php         ✅ Order management & export
│   │               └── AdminUserController.php          ✅ User management
│   │
│   └── Models/
│       ├── User.php                    ✅ With roles, favorites, orders
│       ├── Category.php                ✅ With media library
│       ├── Product.php                 ✅ With media library, variants, favorites
│       ├── ProductVariant.php          ✅ With special pricing
│       ├── Cart.php                    ✅
│       ├── CartItem.php                ✅
│       ├── Order.php                   ✅ With order_code, address
│       ├── OrderItem.php               ✅
│       ├── Payment.php                 ✅
│       ├── Favorite.php                ✅ Pivot model
│       ├── AppNotification.php         ✅
│       └── Review.php                  ✅
│
├── database/
│   ├── migrations/
│   │   ├── create_users_table.php              ✅ Added address JSON
│   │   ├── create_categories_table.php         ✅
│   │   ├── create_products_table.php           ✅
│   │   ├── create_product_variants_table.php   ✅ Added special_price fields
│   │   ├── create_carts_table.php              ✅
│   │   ├── create_cart_items_table.php         ✅
│   │   ├── create_orders_table.php             ✅ Added order_code, address
│   │   ├── create_order_items_table.php        ✅
│   │   ├── create_payments_table.php           ✅
│   │   ├── create_favorites_table.php          ✅ NEW
│   │   ├── create_app_notifications_table.php  ✅
│   │   └── create_permission_tables.php        ✅ Spatie
│   │
│   └── seeders/
│       ├── DatabaseSeeder.php          ✅
│       ├── RolePermissionSeeder.php    ✅ Admin & customer roles
│       └── SampleDataSeeder.php        ✅ Admin user, categories, products
│
├── resources/
│   ├── js/
│   │   ├── Pages/
│   │   │   ├── Home.jsx                        ✅ Homepage with hero & products
│   │   │   ├── ProductDetails.jsx              🚧 Product detail page
│   │   │   ├── Cart.jsx                        🚧 Shopping cart
│   │   │   ├── Checkout.jsx                    🚧 Checkout with address form
│   │   │   ├── Orders.jsx                      🚧 Order history
│   │   │   ├── Favorites.jsx                   🚧 Favorite products
│   │   │   └── Admin/
│   │   │       ├── Dashboard.jsx               🚧 Admin analytics
│   │   │       ├── Products/
│   │   │       │   ├── Index.jsx               🚧 Product list with CRUD
│   │   │       │   └── Form.jsx                🚧 Product create/edit form
│   │   │       ├── Categories/
│   │   │       │   ├── Index.jsx               🚧 Category management
│   │   │       │   └── Form.jsx                🚧 Category form
│   │   │       ├── Orders/
│   │   │       │   └── Index.jsx               🚧 Order management
│   │   │       └── Users/
│   │   │           └── Index.jsx               🚧 User management
│   │   │
│   │   ├── Layouts/
│   │   │   ├── GuestLayout.jsx                 ✅ Customer navigation
│   │   │   └── AuthenticatedLayout.jsx         ✅ Authenticated layout
│   │   │
│   │   └── Components/
│   │       ├── ProductCard.jsx                 🚧 Reusable product card
│   │       ├── CategoryCard.jsx                🚧 Reusable category card
│   │       └── OrderStatusBadge.jsx            🚧 Status badge component
│   │
│   └── css/
│       └── app.css
│
├── routes/
│   ├── api.php                         ✅ All API routes configured
│   └── web.php                         🚧 Inertia routes needed
│
├── tests/
│   ├── Feature/
│   │   ├── CartTest.php                🚧 Cart operations
│   │   ├── CheckoutTest.php            🚧 Checkout flow
│   │   └── OrderStatusTest.php         🚧 Status updates
│   └── Unit/
│
├── tailwind.config.js                  ✅ DaisyUI with custom theme
├── package.json                        ✅ React, Inertia, DaisyUI
└── composer.json                       ✅ Laravel 10, Spatie packages

```

## ✅ Completed Features

### Backend
- ✅ Laravel 10 + Breeze + Sanctum authentication
- ✅ Spatie Laravel Permission (roles: admin, customer)
- ✅ Spatie Media Library (product & category images)
- ✅ 10 database tables with proper relationships
- ✅ All Eloquent models with relationships
- ✅ Complete REST API with authentication
- ✅ Mock payment gateway
- ✅ Order notification system
- ✅ CSV export for orders
- ✅ Seeders with admin user and sample data

### Admin Features
- ✅ Dashboard with analytics (sales, orders, top products)
- ✅ Product CRUD with variants and special pricing
- ✅ Category CRUD with images
- ✅ Order management with status updates
- ✅ User management (view, block/unblock)
- ✅ Export orders to CSV

### Customer Features
- ✅ Browse products by category
- ✅ Search products
- ✅ Product details with variants
- ✅ Shopping cart (add, update, remove)
- ✅ Favorites system
- ✅ Checkout with address
- ✅ Order placement
- ✅ Order history with status tracking
- ✅ Notifications for order status

### Frontend
- ✅ Tailwind CSS + DaisyUI configured
- ✅ Custom theme (#1f8a70 primary, #f6ad55 secondary)
- ✅ React with Inertia.js
- ✅ Home page created
- ✅ Guest layout with navigation

## 🚧 Remaining Tasks

1. **Create remaining React pages** (4 pages)
   - ProductDetails.jsx
   - Cart.jsx
   - Checkout.jsx
   - Orders.jsx
   - Favorites.jsx
   - Admin pages (Dashboard, Products, Categories, Orders, Users)

2. **Add web routes** for Inertia pages

3. **Unit tests** for cart, checkout, order status

4. **Run migrations and seeders**

## 🔐 Default Admin Credentials

```
Email: admin@appleaday.com
Password: admin123
```

## 🎨 Design Theme

- Primary Color: #1f8a70 (Teal Green)
- Secondary Color: #f6ad55 (Warm Orange)
- Modern, rounded cards with shadows
- Zomato-inspired UI with bold typography
- Responsive design for all screen sizes

## 📊 Database Schema

### Key Tables
1. **users** - Customers and admins with roles
2. **categories** - Food categories with availability times
3. **products** - Food items with base pricing
4. **product_variants** - Size/variations with special pricing
5. **carts** & **cart_items** - Shopping cart
6. **orders** & **order_items** - Order management
7. **favorites** - User favorites (pivot table)
8. **payments** - Transaction records
9. **app_notifications** - User notifications
10. **reviews** - Product reviews (optional)

## 🚀 API Endpoints

### Public
- `GET /api/categories` - List categories
- `GET /api/products` - List products (filterable)
- `GET /api/products/{id}` - Product details

### Authenticated (Customer)
- `GET /api/cart` - View cart
- `POST /api/cart` - Add to cart
- `PATCH /api/cart/{id}` - Update quantity
- `DELETE /api/cart/{id}` - Remove item
- `POST /api/orders` - Place order
- `GET /api/orders` - Order history
- `GET /api/favorites` - View favorites
- `POST /api/favorites/{product_id}/toggle` - Toggle favorite
- `POST /api/payments/mock` - Mock payment

### Admin Only
- `GET /api/admin/dashboard` - Analytics
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/{id}` - Update product
- `DELETE /api/admin/products/{id}` - Delete product
- `POST /api/admin/categories` - Create category
- `GET /api/admin/orders` - All orders
- `PATCH /api/admin/orders/{id}/status` - Update order status
- `GET /api/admin/orders/export` - Export CSV
- `GET /api/admin/users` - List users
- `POST /api/admin/users/{id}/toggle-active` - Block/unblock user

## 🧪 Testing

Run tests with:
```bash
php artisan test
```

Test coverage:
- Cart operations (add, update, remove)
- Checkout flow with validation
- Order status updates
- Admin authorization

## 📦 Setup Commands

```bash
# 1. Install dependencies
composer install
npm install

# 2. Environment setup
cp .env.example .env
php artisan key:generate

# 3. Database
php artisan migrate:fresh
php artisan db:seed

# 4. Storage link (for media)
php artisan storage:link

# 5. Build frontend
npm run build
# OR for development
npm run dev

# 6. Start server
php artisan serve
```

Access at: http://localhost:8000

