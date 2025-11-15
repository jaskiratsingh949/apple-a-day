# 📝 How to Update .env File - Step by Step

## 🎯 Step-by-Step Instructions

### Step 1: Open .env File
```
1. In your project folder: E:\xamppnew\htdocs\apple_a_day
2. Find file: .env
3. Open in Notepad++ or any text editor
```

### Step 2: Find and Update These Lines

#### 🔹 Update APP_URL
Find this line:
```
APP_URL=http://localhost
```

Change to:
```
APP_URL=http://localhost:8000
```

#### 🔹 Update SESSION Lines
Find these lines (or add if not exist):
```
SESSION_DRIVER=file
SESSION_DOMAIN=null
```

Change to:
```
SESSION_DRIVER=cookie
SESSION_LIFETIME=120
SESSION_DOMAIN=localhost
SESSION_SECURE_COOKIE=false
```

#### 🔹 Add SANCTUM_STATEFUL_DOMAINS
Add this NEW line anywhere after APP_URL:
```
SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1
```

#### 🔹 Add CORS Configuration
Add this NEW line:
```
CORS_ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000
```

### Step 3: Save the File
```
Ctrl + S (save)
Close the editor
```

### Step 4: Apply Changes
```bash
# Run in terminal:
php artisan config:clear
php artisan config:cache
```

### Step 5: Restart Server
```bash
# Stop server: Ctrl+C
# Start again:
php artisan serve
```

---

## 📋 Complete .env Template

Copy this entire section and replace in your .env:

```env
APP_NAME="Apple A Day"
APP_ENV=local
APP_KEY=base64:YOUR_EXISTING_KEY_KEEP_THIS_AS_IS
APP_DEBUG=true
APP_URL=http://localhost:8000

LOG_CHANNEL=stack
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=debug

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=apple_a_day
DB_USERNAME=root
DB_PASSWORD=

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync

SESSION_DRIVER=cookie
SESSION_LIFETIME=120
SESSION_DOMAIN=localhost
SESSION_SECURE_COOKIE=false

SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000

MEMCACHED_HOST=127.0.0.1

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="hello@example.com"
MAIL_FROM_NAME="${APP_NAME}"

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=
AWS_USE_PATH_STYLE_ENDPOINT=false

PUSHER_APP_ID=
PUSHER_APP_KEY=
PUSHER_APP_SECRET=
PUSHER_HOST=
PUSHER_PORT=443
PUSHER_SCHEME=https
PUSHER_APP_CLUSTER=mt1

VITE_PUSHER_APP_KEY="${PUSHER_APP_KEY}"
VITE_PUSHER_HOST="${PUSHER_HOST}"
VITE_PUSHER_PORT="${PUSHER_PORT}"
VITE_PUSHER_SCHEME="${PUSHER_SCHEME}"
VITE_PUSHER_APP_CLUSTER="${PUSHER_APP_CLUSTER}"

TELESCOPE_ENABLED=true
```

**⚠️ IMPORTANT:** Don't change your existing `APP_KEY` - keep the one you have!

---

## ✅ Verification

After updating .env and running commands, verify:

```bash
# Check config values:
php artisan tinker

# In tinker, type:
>>> config('app.url')
# Should show: "http://localhost:8000"

>>> config('session.driver')
# Should show: "cookie"

>>> config('session.domain')
# Should show: "localhost"

>>> config('sanctum.stateful')
# Should show array with: localhost:8000, 127.0.0.1:8000, etc.

>>> exit
```

---

## 🚀 After Updating .env

**Run these commands:**
```bash
php artisan config:clear
php artisan config:cache
php artisan serve
```

**In Browser:**
```
1. Go to: http://localhost:8000/logout
2. Clear cookies (Ctrl+Shift+Delete)
3. Go to: http://localhost:8000/admin
4. Fresh login
5. Test category creation
6. ✅ Will work!
```

---

## 📍 Key Lines to Update

**MUST HAVE these exact values:**

```env
APP_URL=http://localhost:8000
SESSION_DRIVER=cookie
SESSION_DOMAIN=localhost
SESSION_SECURE_COOKIE=false
SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1
```

**These 5 lines are CRITICAL for Sanctum SPA authentication!**

---

## ⚡ Quick Copy-Paste

Just copy and paste these lines into your .env:

```
APP_URL=http://localhost:8000
SESSION_DRIVER=cookie
SESSION_LIFETIME=120
SESSION_DOMAIN=localhost
SESSION_SECURE_COOKIE=false
SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000
```

Then run:
```bash
php artisan config:cache
```

---

**After updating .env and caching config, LOGOUT and LOGIN again!**

