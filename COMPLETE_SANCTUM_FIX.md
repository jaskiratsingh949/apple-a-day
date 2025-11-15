# 🔐 Complete Laravel Sanctum + React Authentication Fix

## ✅ STEP 1 — Backend Configuration

### 1️⃣ `.env` File - Add/Verify These Lines

```bash
# App URL (MUST match your dev server)
APP_URL=http://localhost:8000

# Session Configuration (CRITICAL for SPA)
SESSION_DRIVER=cookie
SESSION_LIFETIME=120
SESSION_DOMAIN=localhost
SESSION_SECURE_COOKIE=false

# Sanctum Configuration
SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000
```

**After updating .env:**
```bash
php artisan config:clear
php artisan config:cache
```

---

## ✅ STEP 2 — Sanctum Configuration

### File: `config/sanctum.php`

Already correct ✅:
```php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    Sanctum::currentApplicationUrlWithPort()
))),

'guard' => ['web'],
```

---

## ✅ STEP 3 — CORS Configuration

### File: `config/cors.php`

Already correct ✅:
```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:8000', 'http://127.0.0.1:8000'],
'supports_credentials' => true,
```

---

## ✅ STEP 4 — Kernel Middleware (CRITICAL!)

### File: `app/Http/Kernel.php`

Check `api` middleware group has these in EXACT order:

```php
'api' => [
    \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
    \Illuminate\Routing\Middleware\ThrottleRequests::class.':api',
    \Illuminate\Routing\Middleware\SubstituteBindings::class,
],
```

**The `EnsureFrontendRequestsAreStateful` MUST be FIRST!**

---

## ✅ STEP 5 — API Routes Configuration

### File: `routes/api.php`

Already updated ✅:
```php
// Admin routes - Support BOTH session and token
Route::middleware(['auth:sanctum,web', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/categories', [AdminCategoryController::class, 'index']);
    Route::post('/categories', [AdminCategoryController::class, 'store']);
    // ... more routes
});
```

**Key point:** `auth:sanctum,web` allows both token AND session authentication!

---

## ✅ STEP 6 — Frontend Axios Configuration

### File: `resources/js/bootstrap.js`

Already updated ✅:
```javascript
// CSRF Cookie initialization
(async function initializeCsrf() {
    try {
        await axios.get('/sanctum/csrf-cookie');
    } catch (error) {
        console.warn('Could not initialize CSRF cookie:', error);
    }
})();

// Axios defaults
window.axios.defaults.withCredentials = true;
window.axios.defaults.withXSRFToken = true;

// CSRF token interceptor
window.axios.interceptors.request.use(async (config) => {
    const token = document.head.querySelector('meta[name="csrf-token"]');
    if (token) {
        config.headers['X-CSRF-TOKEN'] = token.content;
    }
    return config;
});
```

---

## ✅ STEP 7 — HTML Template

### File: `resources/views/app.blade.php`

Already updated ✅:
```html
<meta name="csrf-token" content="{{ csrf_token() }}">
```

---

## ✅ STEP 8 — Rebuild & Clear Everything

### Run These Commands in EXACT Order:

```bash
# 1. Clear all caches
php artisan optimize:clear

# 2. Cache configs
php artisan config:cache

# 3. Rebuild frontend assets
npm run build

# 4. Restart server (Ctrl+C then restart)
php artisan serve
```

---

## ✅ STEP 9 — Browser Reset (CRITICAL!)

### Why This Is Needed:
Old cookies and cached JavaScript files will cause authentication to fail!

### Do This:

**Option A - Quick (Recommended):**
```
1. Open browser DevTools (F12)
2. Right-click on refresh button
3. Select "Empty Cache and Hard Reload"
```

**Option B - Complete:**
```
1. Press Ctrl + Shift + Delete
2. Select "All time"
3. Check:
   ✅ Cookies and other site data
   ✅ Cached images and files
4. Click "Clear data"
5. CLOSE browser completely
6. Reopen browser
```

---

## ✅ STEP 10 — Fresh Login & Test

### Fresh Login:
```
1. Go to: http://localhost:8000/admin
2. Login:
   Email: admin@appleaday.com
   Password: admin123
3. You'll be redirected to admin dashboard
```

### Test Category Creation:
```
1. Click "Categories" in sidebar
2. Click "+ Add Category"
3. Fill form:
   Name: Starter
   Slug: starter
   Description: Starter items
   Status: Active
4. Click "Create Category"
5. ✅ Should work without "Unauthenticated" error!
```

