# 🚀 Quick Start - Apple A Day

## ⚡ Setup Commands (Copy & Paste)

```bash
# 1. Navigate to project
cd E:\xamppnew\htdocs\apple_a_day

# 2. Install PHP dependencies
composer install

# 3. Install JavaScript dependencies
npm install

# 4. Generate application key
php artisan key:generate

# 5. Configure .env (ensure database is created in phpMyAdmin first)
# DB_DATABASE=apple_a_day
# DB_USERNAME=root
# DB_PASSWORD=

# 6. Run migrations and seeders
php artisan migrate:fresh --seed

# 7. Create storage symlink
php artisan storage:link

# 8. Build frontend assets (choose one)
npm run dev      # For development with hot reload
# OR
npm run build    # For production

# 9. Start Laravel server (in a new terminal)
php artisan serve
```

## 🎯 Access the Application

- **Homepage:** http://localhost:8000
- **Admin Panel:** http://localhost:8000/admin
- **API Base:** http://localhost:8000/api

## 🔑 Login Credentials

### Admin
```
Email: admin@appleaday.com
Password: admin123
```

### Test Customers
```
john@example.com / password
jane@example.com / password
bob@example.com / password
```

## 📋 What's Included

### ✅ Backend (Laravel 10)
- REST API with authentication (Sanctum)
- Role-based permissions (Admin, Customer)
- 10+ database tables with relationships
- Image upload support (Spatie Media Library)
- Mock payment gateway
- Notification system
- CSV export for orders
- Unit tests

### ✅ Frontend (React + Inertia)
- Homepage with featured products
- Product browsing by category
- Product detail pages
- Shopping cart
- Checkout with address form
- Order history with tracking
- Favorites system
- Admin dashboard with analytics
- Responsive design (mobile-friendly)

### ✅ Sample Data
- 4 categories (Breakfast, Main Course, Beverages, Desserts)
- 10 products with multiple variants
- 3 test customer accounts
- 1 admin account

## 🧪 Testing

```bash
# Run all tests
php artisan test

# Run specific test
php artisan test --filter=CartTest

# With coverage
php artisan test --coverage
```

## 🎨 Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Laravel 10 |
| Frontend | React 18 + Inertia.js |
| Styling | Tailwind CSS 3 + DaisyUI |
| Auth | Laravel Sanctum |
| Database | MySQL/MariaDB |
| Image Upload | Spatie Media Library |
| Permissions | Spatie Laravel Permission |
| Testing | PHPUnit |

## 📦 Key Features

### Customer Side
- ✅ Browse & search products
- ✅ Category filtering
- ✅ Product details with variants
- ✅ Add to cart with quantity
- ✅ Favorites (wishlist)
- ✅ Checkout with address
- ✅ Mock payment
- ✅ Order history
- ✅ Order status tracking
- ✅ Notifications

### Admin Side
- ✅ Dashboard with analytics
- ✅ Sales charts (7 days)
- ✅ Product CRUD with images
- ✅ Variant management (sizes, special pricing)
- ✅ Category CRUD
- ✅ Order management
- ✅ Update order status
- ✅ Export orders to CSV
- ✅ User management
- ✅ Block/unblock users

## 🔌 API Endpoints

### Public
```
GET  /api/categories           # List categories
GET  /api/products             # List products
GET  /api/products/{id}        # Product details
```

### Customer (Authenticated)
```
GET    /api/cart               # View cart
POST   /api/cart               # Add to cart
PATCH  /api/cart/{id}          # Update quantity
DELETE /api/cart/{id}          # Remove item

POST   /api/orders             # Place order
GET    /api/orders             # Order history
GET    /api/orders/{id}        # Order details

GET    /api/favorites          # View favorites
POST   /api/favorites/{id}/toggle  # Toggle favorite

POST   /api/payments/mock      # Process payment
```

### Admin (Admin Only)
```
GET    /api/admin/dashboard             # Analytics
GET    /api/admin/products              # List products
POST   /api/admin/products              # Create product
PUT    /api/admin/products/{id}         # Update product
DELETE /api/admin/products/{id}         # Delete product
POST   /api/admin/products/{id}/toggle-active  # Toggle status

GET    /api/admin/categories            # List categories
POST   /api/admin/categories            # Create category
PUT    /api/admin/categories/{id}       # Update category
DELETE /api/admin/categories/{id}       # Delete category

GET    /api/admin/orders                # All orders
PATCH  /api/admin/orders/{id}/status    # Update status
GET    /api/admin/orders/export         # Export CSV

GET    /api/admin/users                 # List users
POST   /api/admin/users/{id}/toggle-active  # Block/unblock
```

## 📊 Database Tables

1. **users** - Customers & admins with roles & permissions
2. **categories** - Food categories with availability times
3. **products** - Food items with base pricing
4. **product_variants** - Size variations (Small/Medium/Large) with special pricing
5. **carts** & **cart_items** - Shopping cart data
6. **orders** & **order_items** - Order management with status tracking
7. **favorites** - User favorites (many-to-many relationship)
8. **payments** - Transaction records (mock gateway)
9. **app_notifications** - User notifications
10. **roles** & **permissions** - Spatie permission tables

## 🎨 Design Colors

- **Primary:** #1f8a70 (Teal Green)
- **Secondary:** #f6ad55 (Warm Orange)
- **Theme:** Zomato-inspired modern UI
- **Framework:** Tailwind CSS + DaisyUI

## 🛠️ Common Commands

```bash
# Clear caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Re-seed database
php artisan db:seed

# Fresh migration (WARNING: Deletes all data!)
php artisan migrate:fresh --seed

# Run tests
php artisan test

# Build production assets
npm run build

# Development with hot reload
npm run dev
```

## 🐛 Troubleshooting

### Issue: "Class not found" errors
```bash
composer dump-autoload
php artisan config:clear
php artisan cache:clear
```

### Issue: Images not showing
```bash
php artisan storage:link
# Check if storage/app/public directory exists
```

### Issue: Database connection error
- Ensure XAMPP MySQL is running
- Check .env database credentials
- Verify database exists in phpMyAdmin

### Issue: npm run dev not working
```bash
npm install
npm run build
```

## 📁 Important Files

| File | Purpose |
|------|---------|
| `routes/api.php` | API route definitions |
| `routes/web.php` | Web route definitions |
| `app/Http/Controllers/Api/` | API controllers |
| `app/Models/` | Eloquent models |
| `database/migrations/` | Database schema |
| `database/seeders/` | Sample data |
| `resources/js/Pages/` | React pages |
| `tailwind.config.js` | Tailwind configuration |
| `tests/Feature/` | Feature tests |

## 🎯 Next Steps

1. ✅ Run setup commands above
2. ✅ Access http://localhost:8000
3. ✅ Login as admin (admin@appleaday.com / admin123)
4. ✅ Explore admin panel at /admin
5. ✅ Browse products as customer
6. ✅ Test cart and checkout flow
7. ✅ Check order management

## 📖 Full Documentation

- **README.md** - Project overview
- **SETUP_GUIDE.md** - Detailed setup instructions
- **PROJECT_STRUCTURE.md** - Architecture details

## 🎉 You're Ready!

Everything is set up and ready to use. Just run the setup commands and start developing!

**Happy Coding! 🍎**

