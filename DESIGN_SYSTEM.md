# 🎨 Apple A Day - Design System

## 📐 Overview
This document defines the consistent design language for Apple A Day food ordering platform, matching the Figma designs provided.

---

## 🎨 Color Palette

### Primary Colors
```css
--brand-green: #60b246      /* Main brand color - used for primary buttons, success states */
--brand-orange: #FFA726     /* Secondary highlights - tabs, warnings, accents */
--brand-red: #E23744        /* Alerts and errors - cancel, delete actions */
--brand-gray: #686b78       /* Body text and secondary information */
--brand-light-gray: #f5f5f5 /* Background and subtle elements */
```

### Usage Guidelines

#### Green (#60b246) - Primary
✅ **Use for:**
- Primary action buttons (Add to Cart, Submit, Confirm)
- Success states (Order Delivered, Payment Success)
- Active states and selections
- "On Time" badges
- Category badges (Breakfast, Lunch, etc.)

❌ **Don't use for:**
- Error messages
- Cancellation actions
- Disabled states

#### Orange (#FFA726) - Secondary
✅ **Use for:**
- Tab selections (Past Order tab)
- Warning states
- Featured items
- Special offers
- Secondary buttons

❌ **Don't use for:**
- Primary actions
- Error messages

#### Red (#E23744) - Accent/Alert
✅ **Use for:**
- Error states
- Cancel/Delete buttons
- Critical alerts
- "Cancel" status badges
- Destructive actions

❌ **Don't use for:**
- Success messages
- Primary navigation

#### Gray (#686b78) - Text
✅ **Use for:**
- Body text
- Secondary information
- Placeholders
- Disabled text
- Subtitles

---

## 🔤 Typography

### Font Families
```css
Primary: 'Inter'
Secondary: 'Poppins'
Fallback: system-ui, -apple-system, sans-serif
```

### Font Weights
- **Light (300)** - Subtle text, disclaimers
- **Regular (400)** - Body text, descriptions
- **Medium (500)** - Emphasized text, labels
- **Semibold (600)** - Subheadings, button text
- **Bold (700)** - Headings, important information
- **Extrabold (800)** - Hero text, main titles

### Text Hierarchy
```css
h1 - 2xl/3xl, font-bold, text-gray-900     /* Page titles */
h2 - xl/2xl, font-semibold, text-gray-800   /* Section headers */
h3 - lg/xl, font-semibold, text-gray-800    /* Card titles */
h4 - base/lg, font-medium, text-gray-700    /* Sub-sections */
Body - base, font-normal, text-brand-gray    /* Regular content */
Small - sm, font-normal, text-gray-600       /* Secondary info */
Tiny - xs, font-normal, text-gray-500        /* Meta information */
```

---

## 🎯 Component Styles

### Buttons

