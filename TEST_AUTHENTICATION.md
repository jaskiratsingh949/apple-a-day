# 🧪 Testing the New Authentication System

## Quick Test Steps

### 1. Rebuild Assets
```bash
# Navigate to project
cd E:\xamppnew\htdocs\apple_a_day

# Rebuild frontend (choose one)
npm run build
# OR for development with hot reload
npm run dev
```

### 2. Start Server
```bash
# In a new terminal
php artisan serve
```

### 3. Test Login Flow

#### Test 1: Admin Login ✅
1. Visit: http://localhost:8000/login
2. You should see:
   - Beautiful gradient background (teal to orange)
   - Glassmorphism card with Apple emoji 🍎
   - "Welcome Back 👋" title
   - Email and password fields with icons
   - Show/hide password toggle
   - Remember me checkbox
   
3. Login as admin:
   - Email: `admin@appleaday.com`
   - Password: `admin123`
   
4. Click "Sign In"
5. You should be redirected to: **`/admin`** (Admin Dashboard)
6. Check that you see:
   - Admin navigation
   - Analytics dashboard
   - Sales charts

#### Test 2: Customer Login ✅
1. Visit: http://localhost:8000/login
2. Login as customer:
   - Email: `john@example.com`
   - Password: `password`
   
3. Click "Sign In"
4. You should be redirected to: **`/dashboard`** (Customer Dashboard)
5. Check that navbar shows:
   - Your name in top right
   - Cart icon
   - Favorites link
   - Orders link

#### Test 3: Register New Account ✅
1. Visit: http://localhost:8000/register
2. You should see:
   - Same gradient background
   - "Join Apple A Day 🍎" title
   - Full name, email, phone, password fields
   - Password confirmation field
   - Show/hide toggles for both passwords
   
3. Fill in the form:
   - Name: `Test User`
   - Email: `test@example.com`
   - Phone: `1234567890` (optional)
   - Password: `password`
   - Confirm Password: `password`
   
4. Click "Create Account"
5. You should be:
   - Automatically logged in
   - Redirected to `/dashboard`
   - Assigned 'customer' role automatically

#### Test 4: Validation Errors ✅
1. Visit: http://localhost:8000/login
2. Try logging in with:
   - Email: `wrong@email.com`
   - Password: `wrongpass`
   
3. You should see:
   - Error message below the fields
   - Red border on error fields
   - "These credentials do not match our records" message

#### Test 5: Navigation After Login ✅
1. After logging in as customer
2. Click on your name dropdown (top right)
3. You should see:
   - Dashboard
   - Profile
   - Logout options
   
4. Test navigation:
   - Browse products: http://localhost:8000/
   - View cart: http://localhost:8000/cart
   - View orders: http://localhost:8000/orders
   - View favorites: http://localhost:8000/favorites

#### Test 6: Logout ✅
1. While logged in, click your name dropdown
2. Click "Logout"
3. You should be:
   - Logged out
   - Redirected to homepage
   - Navbar shows "Login" and "Sign Up" buttons again

### 4. Test Protected Routes

#### Test: Access Cart Without Login
1. Logout if logged in
2. Try visiting: http://localhost:8000/cart
3. You should be redirected to: **`/login`**

#### Test: Access Admin Without Admin Role
1. Login as customer (`john@example.com` / `password`)
2. Try visiting: http://localhost:8000/admin
3. You should see: **403 Forbidden** or be redirected

## 🎨 Visual Checks

### Login Page Should Have:
- ✅ Gradient background (teal → orange)
- ✅ Animated pulsing orbs
- ✅ Glassmorphism white card
- ✅ Apple emoji logo
- ✅ Email icon on left of input
- ✅ Lock icon on left of password
- ✅ Eye icon on right of password (toggle)
- ✅ "Remember me" checkbox
- ✅ "Forgot password?" link
- ✅ Primary button with hover effect
- ✅ "Create Account" link at bottom
- ✅ "Back to Home" link below card

### Register Page Should Have:
- ✅ Same gradient background
- ✅ "Join Apple A Day 🍎" title
- ✅ User icon for name field
- ✅ Email icon for email field
- ✅ Phone icon for phone field
- ✅ Lock icons for password fields
- ✅ Eye icons for both password toggles
- ✅ "Sign In" link at bottom
- ✅ "Back to Home" link below card

## 🐛 Common Issues & Fixes

### Issue: "419 Page Expired" Error
**Solution:**
```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
```

### Issue: Styles Not Loading
**Solution:**
```bash
npm run build
# Refresh browser (Ctrl+F5)
```

### Issue: Login Redirects to Wrong Page
**Check:**
1. User roles in database:
```sql
SELECT users.email, roles.name 
FROM users 
JOIN model_has_roles ON users.id = model_has_roles.model_id 
JOIN roles ON model_has_roles.role_id = roles.id;
```

2. Route middleware in `routes/web.php`

### Issue: Can't See Auth Data in React
**Solution:**
```bash
# Check HandleInertiaRequests.php exists
# Verify it's registered in Kernel.php
php artisan route:list
```

## ✅ Success Checklist

Mark these off as you test:

- [ ] Login page loads with beautiful UI
- [ ] Register page loads with beautiful UI
- [ ] Admin can login and sees admin dashboard
- [ ] Customer can login and sees customer dashboard
- [ ] New users can register successfully
- [ ] Validation errors display properly
- [ ] Password toggle works on both pages
- [ ] Remember me checkbox works
- [ ] Logout works correctly
- [ ] Protected routes redirect to login
- [ ] Admin routes block customers
- [ ] Navbar updates after login
- [ ] User dropdown shows correctly
- [ ] All animations are smooth

## 📊 Database Verification

Check roles are assigned:
```sql
-- Check user roles
SELECT u.name, u.email, r.name as role
FROM users u
LEFT JOIN model_has_roles mhr ON u.id = mhr.model_id
LEFT JOIN roles r ON mhr.role_id = r.id;

-- Should show:
-- Admin User | admin@appleaday.com | admin
-- John Doe | john@example.com | customer
-- etc.
```

## 🎉 Success!

If all tests pass, your authentication system is **production-ready**!

The new login/register pages are:
- ✅ Beautiful and professional
- ✅ Fully functional
- ✅ Properly validated
- ✅ Role-based redirects working
- ✅ Responsive and mobile-friendly
- ✅ Following best practices

## 📞 Need Help?

If something isn't working:
1. Check browser console for errors (F12)
2. Check Laravel logs: `storage/logs/laravel.log`
3. Verify database has users with roles
4. Ensure npm run dev is running
5. Clear all caches

---

**Happy Testing! 🍎**

