/**
 * data.js
 * -------
 * The starting catalog for TechBulk. This is the ONLY place default
 * product data lives. Everything else (shop.js rendering, dashboard
 * edits, localStorage) reads/writes copies of this shape.
 *
 * discountTiers: bulk-quantity price breaks. A tier applies when the
 * quantity in the cart for that product is >= minQty. The HIGHEST
 * qualifying tier wins.
 */

const DEFAULT_PRODUCTS = [
  { id: "p01", name: "Prism 5G Smartphone",        category: "Mobiles",      icon: "📱", price: 9999,  stock: 240, dailyRequirement: 60, enabled: true,
    discountTiers: [{ minQty: 10, pct: 5 }, { minQty: 30, pct: 10 }, { minQty: 75, pct: 15 }] },
  { id: "p02", name: "AeroBook 14\" Laptop",        category: "Computing",   icon: "💻", price: 34999, stock: 90,  dailyRequirement: 20, enabled: true,
    discountTiers: [{ minQty: 5, pct: 5 }, { minQty: 15, pct: 10 }, { minQty: 40, pct: 18 }] },
  { id: "p03", name: "Pulse TWS Earbuds",           category: "Audio",       icon: "🎧", price: 1499,  stock: 500, dailyRequirement: 120, enabled: true,
    discountTiers: [{ minQty: 20, pct: 5 }, { minQty: 50, pct: 12 }, { minQty: 100, pct: 20 }] },
  { id: "p04", name: "Orbit Smartwatch",            category: "Wearables",   icon: "⌚", price: 2499,  stock: 300, dailyRequirement: 70, enabled: true,
    discountTiers: [{ minQty: 15, pct: 6 }, { minQty: 40, pct: 12 }, { minQty: 90, pct: 18 }] },
  { id: "p05", name: "VoltPack 20000mAh Power Bank",category: "Power",       icon: "🔋", price: 899,   stock: 600, dailyRequirement: 150, enabled: true,
    discountTiers: [{ minQty: 25, pct: 5 }, { minQty: 60, pct: 10 }, { minQty: 150, pct: 15 }] },
  { id: "p06", name: "Vista 32\" LED TV",           category: "Home Electronics", icon: "📺", price: 12999, stock: 70, dailyRequirement: 15, enabled: true,
    discountTiers: [{ minQty: 5, pct: 5 }, { minQty: 12, pct: 10 }, { minQty: 25, pct: 16 }] },
  { id: "p07", name: "BoomCube Bluetooth Speaker",  category: "Audio",       icon: "🔊", price: 1299,  stock: 350, dailyRequirement: 80, enabled: true,
    discountTiers: [{ minQty: 20, pct: 5 }, { minQty: 50, pct: 11 }, { minQty: 100, pct: 17 }] },
  { id: "p08", name: "GlideX Wireless Mouse",       category: "Accessories", icon: "🖱️", price: 399,   stock: 700, dailyRequirement: 180, enabled: true,
    discountTiers: [{ minQty: 30, pct: 6 }, { minQty: 80, pct: 12 }, { minQty: 200, pct: 20 }] },
  { id: "p09", name: "ClickForge Mechanical Keyboard", category: "Accessories", icon: "⌨️", price: 1999, stock: 250, dailyRequirement: 55, enabled: true,
    discountTiers: [{ minQty: 15, pct: 5 }, { minQty: 40, pct: 10 }, { minQty: 90, pct: 16 }] },
  { id: "p10", name: "FocusCam HD Webcam",          category: "Accessories", icon: "📷", price: 1599,  stock: 220, dailyRequirement: 45, enabled: true,
    discountTiers: [{ minQty: 15, pct: 5 }, { minQty: 35, pct: 10 }, { minQty: 80, pct: 15 }] },
  { id: "p11", name: "NetLink AX Wi-Fi Router",     category: "Networking",  icon: "📡", price: 1799,  stock: 260, dailyRequirement: 50, enabled: true,
    discountTiers: [{ minQty: 15, pct: 5 }, { minQty: 40, pct: 10 }, { minQty: 90, pct: 15 }] },
  { id: "p12", name: "PureAir HEPA Purifier",       category: "Home Electronics", icon: "🌬️", price: 6499, stock: 110, dailyRequirement: 22, enabled: true,
    discountTiers: [{ minQty: 8, pct: 5 }, { minQty: 20, pct: 10 }, { minQty: 45, pct: 15 }] },
  { id: "p13", name: "RapidBoil Electric Kettle",   category: "Home Electronics", icon: "🫖", price: 899, stock: 400, dailyRequirement: 90, enabled: true,
    discountTiers: [{ minQty: 20, pct: 5 }, { minQty: 50, pct: 10 }, { minQty: 110, pct: 16 }] },
  { id: "p14", name: "BlendPro Mixer Grinder",      category: "Home Electronics", icon: "🧃", price: 2499, stock: 180, dailyRequirement: 35, enabled: true,
    discountTiers: [{ minQty: 12, pct: 5 }, { minQty: 30, pct: 10 }, { minQty: 65, pct: 15 }] },
  { id: "p15", name: "CoolBreeze Table Fan",        category: "Home Electronics", icon: "🌀", price: 1299, stock: 320, dailyRequirement: 70, enabled: true,
    discountTiers: [{ minQty: 20, pct: 5 }, { minQty: 50, pct: 10 }, { minQty: 110, pct: 16 }] },
  { id: "p16", name: "LinkCore USB-C Cable (1m)",   category: "Accessories", icon: "🔌", price: 199,   stock: 900, dailyRequirement: 220, enabled: true,
    discountTiers: [{ minQty: 50, pct: 8 }, { minQty: 120, pct: 15 }, { minQty: 300, pct: 25 }] },
  { id: "p17", name: "PowerStrip 6-Socket Extension Board", category: "Power", icon: "🧯", price: 599, stock: 380, dailyRequirement: 85, enabled: true,
    discountTiers: [{ minQty: 25, pct: 5 }, { minQty: 60, pct: 10 }, { minQty: 130, pct: 16 }] },
  { id: "p18", name: "SlateTab 10\" Tablet",        category: "Computing",   icon: "📲", price: 11999, stock: 130, dailyRequirement: 25, enabled: true,
    discountTiers: [{ minQty: 8, pct: 5 }, { minQty: 20, pct: 10 }, { minQty: 45, pct: 15 }] },
  { id: "p19", name: "GlowMax LED Bulb (9W, pack of 4)", category: "Home Electronics", icon: "💡", price: 149, stock: 1000, dailyRequirement: 260, enabled: true,
    discountTiers: [{ minQty: 60, pct: 8 }, { minQty: 150, pct: 15 }, { minQty: 350, pct: 24 }] },
  { id: "p20", name: "InkFlow All-in-One Printer",  category: "Computing",   icon: "🖨️", price: 8999, stock: 95,  dailyRequirement: 18, enabled: true,
    discountTiers: [{ minQty: 6, pct: 5 }, { minQty: 16, pct: 10 }, { minQty: 35, pct: 15 }] },
];