#### Primary Button
```jsx
<button className="btn btn-primary">
  Add to Cart
</button>
```
- Background: `brand-green` (#60b246)
- Text: White
- Hover: Darker green (#48a234)
- Border radius: 8px (rounded-lg)
- Padding: 12px 24px

#### Secondary Button
```jsx
<button className="btn btn-secondary">
  View Details
</button>
```
- Background: `brand-orange` (#FFA726)
- Text: White
- Hover: Darker orange (#FF9800)

#### Danger Button
```jsx
<button className="btn btn-danger">
  Cancel Order
</button>
```
- Background: `brand-red` (#E23744)
- Text: White
- Hover: Darker red (#d32f2f)

### Badges

#### Success Badge
```jsx
<span className="badge badge-success">Active</span>
```
- Background: Light green (#e8f5e9)
- Text: `brand-green`
- Font weight: 500 (medium)

#### Warning Badge
```jsx
<span className="badge badge-warning">Pending</span>
```
- Background: Light orange (#fff3e0)
- Text: `brand-orange`

#### Error Badge
```jsx
<span className="badge badge-error">Cancelled</span>
```
- Background: Light red (#ffebee)
- Text: `brand-red`

### Cards
```jsx
<div className="card">
  {/* Content */}
</div>
```
- Background: White
- Border radius: 16px (rounded-2xl)
- Shadow: Subtle (shadow-sm)
- Hover: Enhanced shadow (shadow-md)
- Transition: All 200ms

### Inputs
```jsx
<input className="input input-bordered" />
```
- Border: Light gray (#e5e7eb)
- Focus border: `brand-green`
- Focus ring: `brand-green`
- Border radius: 8px (rounded-lg)
- Padding: 12px 16px

---

## 📱 Screen-Specific Styles

### Order Summary Screen
- **Header**: Bold, large text (text-2xl)
- **Order ID**: Medium weight, gray text
- **Status badges**: Use appropriate color (green for delivered, orange for pending)
- **Price**: Bold, prominent (text-xl)
- **Buttons**: Full width on mobile, auto on desktop

### Orders List Screen
- **Tabs**: Orange for active, gray for inactive
- **Status**: Color-coded badges
- **Action buttons**: Green for primary (Re-Order), white/gray for secondary (View)

### Home/Products Screen
- **Category badges**: Green background with white text
- **Product cards**: White background, subtle shadow
- **Price**: Bold, prominent
- **Heart icon**: Outline for unfavorited, filled red for favorited

### Profile Screen
- **Avatar**: Circular, neutral gray background
- **List items**: White background, chevron icon on right
- **Sections**: Gray headers, white items

---

## 🎭 States

### Hover States
- Buttons: Darken by 10%
- Cards: Increase shadow
- Links: Underline or color change

### Active States
- Buttons: Scale down slightly (transform: scale(0.98))
- Tabs: Orange underline/background
- Menu items: Green background/text

### Disabled States
- Opacity: 50%
- Cursor: not-allowed
- Gray out completely

### Loading States
- Show spinner in `brand-green`
- Disable interactions
- Optional skeleton screens

---

## 📏 Spacing

### Consistent Spacing Scale
```css
xs: 4px    (gap-1)
sm: 8px    (gap-2)
md: 16px   (gap-4)
lg: 24px   (gap-6)
xl: 32px   (gap-8)
2xl: 48px  (gap-12)
```

### Component Spacing
- **Card padding**: 16px (p-4)
- **Button padding**: 12px 24px (px-6 py-3)
- **Section margins**: 24px (my-6)
- **List item spacing**: 12px (space-y-3)

---

## 🌟 Best Practices

### DO ✅
- Use `brand-green` for all primary actions
- Maintain consistent border radius (8px for small, 16px for large)
- Use white backgrounds for content cards
- Keep text hierarchy consistent
- Use appropriate color for each action type
- Test colors for accessibility (WCAG AA minimum)

### DON'T ❌
- Mix different button styles for same action level
- Use red for non-destructive actions
- Override brand colors without reason
- Use too many colors on one screen
- Forget hover and active states
- Ignore mobile responsiveness

---

## 🔧 Implementation

### In Tailwind Classes
```jsx
// Primary button
className="bg-brand-green hover:bg-green-600 text-white font-medium rounded-lg px-6 py-3"

// Success badge
className="bg-green-100 text-brand-green font-medium px-3 py-1 rounded-full"

// Card
className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-4"
```

### In DaisyUI Components
```jsx
// Automatically inherits theme
<button className="btn btn-primary">Click Me</button>
<div className="badge badge-success">Active</div>
<input className="input input-bordered" />
```

---

## 📦 Theme Configuration

The theme is configured in `tailwind.config.js`:

```javascript
daisyui: {
  themes: [{
    appleaday: {
      primary: '#60b246',      // Green
      secondary: '#FFA726',    // Orange
      accent: '#E23744',       // Red
      neutral: '#686b78',      // Gray
      'base-100': '#ffffff',   // White
      success: '#60b246',
      warning: '#FFA726',
      error: '#E23744',
    }
  }]
}
```

---

## 🎨 Color Psychology

- **Green**: Trust, freshness, health, success - perfect for food ordering
- **Orange**: Energy, enthusiasm, warmth - great for highlights
- **Red**: Urgency, importance, passion - ideal for alerts
- **Gray**: Professional, neutral, sophisticated - best for text

---

**Last Updated**: November 12, 2025
**Version**: 1.0.0

