# VANGUARD / Luxury Streetwear SPA Showcase

An award-winning, agency-grade UI/UX design showcase of an ultra-premium, cutting-edge e-commerce desktop Single Page Application (SPA) layout for a luxury high-end fashion and streetwear apparel brand.

This project delivers a multi-page interactive design system that retains the signature **3D Interactive Perspective Showcase Mode** globally while allowing seamless page changes, loading transitions, and visual simulators.

---

## 🎨 Creative Direction & Design System

### 1. Color Palette (Editorial Dark Mode)
- **Deep Obsidian (`#08080a`)**: The base background texture mimicking dark studio backdrops.
- **Rich Charcoal (`#121216`)**: Surface base for card layouts and control systems.
- **Matte Black (`#020202`)**: Dense contrast segments for text tags and footer.
- **Minimalist Cream (`#faf8f5`)**: Light editorial text overlays and primary interactive elements.
- **Cyber-Orange Neon (`#ff5100`)**: Sharp focal indicators, indicators, and glow fields.

### 2. Typography Hierarchy
- **Primary Headers**: `Syne` (Google Fonts) – Bold, massive modern sans-serif layouts with letter-spacing contraction.
- **Secondary Headers**: `Cormorant Garamond` (Google Fonts) – Elegant, high-fashion editorial serif styling.
- **Body & Metadata**: `Inter` (Google Fonts) – Minimalist sans-serif text for sizing grid numbers and tech specifications.

---

## ⚡ Key Features

1. **SPA Client Router**: Seamlessly routes requests between views (`#collections`, `#lookbook`, `#labs`, `#product/:id`) without page refreshes, keeping the 3D frame state active.
2. **Atelier Transition Loader**: Animates a full-screen loading veil with a cyber-orange progress bar that increments on every page transition.
3. **Interactive Lookbook Hotspots**: Immersive runway model view featuring pulsing hotspots. Hovering over dots reveals glassmorphic shop cards linked to product pages.
4. **Vanguard Labs Terminal Scanner**: A fabric science interface displaying microscope zooms alongside an interactive NFC scanner that runs terminal outputs verifying ownership keys.
5. **Product Detail Customizer**: A dedicated detail view with sizes, materials accordions, and an **Accent Customizer** toggle to activate glowing orange trims directly on the product model.
6. **3D Perspective Mode**: A toggle switches the site layout from a flat interface into a tilted 3D layout. While tilted, headers, cards, and notification panels elevate on the Z-axis, casting realistic, soft shadows.
7. **Interactive Tilt-Parallax**: Moves the isometric canvas rotation dynamically according to cursor position in the viewport.

---

## 🚀 How to Run Locally

Since the codebase is written in pure vanilla HTML, CSS, and JS, you can run it directly:

### Option A: Direct Open
Simply double-click or drag **`index.html`** into any modern web browser.

### Option B: Local Server (Recommended for correct asset fetches and smooth rendering)
If you have **Node.js** installed, spin up a fast server:
```bash
npx http-server ./
```
Alternatively, if you use **Python**:
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000` (or the port specified) in your browser.
