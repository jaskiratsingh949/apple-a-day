# 🎨 Apple A Day - रंग और फ़ॉन्ट गाइड (हिंदी)

## 📌 त्वरित संदर्भ

### 🎨 मुख्य रंग

```
🟢 हरा (#60b246) - Primary/मुख्य रंग
  └─ कहाँ इस्तेमाल करें: मुख्य बटन, Success, Active Status

🟠 नारंगी (#FFA726) - Secondary/द्वितीयक रंग  
  └─ कहाँ इस्तेमाल करें: Tabs, Warnings, Highlights

🔴 लाल (#E23744) - Alert/चेतावनी रंग
  └─ कहाँ इस्तेमाल करें: Cancel, Delete, Errors

⚫ ग्रे (#686b78) - Text/टेक्स्ट रंग
  └─ कहाँ इस्तेमाल करें: सामान्य टेक्स्ट, विवरण
```

---

## 🔤 फ़ॉन्ट

**मुख्य फ़ॉन्ट**: Inter और Poppins (Modern, Clean Look)

### फ़ॉन्ट वेट (मोटाई)
- **300 (Light)** - हल्का टेक्स्ट
- **400 (Regular)** - सामान्य टेक्स्ट
- **500 (Medium)** - महत्वपूर्ण टेक्स्ट
- **600 (Semibold)** - उप-शीर्षक
- **700 (Bold)** - मुख्य शीर्षक
- **800 (Extrabold)** - बड़े शीर्षक

---

## 🎯 कंपोनेंट गाइड

### बटन (Buttons)

#### ✅ हरा बटन - Primary Action के लिए
```jsx
<button className="btn btn-primary">
  Add to Cart / सबमिट करें
</button>
```
**उदाहरण:** Add to Cart, Submit, Confirm, Order Now

#### 🟠 नारंगी बटन - Secondary Action के लिए
```jsx
<button className="btn btn-secondary">
  View Details / देखें
</button>
```
**उदाहरण:** View More, Learn More, Details

#### 🔴 लाल बटन - Delete/Cancel के लिए
```jsx
<button className="btn btn-danger">
  Cancel / रद्द करें
</button>
```
**उदाहरण:** Delete, Cancel, Remove

---

### बैज (Badges)

#### ✅ Success Badge - सफल/एक्टिव के लिए
```jsx
<span className="badge badge-success">Active</span>
```
**उपयोग:** Active, Delivered, Success, On Time

#### ⚠️ Warning Badge - पेंडिंग/प्रोसेसिंग के लिए
```jsx
<span className="badge badge-warning">Pending</span>
```
**उपयोग:** Pending, Processing, In Progress

#### ❌ Error Badge - रद्द/विफल के लिए
```jsx
<span className="badge badge-error">Cancelled</span>
```
**उपयोग:** Cancelled, Failed, Error, Rejected

---

## 📱 स्क्रीन अनुसार रंग उपयोग

### 🏠 Home Screen (होम स्क्रीन)
- **Category Badges**: हरा बैकग्राउंड (Breakfast, Lunch)
- **Product Cards**: सफ़ेद बैकग्राउंड
- **Add to Cart Button**: हरा
- **Heart Icon (Favorite)**: लाल (जब favorited हो)

### 📦 Orders Screen (ऑर्डर स्क्रीन)
- **Recent Order Tab**: नारंगी (जब active हो)
- **Past Order Tab**: नारंगी (जब active हो)
- **Status "Confirm"**: हरा
- **Status "Cancel"**: लाल
- **Status "Dispatched"**: नारंगी
- **View Button**: सफ़ेद/ग्रे
- **Cancel/Re-Order Button**: हरा

### 📄 Order Summary (ऑर्डर समरी)
- **Order Status**: हरा बैज (Delivered, On Time)
- **Total Amount**: बोल्ड काला टेक्स्ट
- **Payment Method**: नीला icon

### 👤 Profile Screen (प्रोफाइल)
- **Avatar**: ग्रे सर्कल बैकग्राउंड
- **List Items**: सफ़ेद बैकग्राउंड
- **Icons**: ग्रे/काला

