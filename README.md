# 🍎 Apple A Day - Food Ordering E-commerce Platform

A complete food ordering e-commerce website built with **Laravel 10 + React + Tailwind CSS + DaisyUI**. Features a beautiful Zomato-inspired UI with full shopping cart, checkout, order management, and admin panel.

![Laravel](https://img.shields.io/badge/Laravel-10-red)
![React](https://img.shields.io/badge/React-18-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)
![PHP](https://img.shields.io/badge/PHP-8.1-purple)

## ✨ Features

### 🛍️ Customer Features
- Browse products by category with beautiful cards
- Search and filter products
- Product detail pages with variant selection (sizes)
- Shopping cart with real-time updates
- Favorite products (wishlist)
- Secure checkout with address form
- Multiple payment methods (mock gateway)
- Order history with status tracking
- Real-time notifications
- Responsive design (mobile-friendly)

### 👨‍💼 Admin Features
- Comprehensive dashboard with analytics
- Sales charts and statistics
- Product CRUD with image uploads
- Product variants management (sizes, special pricing)
- Category management with images
- Order management (view, filter, update status)
- Export orders to CSV
- User management (view, block/unblock)
- Top selling products tracking

## 🛠️ Tech Stack

**Backend:**
- Laravel 10
- Laravel Sanctum (API authentication)
- Spatie Laravel Permission (roles & permissions)
- Spatie Media Library (image handling)
- Maatwebsite Excel (CSV export)

**Frontend:**
- React 18
- Inertia.js
- Tailwind CSS 3
- DaisyUI
- Axios

**Database:**
- MySQL/MariaDB

## 🚀 Quick Start

### Prerequisites
- PHP >= 8.1
- Composer
- Node.js >= 16.x
- MySQL/MariaDB

### Installation

1. **Clone and Navigate**
```bash
cd E:\xamppnew\htdocs\apple_a_day
```

2. **Install Dependencies**
```bash
composer install
npm install
```

3. **Environment Setup**
```bash
# Create .env file (if not exists)
cp .env.example .env

# Generate app key
php artisan key:generate

# Configure database in .env
DB_DATABASE=apple_a_day
DB_USERNAME=root
DB_PASSWORD=
```

4. **Database Migration & Seeding**
```bash
# Create database first in phpMyAdmin
# Then run migrations and seeders
php artisan migrate:fresh --seed
```

5. **Storage Link**
```bash
php artisan storage:link
```

6. **Build Assets**
```bash
# Development (with hot reload)
npm run dev

# Production
npm run build
```

7. **Start Server**
```bash
php artisan serve
```

Visit: **http://localhost:8000**

## 🔐 Default Login Credentials

### Admin Account
```
Email: admin@appleaday.com
Password: admin123
```

### Test Customers
```
Email: john@example.com / Password: password
Email: jane@example.com / Password: password
Email: bob@example.com / Password: password
```

## 📁 Project Structure

```
apple_a_day/
├── app/
│   ├── Http/Controllers/Api/       # API Controllers
│   │   ├── ProductController       # Product browsing
│   │   ├── CartController          # Cart management
│   │   ├── OrderController         # Order placement
│   │   ├── FavoriteController      # Favorites
│   │   ├── PaymentController       # Mock payment
│   │   └── Admin/                  # Admin controllers
│   └── Models/                     # Eloquent models (10+ models)
│
├── database/
│   ├── migrations/                 # Database schema (10+ tables)
│   └── seeders/                    # Sample data
│
├── resources/
│   ├── js/Pages/                   # React pages
│   │   ├── Home.jsx                # Homepage
│   │   ├── ProductDetails.jsx      # Product detail
│   │   ├── Cart.jsx                # Shopping cart
│   │   ├── Checkout.jsx            # Checkout flow
│   │   ├── Orders.jsx              # Order history
│   │   ├── Favorites.jsx           # Favorites list
│   │   └── Admin/Dashboard.jsx     # Admin dashboard
│   └── css/app.css                 # Tailwind styles
│
├── routes/
│   ├── api.php                     # REST API routes
│   └── web.php                     # Web routes
│
└── tests/Feature/                  # Unit tests
    ├── CartTest.php
    ├── CheckoutTest.php
    └── OrderStatusTest.php
```

## 📊 Database Schema

10 main tables with relationships:
1. **users** - Customers & admins with roles
2. **categories** - Food categories with availability
3. **products** - Food items with pricing
4. **product_variants** - Size variations with special pricing
5. **carts** & **cart_items** - Shopping cart
6. **orders** & **order_items** - Order management
7. **favorites** - User favorites (many-to-many)
8. **payments** - Transaction records
9. **app_notifications** - User notifications

Plus Spatie permission tables for role management.

## 🔌 API Documentation

### Public Endpoints
```
GET  /api/categories              # List all categories
GET  /api/products                # List products (with filters)
GET  /api/products/{id}           # Product details
```

### Authenticated Endpoints
```
GET/POST/PATCH/DELETE  /api/cart          # Cart operations
GET/POST               /api/orders        # Orders
GET/POST               /api/favorites     # Favorites
POST                   /api/payments/mock # Mock payment
```

### Admin Endpoints
```
GET                    /api/admin/dashboard     # Analytics
CRUD                   /api/admin/products      # Product management
CRUD                   /api/admin/categories    # Category management
GET/PATCH              /api/admin/orders        # Order management
GET                    /api/admin/orders/export # CSV export
GET/POST               /api/admin/users         # User management
```

## 🧪 Testing

Run tests:
```bash
php artisan test

# With coverage
php artisan test --coverage
```

Test coverage:
- Cart operations (add, update, remove)
- Checkout flow with validation
- Order status updates
- Admin authorization

## 🎨 Design

- **Theme:** Zomato-inspired modern UI
- **Primary Color:** #1f8a70 (Teal Green)
- **Secondary Color:** #f6ad55 (Warm Orange)
- **Framework:** Tailwind CSS 3 + DaisyUI
- **Responsive:** Mobile, tablet, desktop optimized

## 📦 Key Packages

**Backend:**
```json
"laravel/framework": "^10.0",
"laravel/sanctum": "^3.2",
"spatie/laravel-permission": "^6.23",
"spatie/laravel-medialibrary": "^11.17",
"maatwebsite/excel": "^3.1"
```

**Frontend:**
```json
"react": "^18.2.0",
"@inertiajs/react": "^1.0.0",
"tailwindcss": "^3.2.1",
"daisyui": "^5.4.7"
```

## 📖 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup instructions
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Architecture overview
- **routes/api.php** - API endpoint documentation

## 🔄 Development Workflow

1. Make backend changes (controllers/models)
2. Run `npm run dev` for frontend hot reload
3. Test API endpoints via Postman or frontend
4. Write tests for new features
5. Run `php artisan test` before committing

## 🚀 Deployment

For production deployment:

1. Set environment:
```bash
APP_ENV=production
APP_DEBUG=false
```

2. Optimize:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
npm run build
```

3. Set proper file permissions and configure web server

## 📝 Sample Data

The seeder creates:
- 1 admin user
- 3 test customers
- 4 categories (Breakfast, Main Course, Beverages, Desserts)
- 10 products with variants
- All with proper relationships

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

## 🎉 Acknowledgments

- Laravel Framework
- React & Inertia.js teams
- Tailwind CSS & DaisyUI
- Spatie for amazing Laravel packages

## 📞 Support

For issues, questions, or contributions:
- Check documentation files
- Review code comments
- Run test suite
- Open an issue on GitHub

---

**Built with ❤️ using Laravel + React + Tailwind**

Visit: **http://localhost:8000** after setup
Admin Panel: **http://localhost:8000/admin**

🍎 **An Apple A Day Keeps The Hunger Away!**
