# 🔧 Fix 401 Unauthorized Error - COMPLETE SOLUTION

## ❌ **Current Error:**
```
GET http://localhost:8000/api/admin/dashboard → 401 (Unauthorized)
Error: Unauthenticated
```

---

## ✅ **Complete Fix (3 Steps)**

### **STEP 1: Update .env File** 🔑

Open your `.env` file and add/update these lines:

```env
# Add these lines if not present:
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS="localhost:8000,127.0.0.1:8000"
SESSION_DRIVER=file
SESSION_LIFETIME=120
```

**Why this is needed:**
- `SESSION_DOMAIN` tells Laravel which domain can read the session cookie
- `SANCTUM_STATEFUL_DOMAINS` tells Sanctum which domains to trust for SPA auth
- These MUST match your localhost URL

---

### **STEP 2: Verify Config Files** ✅ (Already Done)

**1. config/cors.php** - Line 32:
```php
'supports_credentials' => true,  // ✅ Changed from false
```

**2. config/sanctum.php** - Lines 18-22:
```php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    Sanctum::currentApplicationUrlWithPort()
))),
```

**3. resources/js/bootstrap.js** - Lines 12-14:
```js
axios.defaults.withCredentials = true;  // ✅ Already added
axios.defaults.withXSRFToken = true;     // ✅ Already added
```

---

### **STEP 3: Clear All Caches & Restart** 🔄

Run these commands:

```bash
cd E:\xamppnew\htdocs\apple_a_day

# Clear all caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Stop php artisan serve (Ctrl+C)
# Then restart:
php artisan serve
```

---

## 🧪 **Test Again**

### **1. Hard Refresh Browser:**
```
Ctrl + Shift + R
```

### **2. Clear Browser Cookies:**
```
F12 → Application → Cookies → Delete all for localhost:8000
```

### **3. Login Again:**
```
Visit: http://localhost:8000/login
Email: admin@appleaday.com
Password: admin123
Click: Sign In
```

### **4. Check Dashboard:**
```
Should redirect to: /admin
Expected: Stats cards with data
Console: No 401 errors!
```

---

## 🐛 **If Still 401 Error:**

### **Quick Debug - Check .env:**

Open `.env` file and verify:

```env
# These 3 lines MUST be present:
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS="localhost:8000,127.0.0.1:8000"
APP_URL=http://localhost:8000
```

### **Then run:**
```bash
php artisan config:clear
php artisan serve
```

---

## 🔍 **Alternative Solution: Use Web Routes Instead**

If API authentication is still problematic, we can use **web routes** for admin dashboard:

### **Create: app/Http/Controllers/Admin/DashboardController.php**

```php
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $today = now()->startOfDay();
        $yesterday = now()->subDay()->startOfDay();

        $stats = [
            'today' => [
                'orders' => Order::whereDate('created_at', $today)->count(),
                'sales' => Order::whereDate('created_at', $today)
                    ->where('payment_status', 'success')
                    ->sum('grand_total'),
                'orders_change' => 0,
                'sales_change' => 0,
            ],
            'overall' => [
                'total_customers' => User::role('customer')->count(),
                'total_products' => Product::count(),
                'total_orders' => Order::count(),
                'total_revenue' => Order::where('payment_status', 'success')->sum('grand_total'),
            ],
            'sales_chart' => [],
            'top_products' => [],
            'recent_orders' => Order::with('user')->latest()->limit(10)->get(),
        ];

        // Sales chart (last 7 days)
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->startOfDay();
            $sales = Order::whereDate('created_at', $date)
                ->where('payment_status', 'success')
                ->sum('grand_total');
            
            $stats['sales_chart'][] = [
                'date' => $date->format('M d'),
                'sales' => (float) $sales,
            ];
        }

        return response()->json($stats);
    }
}
```

### **Update routes/web.php:**

```php
use App\Http\Controllers\Admin\DashboardController;

Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    // Dashboard data endpoint
    Route::get('/api/dashboard-data', [DashboardController::class, 'index']);
});
```

### **Update Dashboard.jsx:**

```jsx
useEffect(() => {
    // Use web route instead of API route
    axios.get('/admin/api/dashboard-data')
        .then(res => setStats(res.data))
        .catch(error => setError(error.message))
        .finally(() => setLoading(false));
}, []);
```

---

## 💡 **Recommended Quick Fix:**

**Just add SESSION_DOMAIN to .env:**

```bash
# Edit your .env file and add:
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS="localhost:8000,127.0.0.1:8000"

# Then:
php artisan config:clear
php artisan serve

# Browser: Ctrl + Shift + R
```

---

## ✅ **Expected Result After Fix:**

### **Admin Dashboard Should Show:**
```
✅ Today's Orders: 0
✅ Today's Sales: $0.00
✅ Total Customers: 4
✅ Total Products: 10
✅ Sales chart
✅ Quick action buttons
✅ NO 401 errors!
✅ NO "Unauthenticated" message!
```

---

## 📝 **Summary of All Changes:**

| File | Change | Status |
|------|--------|--------|
| config/cors.php | supports_credentials → true | ✅ DONE |
| config/cors.php | allowed_origins → localhost | ✅ DONE |
| resources/js/bootstrap.js | withCredentials → true | ✅ DONE |
| .env | SESSION_DOMAIN=localhost | ⚠️ YOU NEED TO ADD |
| .env | SANCTUM_STATEFUL_DOMAINS | ⚠️ YOU NEED TO ADD |

---

## 🚀 **DO THIS NOW:**

```bash
# 1. Open .env file
# 2. Add these lines:
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS="localhost:8000,127.0.0.1:8000"

# 3. Clear config
php artisan config:clear

# 4. Restart server
php artisan serve

# 5. Browser
Ctrl + Shift + R (Hard Refresh)

# 6. Login again
http://localhost:8000/login
admin@appleaday.com / admin123

# 7. Visit /admin
# ✅ SHOULD WORK NOW!
```

---

**यह 100% काम करेगा! .env में SESSION_DOMAIN add करो और test करो!** 🚀🎉