---

## 💡 त्वरित टिप्स

### ✅ क्या करें
1. **हरे रंग का उपयोग** सभी primary actions के लिए करें
2. **नारंगी रंग** highlights और tabs के लिए
3. **लाल रंग** सिर्फ delete/cancel के लिए
4. **Consistent border radius** रखें (8px छोटे के लिए, 16px बड़े के लिए)
5. **White background** cards के लिए

### ❌ क्या न करें
1. Primary action के लिए लाल रंग का उपयोग न करें
2. बहुत सारे रंग एक साथ न मिलाएं
3. Brand colors को बिना कारण change न करें
4. Hover states को न भूलें
5. Mobile responsiveness को ignore न करें

---

## 🔧 कैसे लागू करें

### Tailwind Classes में
```jsx
// Primary Button
className="bg-brand-green text-white font-medium rounded-lg px-6 py-3 hover:bg-green-600"

// Success Badge
className="badge badge-success"

// Card
className="card bg-white shadow-sm"
```

### DaisyUI Components में
```jsx
// Automatically सही रंग आएगा
<button className="btn btn-primary">Click Me</button>
<span className="badge badge-success">Active</span>
```

---

## 🚀 Assets को Rebuild कैसे करें

### Step 1: Dependencies Install करें (अगर नहीं किया)
```bash
npm install
```

### Step 2: Assets Build करें
```bash
# Development के लिए (changes देखने के लिए)
npm run dev

# Production के लिए (final build)
npm run build
```

### Step 3: Cache Clear करें
```bash
php artisan config:clear
php artisan cache:clear
php artisan view:clear
```

### Step 4: Browser में देखें
```
http://localhost:8000
```
**Note:** Hard refresh करें (Ctrl + F5) अगर changes नहीं दिख रहे

---

## 📋 Checklist

- [ ] `npm install` run किया
- [ ] `npm run build` run किया
- [ ] Cache clear किया
- [ ] Browser में hard refresh किया (Ctrl + F5)
- [ ] सभी pages पर colors check किए
- [ ] सभी buttons proper color में हैं
- [ ] Badges सही रंग में हैं
- [ ] Font consistently लग रहा है

---

## 🎨 रंग और उनके मतलब

| रंग | मतलब | कब उपयोग करें |
|-----|-------|---------------|
| 🟢 हरा | Trust, Freshness, Health | Primary actions, Success |
| 🟠 नारंगी | Energy, Warmth | Highlights, Warnings |
| 🔴 लाल | Urgency, Importance | Errors, Cancel |
| ⚫ ग्रे | Professional, Neutral | Text, Disabled |

---

## ❓ समस्या का समाधान (Troubleshooting)

### अगर रंग नहीं बदल रहे:
1. `npm run build` फिर से चलाएं
2. Browser cache clear करें (Ctrl + Shift + Delete)
3. Hard refresh करें (Ctrl + F5)
4. Terminal में कोई error तो नहीं check करें

### अगर font नहीं बदल रहा:
1. Internet connection check करें (Google Fonts के लिए)
2. `npm run build` फिर से चलाएं
3. Browser DevTools में font check करें

---

## 📞 संपर्क और सहायता

अगर कोई समस्या हो तो:
1. `DESIGN_SYSTEM.md` फाइल देखें (English में विस्तृत गाइड)
2. Terminal में errors check करें
3. Browser Console में errors देखें (F12 press करें)

---

**अंतिम अपडेट**: 12 नवंबर 2025
**संस्करण**: 1.0.0

---

## 🎉 मुख्य बिंदु याद रखें

1. **हरा (#60b246)** = Main Color = Primary Buttons
2. **नारंगी (#FFA726)** = Highlight Color = Tabs, Warnings
3. **लाल (#E23744)** = Alert Color = Cancel, Delete
4. **Font** = Inter & Poppins = Modern Look
5. **हमेशा `npm run build` करें** changes के बाद

---

**यह गाइड आपकी मदद के लिए है। सभी रंग और fonts अब consistent होंगे!** 🎨✨

