# Schema Update Guide - Apple A Day

## Overview
This guide documents all database schema changes made to match your requirements.

## ✅ What Has Been Updated

### 1. **Users Table** ✅
**Old Schema:**
- `name` (single field)
- `phone`
- `role_hint`
- `is_active`

**New Schema:**
```sql
id
first_name
last_name
mobile_no
email
password
role ENUM('student', 'staff', 'admin')
status ENUM('active', 'inactive') DEFAULT 'active'
created_at
updated_at
```

### 2. **Categories Table** ✅
**Old Schema:**
- `display_order`
- `available_until`
- `available_days`
- `is_active`
- No `parent_id`

**New Schema:**
```sql
id
name
slug
description
image
position INT DEFAULT 0
available_from TIME NULL
available_till TIME NULL
status ENUM('active', 'inactive') DEFAULT 'active'
parent_id INT NULL REFERENCES categories(id)
created_at
updated_at
```

### 3. **Products Table** ✅
**Old Schema:**
- Many extra fields (slug, sku, short_description, base_price, etc.)
- `is_active`, `is_featured`

**New Schema:**
```sql
id
name
description
image
available_from TIME NULL
available_till TIME NULL
status ENUM('active', 'inactive') DEFAULT 'active'
position INT DEFAULT 0
category_id INT REFERENCES categories(id)
created_at
updated_at
```

### 4. **Product Variants Table** ✅
**Old Schema:**
- `sale_price`, `sale_price_from`, `sale_price_until`
- `is_active`
- `stock`, `options`, `is_default`

**New Schema:**
```sql
id
product_id
name
price DECIMAL(10,2)
special_price DECIMAL(10,2) NULL
special_price_from DATETIME NULL
special_price_till DATETIME NULL
status ENUM('active', 'inactive') DEFAULT 'active'
position INT DEFAULT 0
created_at
updated_at
```

### 5. **Orders Table** ✅
**Old Schema:**
- Many extra fields (address, subtotal, discount_total, etc.)
- `status` with different values
- `service_mode`, `payment_method`

**New Schema:**
```sql
id
user_id INT REFERENCES users(id)
order_code VARCHAR(20) UNIQUE  -- example: ORD20251107-00123
order_amount DECIMAL(10,2)
payment_status ENUM('pending', 'success', 'failed', 'refunded') DEFAULT 'pending'
order_status ENUM('received', 'preparing', 'ready', 'handed_over', 'cancelled') DEFAULT 'received'
payment_mode ENUM('online', 'wallet', 'cash') DEFAULT 'online'
transaction_id VARCHAR(100) NULL
order_type ENUM('bulk','normal', 'vip')
serving_type ENUM('dine_in', 'takeaway')
addition_info JSON
created_at
updated_at
```

## 🎯 New Features Added

### ✅ Category Management
- **Create Category Form** - `/admin/categories/create`
- **Edit Category Form** - `/admin/categories/{id}/edit`
- Image upload support
- Parent category support (hierarchical categories)
- Position ordering
- Status toggle (active/inactive)

### ✅ User Management
- **Create User Form** - `/admin/users/create`
- **Edit User Form** - `/admin/users/{id}/edit`
- Role selection: Student, Staff, Admin
- Status management
- Password creation and update
- First name + Last name fields

## 📝 Updated Files

### Models
- ✅ `app/Models/User.php` - Updated to use `first_name`, `last_name`, `mobile_no`, `role`, `status`
- ✅ `app/Models/Category.php` - Updated to use `position`, `available_till`, `status`, `parent_id`, `image`
- ✅ `app/Models/Product.php` - Simplified to match new schema
- ✅ `app/Models/ProductVariant.php` - Updated to use `special_price_from`, `special_price_till`, `status`, `position`
- ✅ `app/Models/Order.php` - Updated to use `order_status`, `payment_mode`, `serving_type`, `addition_info`, `order_amount`