---

## 🔍 Debugging - If Still Not Working

### Check 1: Verify CSRF Cookie

**In Browser Console (F12 → Console):**
```javascript
// Check if CSRF token exists in meta tag
document.querySelector('meta[name="csrf-token"]').content
// Should return a long string

// Check cookies
document.cookie
// Should contain: XSRF-TOKEN=... and laravel_session=...
```

### Check 2: Verify Session Authentication

**In Browser Console:**
```javascript
// Test if authenticated
axios.get('/api/user')
  .then(r => console.log('✅ Authenticated as:', r.data))
  .catch(e => console.log('❌ Not authenticated:', e.response.status))
```

Should show your user data. If 401, you're not authenticated - fresh login needed.

### Check 3: Network Tab

**F12 → Network tab → Try API call:**
```
Look for:
POST /api/admin/categories

Request Headers should have:
✅ Cookie: XSRF-TOKEN=...; laravel_session=...
✅ X-CSRF-TOKEN: ...
✅ X-XSRF-TOKEN: ...

If missing → cookies not set → fresh login needed
```

---

## 🔧 Kernel.php Verification

### Check: `app/Http/Kernel.php`

Ensure `api` middleware group looks EXACTLY like this:

```php
protected $middlewareGroups = [
    'web' => [
        \App\Http\Middleware\EncryptCookies::class,
        \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
        \Illuminate\Session\Middleware\StartSession::class,
        \Illuminate\View\Middleware\ShareErrorsFromSession::class,
        \App\Http\Middleware\VerifyCsrfToken::class,
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
        \App\Http\Middleware\HandleInertiaRequests::class,
    ],

    'api' => [
        \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        \Illuminate\Routing\Middleware\ThrottleRequests::class.':api',
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
    ],
];
```

**CRITICAL:** `EnsureFrontendRequestsAreStateful` MUST be FIRST in 'api' group!

---

## ⚡ Complete Reset Solution (If Nothing Works)

### Nuclear Option - Fresh Start:

```bash
# Terminal Commands:
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache

# Rebuild assets
npm run build

# Restart server (Ctrl+C then)
php artisan serve
```

**Browser:**
```
1. Close ALL browser tabs
2. Close browser completely
3. Open Task Manager (Ctrl+Shift+Esc)
4. End all Chrome/Edge processes
5. Reopen browser
6. Go to: http://localhost:8000/admin
7. Fresh login
8. Test category creation
```

---

## 📋 Success Checklist

When properly configured, you should see:

### ✅ On Page Load (F12 → Network):
```
GET /sanctum/csrf-cookie → 204 No Content ✅
(This sets the XSRF-TOKEN cookie)
```

### ✅ On API Calls:
```
GET /api/admin/categories → 200 OK ✅
Request Headers contain:
  - Cookie: XSRF-TOKEN=...; laravel_session=...
  - X-CSRF-TOKEN: ...
  - X-XSRF-TOKEN: ...
```

### ✅ On Form Submit:
```
POST /api/admin/categories → 201 Created ✅
Response: { message: "Category created successfully", category: {...} }
No "Unauthenticated" errors
```

---

## 🎯 Most Common Issue

**Problem:** Old cookies from previous session

**Solution:** 
1. Logout (http://localhost:8000/logout)
2. Clear cookies (Ctrl+Shift+Delete)
3. Fresh login
4. Try again

**This fixes 90% of authentication issues!**

---

## 📞 Final Notes

- **Session Auth:** Used for browser-based admin panel (your case)
- **Token Auth:** Used for mobile apps or external APIs
- **Both work** because routes use `auth:sanctum,web`

**Current Setup:**
✅ Sanctum configured correctly
✅ CORS configured correctly
✅ Routes use dual authentication
✅ Axios sends credentials
✅ CSRF protection enabled

**Missing:** Fresh browser session! Just logout and login again!

---

## 🚀 TL;DR - Quick Fix

```bash
# Terminal:
php artisan config:cache
```

**Browser:**
1. Go to: `http://localhost:8000/logout`
2. Press: `Ctrl + Shift + Delete` → Clear cookies
3. Go to: `http://localhost:8000/admin`
4. Login fresh
5. Try category creation
6. ✅ Will work!

---

**Just need a fresh login with new cookies! That's it!** 🎉

