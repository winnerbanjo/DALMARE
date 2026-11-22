# DALMARE — Luxury High-Fashion E-Commerce Frontend

An ultra-luxury, editorial e-commerce frontend recreation and expansion of the **DALMARE** debut collection.

---

## 💎 Features & Fidelity

- **Exact UI Reproduction**:
  - **Header**: Fixed, transparent-to-dark glass navigation with `SHOP`, `COLLECTION`, `THE BRAND`, grand serif `DALMARE` wordmark, and action icons (Search, Cart with live count badge, and Hamburger menu).
  - **Hero Section**: Deep mahogany studio backdrop (`#25120B`), the runway model in black military frogged uniform with sunglasses holding the yellow Dalmare bag, high-fashion serif typography (`DALMARE SIGNATURE`), uppercase subheaders, and the crisp white outlined `EXPLORE COLLECTION` CTA.
  - **The Signature Section**: Warm alabaster/cream background (`#F6F1ED`), `THE SIGNATURE` tracked title, the 3 studded bags (Yellow Ochre, Noir Black, Cognac Suede), dynamic color selection, `DALMARE SIGNATURE` title, `₦300,000` pricing, and dark outline CTA.
- **Interactive Luxury Capabilities**:
  - **Slide-out Cart / Bag Drawer**: Add to bag, quantity controls, dynamic price calculation, item removal, free shipping unlock status bar, and checkout CTA.
  - **Live Multi-Currency Switcher**: Toggle between `NGN (₦)`, `USD ($)`, `EUR (€)`, and `GBP (£)` with real-time recalculation across the entire interface.
  - **Interactive Colorway Selector**: Click any bag or swatch to update the active item, stock badge, and specs.
  - **Quick View / Atelier Specs Modal**: High-resolution zoom, dimensions (24.5cm x 15cm x 7cm), hardware specs, and direct cart trigger.
  - **Full-Screen Search Drawer**: Curated archive search with trending query tags.
  - **Mobile Off-Canvas Navigation Drawer**: Fully responsive on iPhones, Androids, tablets, and desktops.
  - **Editorial Lookbook**: Chapter I featuring editorial runway photography.
  - **Atelier Craftsmanship Section**: Behind-the-scenes photography of Florence artisans hand-stitching suede and setting solid brass hardware.
  - **VIP Salon Drop Newsletter**: Confidential invitations signup.
  - **Flagship Boutique Directory**: Lagos (Victoria Island), London (Mayfair), Paris (Rue du Faubourg Saint-Honoré), Milan (Via Montenapoleone).

---

## 🚀 How to Run

### Method 1: Instant Local Preview (Zero Install)
Simply double click `index.html` in your file explorer to open it directly in Safari, Chrome, Edge, or Firefox.

### Method 2: Python Local Server
```bash
python3 -m http.server 3000
```
Then navigate to `http://localhost:3000` in your browser.

### Method 3: Node / npm
```bash
npm start
```

---

## 📁 File Structure

```
dalmare/
├── index.html                   # Primary HTML5 luxury boutique homepage
├── package.json                 # Project configuration & start scripts
├── README.md                    # Documentation & setup guide
├── assets/
│   ├── css/
│   │   └── style.css            # Custom luxury styling, typography, animations
│   ├── js/
│   │   └── main.js              # State management, cart drawer, currency switcher
│   └── images/
│       ├── hero-full.png        # Full hero backdrop asset
│       ├── hero-model.png       # Model with yellow signature bag
│       ├── bags-trio.png        # The three signature bags together
│       ├── bag-yellow.png       # Ochre Saffron studded bag
│       ├── bag-black.png        # Noir Obsidian studded bag
│       ├── bag-cognac.png       # Cognac Terracotta studded bag
│       ├── lookbook-model.jpg   # Editorial runway lookbook photograph
│       └── atelier-craft.jpg    # Artisan suede hand-stitching photograph
```

---

## 🎨 Design System

- **Colors**:
  - Primary Dark: `#25120B` (Rich Espresso Mahogany)
  - Hero Deep: `#170A05`
  - Alabaster Cream: `#F6F1ED` / `#FAF7F4`
  - Signature Gold: `#C6811A` / `#DFB15B`
  - Noir Obsidian: `#111111`
  - Cognac Terracotta: `#6D330E`
- **Typography**:
  - Display & Headings: `Cormorant Garamond` (Google Fonts)
  - Branding: `Cinzel` / `Cormorant Garamond` (Uppercase, wide letter-spacing: `0.25em` - `0.35em`)
  - Subheaders & UI: `Montserrat` (Clean geometric sans-serif, letter-spacing: `0.22em`)