### Migrations
- ✅ `database/migrations/2014_10_12_000000_create_users_table.php`
- ✅ `database/migrations/2025_11_11_044731_create_categories_table.php`
- ✅ `database/migrations/2025_11_11_044742_create_products_table.php`
- ✅ `database/migrations/2025_11_11_044757_create_product_variants_table.php`
- ✅ `database/migrations/2025_11_11_044828_create_orders_table.php`

### Controllers
- ✅ `app/Http/Controllers/Api/Admin/AdminUserController.php` - Added `store()` and `update()` methods
- ✅ `app/Http/Controllers/Api/Admin/AdminCategoryController.php` - Updated for new schema

### Frontend Components
- ✅ `resources/js/Pages/Admin/Users/Index.jsx` - Added create button and updated display
- ✅ `resources/js/Pages/Admin/Users/Form.jsx` - New file for user creation/editing
- ✅ `resources/js/Pages/Admin/Categories/Index.jsx` - Added create button and updated display
- ✅ `resources/js/Pages/Admin/Categories/Form.jsx` - New file for category creation/editing

### Routes
- ✅ `routes/web.php` - Added routes for user and category forms
- ✅ `routes/api.php` - Added API routes for user and category CRUD

## 🚀 How to Apply Changes

### Step 1: Backup Your Database
```bash
# Backup your current database
mysqldump -u root apple_a_day > backup_$(date +%Y%m%d).sql
```

### Step 2: Fresh Migration
```bash
# Drop all tables and re-migrate
php artisan migrate:fresh

# OR if you want to keep data, create a new migration to alter tables
# (You'll need to write custom migration scripts to migrate old data to new schema)
```

### Step 3: Create Sample Data
You'll need to update your seeders to match the new schema. Example:

```php
// User seeder
User::create([
    'first_name' => 'Admin',
    'last_name' => 'User',
    'email' => 'admin@appleaday.com',
    'mobile_no' => '+91 9876543210',
    'password' => Hash::make('admin123'),
    'role' => 'admin',
    'status' => 'active',
]);
```

### Step 4: Update Storage
```bash
php artisan storage:link
```

### Step 5: Clear Caches
```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
```

### Step 6: Rebuild Assets
```bash
npm install
npm run build
```

## 📋 Testing Checklist

- [ ] Users can be created with first_name, last_name, mobile_no
- [ ] User roles (student, staff, admin) work correctly
- [ ] Categories can be created with image upload
- [ ] Parent-child category relationships work
- [ ] Category create form is accessible from admin panel
- [ ] User create form is accessible from admin panel
- [ ] Order schema matches requirements (order_code format, etc.)
- [ ] All admin forms validate correctly
- [ ] Status toggles work for users and categories

## ⚠️ Important Notes

1. **Breaking Changes**: This is a major schema change. Old data will NOT be compatible without migration.

2. **Data Migration**: If you have existing data, you'll need to create a custom migration script to transfer:
   - `users.name` → `users.first_name` + `users.last_name`
   - `users.phone` → `users.mobile_no`
   - `users.role_hint` → `users.role`
   - All other field mappings as documented above

3. **Image Storage**: Categories now use direct file storage instead of Spatie Media Library. Images are stored in `storage/app/public/categories/`.

4. **Order Code Format**: Order codes now follow the format `ORD20251107-00123` (ORD + Date + Sequence).

## 🔍 API Changes

### User API Endpoints
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users/{id}` - Update user
- `GET /api/admin/users` - List users (updated to use new fields)
- `POST /api/admin/users/{id}/toggle-active` - Toggle user status

### Category API Endpoints
- `POST /api/admin/categories` - Create category (with image upload)
- `PUT /api/admin/categories/{id}` - Update category
- `GET /api/admin/categories` - List categories (includes parent/children)
- `POST /api/admin/categories/{id}/toggle-active` - Toggle category status

## 📞 Support

If you encounter any issues:
1. Check migration logs: `storage/logs/laravel.log`
2. Verify database schema matches requirements
3. Ensure all caches are cleared
4. Check file permissions for storage directory

---

**Last Updated**: November 12, 2025

