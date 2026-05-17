# Void Emerald KDS Theme & Design System Specification

Use this specification to transform any page or component into the exact same ultra-premium, cinematic dark-mode **"Void Emerald"** aesthetic used in the Magnet KDS Admin Console.

---

## 🖤 Design Philosophy
* **Pure Darkness**: Solid Pitch-black background (`#000000` / `#030303`) with dark glassmorphic cards.
* **Vibrant Emerald Accents**: High-contrast, glowing emerald green (`#10b829`) serves as the single active color accent. No cheap gold, red, or basic blues.
* **Strict Minimalist Typography**: High-contrast white titles paired with ultra-wide spaced muted subheadings (`tracking-widest`, `uppercase`).
* **Zero Emojis**: Emojis are strictly banned. Use clean, high-end vector icons (e.g. Lucide) or styled CSS elements instead.
* **Micro-interactions**: Everything feels alive with subtle glowing rings, smooth transition hover effects, pulsing ping dots, and satisfying SVG draw completion animations.

---

## 🎨 Color Palette & CSS Variables

Ensure these core variables are defined at the root of your stylesheet:

```css
:root {
  --bg-primary: #030303;          /* Dark deep void */
  --bg-secondary: #09090b;        /* Card backgrounds */
  --border-muted: #09090b;        /* Border dividers */
  --border-glow: #18181b;         /* Focused card borders */
  
  --accent-emerald: #10b829;      /* Glowing vibrant emerald */
  --accent-emerald-dim: rgba(16, 184, 41, 0.1);
  --accent-emerald-border: rgba(16, 184, 41, 0.3);
  
  --text-primary: #ffffff;        /* Pure white for major data */
  --text-secondary: #a1a1aa;      /* Zinc-400 for subtext */
  --text-muted: #52525b;          /* Zinc-600 for silent tags */
}
```

---

## 🧱 Component Blueprint Libraries

### 1. 📦 Tactile Quantity Checklist (No HTML Checkboxes)
Instead of standard form inputs, use a custom tactile square badge that acts as both a quantity indicator and a checkbox toggle.

```javascript
/* React Structure */
<div className={`chef-checkbox flex items-center gap-4 ${isItemChecked ? 'checked-item' : ''}`}>
  {isItemChecked ? (
    <div className="w-8 h-8 rounded-lg bg-emerald-500 border border-emerald-500 flex items-center justify-center shrink-0 text-zinc-950 font-bold transition-all">
      <Check size={14} strokeWidth={3} />
    </div>
  ) : (
    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-400 font-bold text-[10px] transition-all">
      2x
    </div>
  )}
  <div className="flex-1 flex justify-between items-center">
    <p className="text-xs font-bold text-white uppercase tracking-tight">Dish Name</p>
    <span className="text-xs font-bold text-white block">₹598</span>
  </div>
</div>
```

```css
/* CSS Checklist Styles */
.chef-checkbox {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
}

.chef-checkbox:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.chef-checkbox.checked-item p {
  text-decoration: line-through;
  opacity: 0.4;
}
```

---

### 2. 📏 Centered Timeline Stepper
A horizontal progress indicator with mathematically centered labels and dynamic active fill.

```css
.stepper-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  width: 100%;
  padding: 20px 0;
}

.stepper-line-bg {
  position: absolute;
  top: 36px;
  left: 16px;
  right: 16px;
  height: 2px;
  background: #18181b;
  z-index: 1;
}

.stepper-line-fill {
  position: absolute;
  top: 36px;
  left: 16px;
  height: 2px;
  background: #10b829;
  z-index: 2;
  transition: width 0.4s ease;
}

.step-node {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #030303;
  border: 2px solid #18181b;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #52525b;
  transition: all 0.3s ease;
}

.step-node.completed {
  border-color: #10b829;
  background: #10b829;
  color: #030303;
}

.step-node.active {
  border-color: #10b829;
  color: #10b829;
  box-shadow: 0 0 12px rgba(16, 184, 41, 0.25);
}

.step-label {
  text-align: center;
  white-space: nowrap;
}
```

---

### 3. 🟢 SVG Drawing Success Checkmark Animation
A high-contrast overlay drawing animation triggered on complete/archive operations.

```javascript
/* React Success Overlay */
<div className="absolute inset-0 bg-zinc-950/95 z-50 flex flex-col items-center justify-center rounded-2xl backdrop-blur-md transition-all duration-300">
  <div className="success-checkmark-wrapper">
    <svg className="checkmark-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
      <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
      <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
    </svg>
  </div>
  <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400 mt-6 tracking-widest">
    Action Completed!
  </p>
</div>
```

```css
/* drawing strokes keyframes */
.success-checkmark-wrapper {
  width: 80px;
  height: 80px;
}

.checkmark-svg {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: block;
  stroke-width: 3;
  stroke: #10b829;
  stroke-miterlimit: 10;
  box-shadow: inset 0 0 0 #10b829;
  animation: fill-green .4s ease-in-out .4s forwards, scale-up .3s ease-in-out .9s both;
}

.checkmark-circle {
  stroke-dasharray: 166;
  stroke-dashoffset: 166;
  stroke-width: 3;
  stroke-miterlimit: 10;
  stroke: #10b829;
  fill: none;
  animation: stroke-anim .6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
}

.checkmark-check {
  transform-origin: 50% 50%;
  stroke-dasharray: 48;
  stroke-dashoffset: 48;
  stroke-width: 3;
  stroke: #141414;
  animation: stroke-anim .3s cubic-bezier(0.65, 0, 0.45, 1) .8s forwards;
}

@keyframes stroke-anim { 100% { stroke-dashoffset: 0; } }
@keyframes fill-green { 100% { box-shadow: inset 0 0 0 40px #10b829; } }
@keyframes scale-up {
  0%, 100% { transform: none; }
  50% { transform: scale3d(1.1, 1.1, 1); }
}
```

---

### 4. 💫 Pulsing Live Status Ping
A glowing micro-pulse animation to denote live updates or waiting states.

```javascript
/* React Pulse Component */
<div className="relative flex items-center justify-center">
  <span className="absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
</div>
```
