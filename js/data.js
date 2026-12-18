/**
 * E-Pliances — Authentic Philippine Appliances Catalog (15 Real IRL SKUs in PHP)
 * Complete Shopee Mall / Lazada LazMall / Abenson-grade metadata:
 * local studio PNGs, star ratings, sold counts, variants, PH electrical specs,
 * DOE energy labels, what's in the box, verified Filipino buyer reviews, and vouchers.
 */

import { EXTRA_APPLIANCES } from './catalog-extra.js';

export const CATEGORIES = [
  'All Appliances',
  'Refrigeration',
  'Laundry',
  'Cooling & Air Quality',
  'Large Cooking Appliances',
  'Small Kitchen Electrics',
  'Home Entertainment & Care'
];

export const CATEGORY_META = {
  'Refrigeration': {
    icon: '❄️',
    tagline: 'Inverter Two-Door, Bottom Freezer, Side-by-Side & Chest Freezers'
  },
  'Laundry': {
    icon: '🫧',
    tagline: 'AI Front-Load & Top-Load Inverter Washers, Dryers, Twin-Tubs & Irons'
  },
  'Cooling & Air Quality': {
    icon: '🌬️',
    tagline: 'Full DC Split & Window Inverter Aircons, Fans, Coolers & Dehumidifiers'
  },
  'Large Cooking Appliances': {
    icon: '🔥',
    tagline: '50cm–90cm Gas & Electric Cooking Ranges, Built-In Hobs & Range Hoods'
  },
  'Small Kitchen Electrics': {
    icon: '🍳',
    tagline: 'Rice Cookers, Air Fryers, Inverter Microwaves, Kettles, Toasters & Blenders'
  },
  'Home Entertainment & Care': {
    icon: '📺',
    tagline: '4K QLED Smart TVs, Dolby Atmos Soundbars, Vacuums, AVRs, UPS & Surge Guards'
  }
};

export const DELIVERY_METHODS = [
  {
    id: 'STANDARD',
    label: 'Standard Delivery',
    badge: 'FREE ₱5k+',
    etaNote: 'Regional PH courier ETA',
    flatFee: null,
    description: 'Free shipping on ₱5,000+ subtotals; otherwise standard regional PH courier fee.'
  },
  {
    id: 'EXPRESS',
    label: 'Express Priority Delivery',
    badge: '₱350',
    etaNote: 'Same-day / Next business day',
    flatFee: 350,
    description: 'Dedicated E-Pliances appliance van dispatch with live SMS arrival window.'
  },
  {
    id: 'PICKUP',
    label: 'Showroom Store Pickup',
    badge: 'FREE',
    etaNote: 'Ready in 2 hours',
    flatFee: 0,
    description: 'Inspect and test your appliance live at any E-Pliances Philippine showroom.'
  }
];

export const PICKUP_BRANCHES = [
  'E-Pliances Makati Flagship — Ayala Ave., Makati City',
  'E-Pliances Quezon City Hub — North EDSA, Quezon City',
  'E-Pliances Cebu Showroom — Cebu IT Park, Cebu City',
  'E-Pliances Davao Depot — Lanang, Davao City'
];

export const SHIPPING_REGIONS = [
  { id: 'ncr', label: 'Metro Manila (NCR)', eta: '1–2 business days', baseFee: 150, installAvailable: true },
  { id: 'luzon', label: 'Greater Luzon (Cavite, Laguna, Bulacan, Pampanga, etc.)', eta: '2–4 business days', baseFee: 220, installAvailable: true },
  { id: 'visayas', label: 'Visayas (Cebu, Iloilo, Bacolod, Bohol, etc.)', eta: '4–6 business days', baseFee: 290, installAvailable: true },
  { id: 'mindanao', label: 'Mindanao (Davao, CDO, GenSan, Zamboanga, etc.)', eta: '5–8 business days', baseFee: 350, installAvailable: false }
];

export const HERO_CAROUSEL_SLIDES = [
  {
    id: 'slide-cooling',
    eyebrow: 'E-PLIANCES COOLING SHOWROOM · 5-STAR INVERTERS',
    badge: '-14% OFF',
    headline: 'Smart Inverter Cooling. Cut Up to 60% Off Electric Bills.',
    copy: 'Upgrade your home with whisper-quiet Full DC Split & Dual Inverter Aircons from Carrier & LG. Earn up to 360 E-Bulsa points plus stackable E-Pliances vouchers.',
    primaryCta: { label: 'Inspect Carrier 1.5HP', action: 'quickview', target: 'ep-carrier-split-15hp' },
    secondaryCta: { label: 'Shop Cooling (17)', action: 'category', target: 'Cooling & Air Quality' },
    theme: 'midnight-frost',
    featuredProducts: [
      { id: 'ep-carrier-split-15hp', label: 'Carrier 1.5HP Split', tag: 'Best Seller', price: 36000, image: 'assets/products/split-aircon.png' },
      { id: 'ep-lg-winac-10hp', label: 'LG 1.0HP ThinQ', tag: 'Dual Inverter', price: 19800, image: 'assets/products/window-aircon.png' }
    ],
    perks: ['5-Star DOE CSPF Rated', 'Authorized PH Install Ready', 'Free Shipping ₱5,000+']
  },
  {
    id: 'slide-welcome',
    eyebrow: 'E-PLIANCES × E-BULSA · NEW MEMBER PACK',
    badge: 'FREE ₱1,500+ PACK',
    headline: 'Unlock 3 Free E-Pliances Vouchers + 100 Bonus Points.',
    copy: 'Create your free linked E-Bulsa account at E-Pliances and instantly receive WELCOME300, WELCOME1000, FREESHIPNEW, plus 100 spendable points.',
    primaryCta: { label: 'Create Free Account', action: 'signup', target: 'signup' },
    secondaryCta: { label: 'Explore Member Perks', action: 'membership', target: 'vouchers' },
    theme: 'midnight-champagne',
    featuredProducts: [
      { id: 'ep-panasonic-dryer-105', label: 'Panasonic Heat Pump', tag: 'Flagship Pick', price: 44900, image: 'assets/products/heatpump-dryer.png' },
      { id: 'ep-lg-frontload-85', label: 'LG 8.5kg AI DD™', tag: 'Top Rated', price: 28500, image: 'assets/products/frontload-washer.png' }
    ],
    perks: ['3 Auto-Credited Vouchers', '+100 Bonus Points (₱100)', 'Starter → Plus → Volt Tiers']
  },
  {
    id: 'slide-refs',
    eyebrow: 'E-PLIANCES KITCHEN & REFRIGERATION',
    badge: '-15% OFF',
    headline: 'Keep Every Harvest Fresh with 5-Star Inverter Refs.',
    copy: 'Engineered for Philippine kitchens — explore matte-black 20 cu.ft. Side-by-Side refrigerators and No-Frost family inverters from LG, Fujidenzo & Condura.',
    primaryCta: { label: 'Inspect LG 20 cu.ft. Ref', action: 'quickview', target: 'ep-lg-sbs-ref-20' },
    secondaryCta: { label: 'Shop Refrigeration (17)', action: 'category', target: 'Refrigeration' },
    theme: 'midnight-evergreen',
    featuredProducts: [
      { id: 'ep-lg-sbs-ref-20', label: 'LG 20 cu.ft. SBS', tag: 'Matte Black', price: 42250, image: 'assets/products/side-by-side-ref.png' },
      { id: 'ep-fujidenzo-ref-105', label: 'Fujidenzo 10.5 cu.ft.', tag: '5-Star DOE', price: 22000, image: 'assets/products/twodoor-ref.png' }
    ],
    perks: ['10–20 Yr Compressor Warranty', 'Stackable INVERTER500', 'Atomic E-Bulsa Checkout']
  },
  {
    id: 'slide-cinema',
    eyebrow: 'E-PLIANCES HOME ENTERTAINMENT STUDIO',
    badge: '-18% OFF',
    headline: 'Bring True 4K QLED & Dolby Atmos Home.',
    copy: 'Pair bezel-less 55"–75" 4K Google Smart TVs from TCL, Sony & LG with wireless Dolby Atmos soundbars, backed by official Philippine warranties.',
    primaryCta: { label: 'Inspect Dolby Soundbar', action: 'quickview', target: 'ep-samsung-soundbar-q600' },
    secondaryCta: { label: 'Shop Entertainment (17)', action: 'category', target: 'Home Entertainment & Care' },
    theme: 'midnight-sapphire',
    featuredProducts: [
      { id: 'ep-tcl-tv-55uhd', label: 'TCL 55" 4K QLED', tag: '4K HDR10+', price: 32000, image: 'assets/products/smart-tv.png' },
      { id: 'ep-samsung-soundbar-q600', label: 'Samsung 3.1.2ch Atmos', tag: 'Flash Deal', price: 13990, image: 'assets/products/soundbar.png' }
    ],
    perks: ['4K QLED & Dolby Atmos', 'Earn Up to 320 E-Bulsa Pts', '7-Day Showroom Replacement']
  }
];

export const STORE_VOUCHERS = [
  // ---- New Member Welcome Gift Pack (auto-granted on Create Account) ----
  {
    code: 'WELCOME300',
    title: '₱300 OFF',
    subtitle: 'New Member Gift · Min. spend ₱1,500',
    discount: 300,
    type: 'FIXED',
    minSpend: 1500,
    inverterOnly: false,
    minTier: null,
    isWelcomeGift: true,
    oneTimeUse: true,
    tag: 'Welcome Gift'
  },
  {
    code: 'WELCOME1000',
    title: '₱1,000 OFF',
    subtitle: 'First Major Appliance · Min. spend ₱15,000',
    discount: 1000,
    type: 'FIXED',
    minSpend: 15000,
    inverterOnly: false,
    minTier: null,
    isWelcomeGift: true,
    oneTimeUse: true,
    tag: 'Welcome Gift'
  },
  {
    code: 'FREESHIPNEW',
    title: 'FREE SHIPPING',
    subtitle: 'Waives up to ₱350 Standard/Express Fee · Min. ₱500',
    discount: 350,
    type: 'SHIPPING',
    minSpend: 500,
    inverterOnly: false,
    minTier: null,
    isWelcomeGift: true,
    oneTimeUse: true,
    tag: 'Free Delivery'
  },
  // ---- Public Storefront Mall Vouchers ----
  {
    code: 'EPFLASH200',
    title: '₱200 OFF',
    subtitle: 'Min. spend ₱3,000 · All Appliances',
    discount: 200,
    type: 'FIXED',
    minSpend: 3000,
    inverterOnly: false,
    minTier: null,
    isWelcomeGift: false,
    oneTimeUse: false,
    tag: 'Mall Voucher'
  },
  {
    code: 'INVERTER500',
    title: '₱500 OFF',
    subtitle: 'Min. spend ₱15,000 · Cart w/ Inverter Unit',
    discount: 500,
    type: 'FIXED',
    minSpend: 15000,
    inverterOnly: true,
    minTier: null,
    isWelcomeGift: false,
    oneTimeUse: false,
    tag: 'Eco Inverter'
  },
  {
    code: 'MEGABULSA1000',
    title: '₱1,000 OFF',
    subtitle: 'Min. spend ₱30,000 · Major Appliances',
    discount: 1000,
    type: 'FIXED',
    minSpend: 30000,
    inverterOnly: false,
    minTier: null,
    isWelcomeGift: false,
    oneTimeUse: false,
    tag: 'Mega Deal'
  },
  // ---- Tier-Exclusive E-Bulsa Membership Vouchers ----
  {
    code: 'PLUS1200',
    title: '₱1,200 OFF',
    subtitle: 'Plus & Volt Members Only · Min. spend ₱20,000',
    discount: 1200,
    type: 'FIXED',
    minSpend: 20000,
    inverterOnly: false,
    minTier: 'Plus',
    isWelcomeGift: false,
    oneTimeUse: false,
    tag: 'Plus Exclusive'
  },
  {
    code: 'VOLT2500',
    title: '₱2,500 OFF',
    subtitle: 'Volt VIP Exclusive · Min. spend ₱35,000',
    discount: 2500,
    type: 'FIXED',
    minSpend: 35000,
    inverterOnly: false,
    minTier: 'Volt',
    isWelcomeGift: false,
    oneTimeUse: false,
    tag: 'Volt VIP'
  }
];

export const WELCOME_VOUCHER_CODES = STORE_VOUCHERS.filter((v) => v.isWelcomeGift).map((v) => v.code);
export const WELCOME_BONUS_POINTS = 100;

export const APPLIANCES = [
  // ---- Sub-threshold (< ₱1,000) items ----
  {
    id: 'ep-omni-surge-6g',
    name: 'Omni 6-Gang Surge Protector Extension Cord (3m)',
    brand: 'Omni',
    model: 'WED-360-PK',
    category: 'Home Entertainment & Care',
    image: 'assets/products/surge-protector.png',
    price: 450,
    originalPrice: null,
    discountPercent: 0,
    isInverter: false,
    energySaver: false,
    flashDeal: false,
    inStock: true,
    stockCount: 48,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 612,
    soldCount: 4820,
    doeRating: 'PS Certified (DTI)',
    voltageSpec: '250V~ / 10A / 2500W',
    dimensions: '34 × 7.5 × 3.2 cm · 0.65 kg',
    warranty: '1-Year Replacement Warranty',
    variants: [
      { id: 'v-3m', label: '3m Cord · White', priceDelta: 0 },
      { id: 'v-5m', label: '5m Heavy-Duty · White', priceDelta: 140 }
    ],
    shortSpecs: ['2500W Max Load', 'Individual Switches', '3m Royal Cord'],
    inTheBox: [
      '1× Omni WED-360-PK 6-Gang Extension Cord',
      '1× Integrated 3.0m Royal Cord (#16 AWG) w/ Grounded Plug',
      '1× Warranty & Safety Leaflet'
    ],
    fullSpecs: {
      'Rated Capacity': '2500W / 10A / 250V~ (60Hz)',
      'Outlets': '6 Universal Outlets with Child Safety Shutters',
      'Surge Protection': 'MOV Spike Suppression + Built-In Circuit Breaker',
      'Switches': '6 Individual Illuminated Power Switches',
      'Enclosure': '94V-0 Fire-Retardant Polycarbonate Housing',
      'Cord Length': '3.0 meters Heavy-Duty Copper Wiring',
      'Certification': 'DTI BPS PS Mark Licensed'
    },
    reviews: [
      { buyer: 'Mark D.', location: 'Quezon City', rating: 5, date: '2 days ago', comment: 'Legit Omni! Makapal yung cord at tight yung grip sa sockets, hindi maluwag kahit mabigat yung laptop brick.' },
      { buyer: 'Clarissa V.', location: 'Cebu City', rating: 5, date: '1 week ago', comment: 'Love the individual switches for my TV, router, and soundbar. Fast shipping and well bubble-wrapped.' }
    ],
    description: 'Heavy-duty Philippine household surge protector with rigid brass internal busbars, flame-retardant housing, and individual illuminated switches for TVs, PCs, and home office gear.'
  },
  {
    id: 'ep-hanabishi-kettle-17',
    name: 'Hanabishi 1.7L Stainless Steel Electric Kettle',
    brand: 'Hanabishi',
    model: 'HWK-112SS',
    category: 'Small Kitchen Electrics',
    image: 'assets/products/electric-kettle.png',
    price: 790,
    originalPrice: 890,
    discountPercent: 11,
    isInverter: false,
    energySaver: false,
    flashDeal: true,
    inStock: true,
    stockCount: 35,
    installationFee: 0,
    rating: 4.8,
    reviewCount: 418,
    soldCount: 3150,
    doeRating: 'PS Certified (DTI)',
    voltageSpec: '230V / 60Hz / 1500W',
    dimensions: '21 × 16 × 24 cm · 0.98 kg',
    warranty: '1-Year Hanabishi Service Center Warranty',
    variants: [
      { id: 'v-ss', label: 'Brushed Stainless', priceDelta: 0 },
      { id: 'v-blk', label: 'Matte Black Trim', priceDelta: 0 }
    ],
    shortSpecs: ['1.7L Stainless Body', '1500W Rapid Boil', 'Auto Shut-Off'],
    inTheBox: [
      '1× Hanabishi HWK-112SS Electric Kettle',
      '1× 360° Cordless Swivel Power Base',
      '1× Removable Scale Mesh Filter',
      '1× Official Hanabishi Warranty Card & Manual'
    ],
    fullSpecs: {
      'Capacity': '1.7 Liters (Food-Grade 304 Stainless Steel)',
      'Power Rating': '1500W / 230V / 60Hz (PH 2-Pin Plug)',
      'Base Design': '360° Detachable Cordless Rotational Base',
      'Safety Protection': 'Boil-Dry Cutoff & Automatic Steam Shut-Off',
      'Indicator': 'Transparent Water Level Window & Pilot Light'
    },
    reviews: [
      { buyer: 'Jessa M.', location: 'Pasig City', rating: 5, date: '3 days ago', comment: 'Mabilis magpakulo ng tubig pang-kape sa umaga! Stainless yung loob kaya walang plastic smell.' },
      { buyer: 'Paolo R.', location: 'Davao City', rating: 5, date: '2 weeks ago', comment: 'Original Hanabishi with warranty card inside. Solid build for under ₱800.' }
    ],
    description: 'Fast-boiling brushed stainless electric kettle built for daily coffee, tea, and meal prep with a transparent water gauge, boil-dry cutoff, and concealed stainless heating element.'
  },
  {
    id: 'ep-hanabishi-ricecooker-18',
    name: 'Hanabishi 1.8L Stainless Automatic Rice Cooker w/ Steamer',
    brand: 'Hanabishi',
    model: 'HHRC-6SS',
    category: 'Small Kitchen Electrics',
    image: 'assets/products/rice-cooker.png',
    price: 940,
    originalPrice: 1090,
    discountPercent: 14,
    isInverter: false,
    energySaver: false,
    flashDeal: true,
    inStock: true,
    stockCount: 54,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 842,
    soldCount: 6420,
    doeRating: 'PS Certified (DTI)',
    voltageSpec: '230V / 60Hz / 700W',
    dimensions: '28 × 28 × 29 cm · 2.4 kg',
    warranty: '1-Year Hanabishi Service Center Warranty',
    variants: [
      { id: 'v-18l', label: '1.8L (10 Cups) w/ Steamer', priceDelta: 0 },
      { id: 'v-28l', label: '2.8L (15 Cups) Family Size', priceDelta: 350 }
    ],
    shortSpecs: ['1.8L / 10 Cups', 'Aluminum Steamer', 'Auto Keep-Warm'],
    inTheBox: [
      '1× Hanabishi HHRC-6SS Stainless Steel Rice Cooker',
      '1× Removable Aluminum Inner Pot & Upper Steamer Tray',
      '1× Measuring Cup, Rice Paddle & Detachable Power Cord',
      '1× Hanabishi Official Warranty Card'
    ],
    fullSpecs: {
      'Capacity': '1.8 Liters (Up to 10 Cups Raw Rice)',
      'Power Rating': '700W / 230V / 60Hz (Thermal Fuse Protected)',
      'Outer Body': 'Rust-Resistant Brushed Stainless Steel',
      'Functions': 'One-Touch Cook & Automatic Keep-Warm Mode',
      'Steamer': 'Stackable Steamer Tray for Siomai, Fish & Veggies'
    },
    reviews: [
      { buyer: 'Aling Nena P.', location: 'Caloocan', rating: 5, date: '1 day ago', comment: 'Classic Filipino rice cooker! Ang ganda ng sinaing, walang tutong, at pwede mag-steam ng siomai sa taas habang nagsasaing.' },
      { buyer: 'Rico M.', location: 'Cavite', rating: 5, date: '1 week ago', comment: 'Tip: add ₱60+ item or grab the 2.8L variant to cross ₱1,000 and unlock instant E-Bulsa points!' }
    ],
    description: 'Dependable everyday Philippine kitchen staple featuring a brushed stainless body, automatic cook-to-warm switch, and an upper steamer tray for healthy one-pot meals.'
  },

  // ---- Small Electrics & Mid-Range ----
  {
    id: 'ep-asahi-fan-16',
    name: 'Asahi 16" Power Stand Fan (Heavy-Duty Motor)',
    brand: 'Asahi',
    model: 'PF-630B',
    category: 'Cooling & Air Quality',
    image: 'assets/products/stand-fan.png',
    price: 1550,
    originalPrice: null,
    discountPercent: 0,
    isInverter: false,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 28,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 534,
    soldCount: 2940,
    doeRating: 'Energy Efficient 65W',
    voltageSpec: '230V / 60Hz / 65W',
    dimensions: '45 × 40 × 124 cm · 5.2 kg',
    warranty: '1-Year Motor & Parts Warranty (5-Yr Motor Service)',
    variants: [
      { id: 'v-blk', label: 'Matte Black / Smoke Blade', priceDelta: 0 },
      { id: 'v-wht', label: 'Pearl White / Blue Blade', priceDelta: 0 }
    ],
    shortSpecs: ['16" AS Blade', '65W Copper Motor', 'Thermal Cutoff Fuse'],
    inTheBox: [
      '1× Asahi PF-630B Motor Head & Stand Assembly',
      '1× 16-inch AS Plastic Fan Blade & Safety Grills',
      '1× Weighted Anti-Tip Stand Base',
      '1× Warranty Card & Assembly Guide'
    ],
    fullSpecs: {
      'Blade Size': '16-inch Durable AS Plastic Blade',
      'Power Consumption': '65W Continuous-Duty Copper Motor',
      'Speed Controls': '3-Speed Rotary Switch + 90° Oscillation',
      'Height Range': '93 cm – 124 cm Adjustable Steel Pole',
      'Safety': 'Built-in Thermal Cutoff Fuse (TCO) + Double-Insulated Cord'
    },
    reviews: [
      { buyer: 'Ronald T.', location: 'Cavite', rating: 5, date: '4 days ago', comment: 'Subok na talaga Asahi! Number 1 pa lang malakas na ang hangin at tahimik kahit overnight.' },
      { buyer: 'Bianca L.', location: 'Makati', rating: 5, date: '1 week ago', comment: 'Super easy to assemble and earned E-Bulsa points right away.' }
    ],
    description: 'High-velocity 16-inch Asahi stand fan engineered for Philippine summers with a thermally protected copper motor, stable weighted base, and quiet airflow.'
  },
  {
    id: 'ep-philips-steamer-1000',
    name: 'Philips 1000 Series Compact Handheld Garment Steamer',
    brand: 'Philips',
    model: 'STH1000/10',
    category: 'Laundry',
    image: 'assets/products/garment-steamer.png',
    price: 1995,
    originalPrice: 2395,
    discountPercent: 17,
    isInverter: false,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 31,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 514,
    soldCount: 3680,
    doeRating: '99.9% Bacteria Removal',
    voltageSpec: '220–240V / 60Hz / 900W',
    dimensions: '11.3 × 9.2 × 19.0 cm · 0.52 kg',
    warranty: '2-Year Worldwide Philips Warranty',
    variants: [
      { id: 'v-white', label: 'Pearl White / Ice Blue Tank', priceDelta: 0 }
    ],
    shortSpecs: ['35s Rapid Heat', 'No Ironing Board', 'Travel-Friendly'],
    inTheBox: [
      '1× Philips STH1000/10 Handheld Garment Steamer',
      '1× Detachable 85ml Water Tank',
      '1× 2-Year Philips Warranty Booklet & Manual'
    ],
    fullSpecs: {
      'Steam Output': 'Up to 18 g/min Continuous Vertical Steam',
      'Heat-Up Time': 'Ready in 35 Seconds (900W)',
      'Fabric Safety': 'Zero-Burn Guarantee on Silk, Barong & Delicates',
      'Sanitization': 'Kills 99.9% of Bacteria & Removes Odors',
      'Weight': 'Ultra-Compact 520g Body with 1.6m Cord'
    },
    reviews: [
      { buyer: 'Andrea B.', location: 'Makati', rating: 5, date: '2 days ago', comment: 'Super convenient for office blouses and barong! No ironing board needed and ready in under a minute.' },
      { buyer: 'Tricia L.', location: 'Cebu', rating: 5, date: '9 days ago', comment: 'Lightweight enough to pack in my carry-on for business trips. Legit Philips warranty.' }
    ],
    description: 'Compact, featherweight handheld garment steamer that de-wrinkles office attire, silk, and barong in 35 seconds flat—zero ironing board required.'
  },
  {
    id: 'ep-asahi-blender-808',
    name: 'Asahi 1.25L 2-in-1 Blender & Food Processor',
    brand: 'Asahi',
    model: 'BL-808',
    category: 'Small Kitchen Electrics',
    image: 'assets/products/blender.png',
    price: 2460,
    originalPrice: 2850,
    discountPercent: 14,
    isInverter: false,
    energySaver: false,
    flashDeal: false,
    inStock: true,
    stockCount: 26,
    installationFee: 0,
    rating: 4.8,
    reviewCount: 289,
    soldCount: 1640,
    doeRating: 'Thermal Fuse Motor 450W',
    voltageSpec: '230V / 60Hz / 450W',
    dimensions: '19 × 18 × 38 cm · 2.1 kg',
    warranty: '1-Year Asahi Parts & Service Warranty',
    variants: [
      { id: 'v-graphite', label: 'Matte Graphite (1.25L Jar + Mill)', priceDelta: 0 }
    ],
    shortSpecs: ['450W Ice-Crush', '6-Blade Stainless', 'Pulse + 2 Speeds'],
    inTheBox: [
      '1× Asahi BL-808 450W Motor Base',
      '1× 1.25L BPA-Free Pitcher Jar w/ 6-Leaf Stainless Blade',
      '1× Dry Spice & Coffee Grinder Mill Attachment',
      '1× Asahi Official Warranty Certificate'
    ],
    fullSpecs: {
      'Capacity': '1.25L Main Blender Pitcher + Dry Grinder Mill',
      'Power': '450W High-Torque Copper Motor (Ice-Crushing)',
      'Controls': '2-Speed Rotary Dial + Pulse Ice-Crush Mode',
      'Safety': 'Interlock Safety Switch + Built-In Thermal Fuse',
      'Blades': 'Detachable 6-Point Food-Grade Stainless Steel'
    },
    reviews: [
      { buyer: 'Chef Nico A.', location: 'Quezon City', rating: 5, date: '4 days ago', comment: 'Kayang-kaya mag-crush ng yelo for mango shakes! Very sturdy base with rubber suction feet.' },
      { buyer: 'Hannah K.', location: 'Baguio', rating: 5, date: '2 weeks ago', comment: 'Love the dry mill attachment for coffee beans and garlic chopping.' }
    ],
    description: 'Versatile 450W countertop blender and dry grinder built for tropical fruit shakes, smoothies, sauces, and spice grinding with safety interlock protection.'
  },
  {
    id: 'ep-tecnogas-stove-2b',
    name: 'Tecnogas 2-Burner Stainless Tabletop Gas Stove',
    brand: 'Tecnogas',
    model: 'GS-200BCSS',
    category: 'Large Cooking Appliances',
    image: 'assets/products/gas-stove.png',
    price: 2795,
    originalPrice: 3200,
    discountPercent: 13,
    isInverter: false,
    energySaver: false,
    flashDeal: false,
    inStock: true,
    stockCount: 22,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 342,
    soldCount: 2110,
    doeRating: 'Blue-Flame Vortex Burners',
    voltageSpec: 'Piezo Auto-Ignition (No Plug Needed)',
    dimensions: '71 × 38 × 13.5 cm · 5.8 kg',
    warranty: '1-Year Nationwide Tecnogas Warranty',
    variants: [
      { id: 'v-ss', label: 'Stainless Steel Body (LPG)', priceDelta: 0 }
    ],
    shortSpecs: ['2 Vortex Brass Burners', '304 Stainless Top', 'Auto Piezo Ignition'],
    inTheBox: [
      '1× Tecnogas GS-200BCSS Double-Burner Gas Stove',
      '2× Heavy-Duty Enamel Pan Support Trivets',
      '4× Anti-Slip Rubber Feet & Warranty Card'
    ],
    fullSpecs: {
      'Burners': '2 High-Efficiency Brass Vortex Burners (Blue Flame)',
      'Top Plate': 'Heavy-Gauge Brushed Stainless Steel (Easy Wipe)',
      'Ignition': 'Maintenance-Free Mechanical Piezo Auto-Ignition',
      'Fuel Type': 'Standard Philippine LPG Cylinder Compatible',
      'Safety': 'Heat-Resistant Bakelite Knobs & Stable Pan Trivets'
    },
    reviews: [
      { buyer: 'Mang Tony R.', location: 'Bulacan', rating: 5, date: '3 days ago', comment: 'Blue na blue yung apoy, hindi nakakaitim ng kaldero! Makapal ang stainless steel kaysa sa murang stove.' },
      { buyer: 'Liza M.', location: 'Davao', rating: 5, date: '12 days ago', comment: 'Fast ignition on first click every time. Packed safely in double box.' }
    ],
    description: 'Heavy-gauge stainless steel tabletop double-burner stove with Italian-inspired brass vortex burners engineered for clean blue flame and lower LPG consumption.'
  },
  {
    id: 'ep-tefal-vac-xpert',
    name: 'Tefal X-Pert 7.60 2-in-1 Cordless HEPA Stick Vacuum',
    brand: 'Tefal',
    model: 'TY6A35HO',
    category: 'Home Entertainment & Care',
    image: 'assets/products/stick-vacuum.png',
    price: 2950,
    originalPrice: 3500,
    discountPercent: 16,
    isInverter: false,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 19,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 204,
    soldCount: 890,
    doeRating: 'Eco Cyclonic 140W',
    voltageSpec: '220–240V Charger (18V Li-Ion)',
    dimensions: '25 × 24 × 113 cm · 1.2 kg handheld',
    warranty: '2-Year Official Tefal PH Warranty',
    variants: [
      { id: 'v-std', label: 'Violet / Silver (Standard Pack)', priceDelta: 0 },
      { id: 'v-filter', label: 'With Extra HEPA Filter Pack', priceDelta: 350 }
    ],
    shortSpecs: ['45-Min Runtime', '1.2kg Ultralight', 'LED Motorized Brush'],
    inTheBox: [
      '1× Tefal X-Pert 7.60 Cordless Stick Vacuum',
      '1× LED Motorized High-Performance Floor Brush',
      '1× Crevice Tool & Sofa Upholstery Brush',
      '1× Wall-Mount Charging Dock + 220V Adapter',
      '1× Washable HEPA Filter & Warranty Card'
    ],
    fullSpecs: {
      'Suction System': '140W Cyclonic Motor with Boost Trigger',
      'Battery Runtime': 'Up to 45 mins (Eco Handheld) / 18V Removable Li-Ion',
      'Filtration': '99% Fine Dust Washable HEPA Filtration',
      'Weight': '1.2 kg Handheld / 2.0 kg Full Stick',
      'Dust Container': '0.44L One-Click Hygienic Empty Bin'
    },
    reviews: [
      { buyer: 'Patricia G.', location: 'Taguig BGC', rating: 5, date: '5 days ago', comment: 'Ang gaan! Perfect for condo cleaning and pet hair. LED light on the brush shows dust under the sofa.' },
      { buyer: 'Kevin S.', location: 'Mandaluyong', rating: 5, date: '2 weeks ago', comment: 'Huge deal at ₱2,950 flash sale plus E-Bulsa points! Authentic sealed Tefal box.' }
    ],
    description: 'Featherweight 2-in-1 cordless upright and handheld stick vacuum with an LED-illuminated motorized floor nozzle that spots hidden dust under beds and sofas.'
  },
  {
    id: 'ep-imarflex-airfryer-55',
    name: 'Imarflex 5.5L Digital Touchscreen Air Fryer',
    brand: 'Imarflex',
    model: 'IAF-955DG',
    category: 'Small Kitchen Electrics',
    image: 'assets/products/air-fryer.png',
    price: 3200,
    originalPrice: 3800,
    discountPercent: 16,
    isInverter: false,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 24,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 389,
    soldCount: 2180,
    doeRating: '85% Less Oil Cooking',
    voltageSpec: '230V / 60Hz / 1500W',
    dimensions: '31 × 27 × 33 cm · 4.6 kg',
    warranty: '1-Year Imarflex Parts & Service Warranty',
    variants: [
      { id: 'v-gunmetal', label: 'Gunmetal Gray (5.5L)', priceDelta: 0 },
      { id: 'v-linerset', label: 'Gunmetal + 50pc Parchment Liners', priceDelta: 180 }
    ],
    shortSpecs: ['5.5L Family Basket', 'Digital LED Touch', '80°C–200°C Control'],
    inTheBox: [
      '1× Imarflex IAF-955DG 5.5L Digital Air Fryer',
      '1× Detachable Non-Stick Crisper Drawer & Grill Rack',
      '1× Recipe Booklet & Official Warranty Certificate'
    ],
    fullSpecs: {
      'Basket Volume': '5.5 Liters (Fits Whole Chicken / Family Batches)',
      'Power': '1500W Rapid 360° Convection Hot Air',
      'Controls': 'Digital LED Display with 8 One-Touch Presets',
      'Temperature & Timer': '80°C – 200°C · 60-Minute Auto Shut-Off',
      'Safety': 'Cool-Touch Handle & Auto-Pause Basket Removal'
    },
    reviews: [
      { buyer: 'Giselle A.', location: 'Parañaque', rating: 5, date: '1 day ago', comment: 'Sobrang crispy ng liempo at chicken wings kahit zero oil! Kasya 1.2kg chicken sa 5.5L basket.' },
      { buyer: 'Dennis C.', location: 'Iloilo City', rating: 5, date: '1 week ago', comment: 'Very responsive touch panel and super easy to wash because of the non-stick rack.' }
    ],
    description: 'Crispy lechon kawali, buffalo wings, and baked pastries using up to 85% less oil. Family-sized 5.5L basket with a sleek gunmetal finish and precision LED touch controls.'
  },
  {
    id: 'ep-omni-avr-1500',
    name: 'Omni 1500W Servo-Type Automatic Voltage Regulator (AVR)',
    brand: 'Omni',
    model: 'AVR-1500S',
    category: 'Home Entertainment & Care',
    image: 'assets/products/avr-regulator.png',
    price: 4950,
    originalPrice: 5490,
    discountPercent: 10,
    isInverter: false,
    energySaver: false,
    flashDeal: false,
    inStock: true,
    stockCount: 17,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 278,
    soldCount: 1320,
    doeRating: 'Servo-Motor ±3% Precision',
    voltageSpec: 'Input 150–250V · Output 220V / 110V (1500W)',
    dimensions: '24 × 22 × 18 cm · 6.4 kg',
    warranty: '1-Year Official Omni PH Warranty',
    variants: [
      { id: 'v-1500w', label: '1500W Servo AVR (220V + 110V)', priceDelta: 0 },
      { id: 'v-1000w', label: '1000W Servo AVR', priceDelta: -500 }
    ],
    shortSpecs: ['1500W Servo Motor', '3-Min Delay Guard', '220V & 110V Outlets'],
    inTheBox: [
      '1× Omni AVR-1500S 1500W Servo Automatic Voltage Regulator',
      '1× Spare Ceramic Fuse Cartridge',
      '1× Omni Technical Manual & Warranty Card'
    ],
    fullSpecs: {
      'Capacity': '1500W True Servo-Motor Voltage Regulation',
      'Input Range': '150V – 250V AC (Handles PH Brownout Dips)',
      'Outputs': '3× 220V Universal Outlets + 1× 110V Step-Down Outlet',
      'Protection': '3-Minute Power-On Delay, Over/Under Voltage Cutoff & Breaker',
      'Display': 'Digital LED Output Voltage Meter'
    },
    reviews: [
      { buyer: 'Engr. Marlon C.', location: 'Batangas', rating: 5, date: '3 days ago', comment: 'Essential for provinces with frequent voltage fluctuations! Protects our inverter ref and 55-inch Smart TV.' },
      { buyer: 'Derrick S.', location: 'Quezon City', rating: 5, date: '2 weeks ago', comment: 'Heavy real copper transformer inside, silent servo adjustment, and has a 110V socket for US-bought appliances.' }
    ],
    description: 'True servo-motor 1500W Automatic Voltage Regulator built to safeguard Philippine refrigerators, Smart TVs, and workstations against surges and low-voltage brownouts.'
  },
  {
    id: 'ep-lagermania-hood-60',
    name: 'La Germania 60cm Slim Wall-Mount Range Hood',
    brand: 'La Germania',
    model: 'CTSH25601B',
    category: 'Large Cooking Appliances',
    image: 'assets/products/range-hood.png',
    price: 5600,
    originalPrice: 6250,
    discountPercent: 10,
    isInverter: false,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 15,
    installationFee: 1100,
    rating: 4.8,
    reviewCount: 186,
    soldCount: 790,
    doeRating: 'Dual Carbon + Grease Filter',
    voltageSpec: '230V / 60Hz / 120W',
    dimensions: '60 × 50 × 14 cm · 7.2 kg',
    warranty: '1-Year La Germania Nationwide Warranty',
    variants: [
      { id: 'v-blk', label: '60cm Matte Black', priceDelta: 0 },
      { id: 'v-ss', label: '60cm Brushed Stainless', priceDelta: 400 }
    ],
    shortSpecs: ['60cm Slim Profile', '3-Speed Suction', 'Dual LED Lamps'],
    inTheBox: [
      '1× La Germania CTSH25601B 60cm Slim Range Hood',
      '2× Washable 5-Layer Aluminum Grease Filters',
      '1× Activated Carbon Recirculating Filter Set',
      '1× Mounting Screws, Exhaust Damper & Warranty Card'
    ],
    fullSpecs: {
      'Width': '60 cm (Matches Standard 60cm Ranges & Hobs)',
      'Extraction': '3-Speed Push-Button Motor (Ducted or Recirculating)',
      'Filtration': 'Washable Aluminum Baffle + Charcoal Odor Filter',
      'Lighting': 'Dual Bright Warm-White LED Cooktop Lamps',
      'Finish': 'Matte Powder-Coated Black Steel'
    },
    reviews: [
      { buyer: 'Clarice T.', location: 'Mandaluyong', rating: 5, date: '5 days ago', comment: 'No more tuyo or prito smell lingering inside our condo! Fits seamlessly under our overhead cabinet.' },
      { buyer: 'Raymond V.', location: 'Taguig', rating: 4.5, date: '3 weeks ago', comment: 'Strong suction on speed 2 and 3, plus the LED lights brighten up the whole stove.' }
    ],
    description: 'Space-saving 60cm La Germania range hood supporting both ducted exhaust and condo-friendly charcoal recirculation to clear frying smoke and grease fast.'
  },
  {
    id: 'ep-3d-aircooler-15l',
    name: '3D Eco Frost 15L Evaporative Air Cooler w/ Remote',
    brand: '3D',
    model: 'AC-1505',
    category: 'Cooling & Air Quality',
    image: 'assets/products/air-cooler.png',
    price: 6590,
    originalPrice: 7500,
    discountPercent: 12,
    isInverter: false,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 20,
    installationFee: 0,
    rating: 4.8,
    reviewCount: 263,
    soldCount: 1490,
    doeRating: 'Ultra-Low 110W Cooling',
    voltageSpec: '230V / 60Hz / 110W',
    dimensions: '38 × 33 × 76 cm · 8.4 kg',
    warranty: '1-Year Official 3D PH Warranty',
    variants: [
      { id: 'v-15l', label: '15L Tank w/ 2 Ice Packs', priceDelta: 0 }
    ],
    shortSpecs: ['15L Water Tank', 'Honeycomb Pad', 'Remote + 12H Timer'],
    inTheBox: [
      '1× 3D Eco Frost AC-1505 15L Air Cooler',
      '2× Reusable High-Density Gel Ice Packs',
      '1× Wireless Remote Control & Caster Wheels',
      '1× 3D Official PH Warranty Card'
    ],
    fullSpecs: {
      'Water Tank': '15 Liters with Front Water Level Indicator',
      'Cooling Media': '3-Sided High-Density Honeycomb Evaporative Pad',
      'Power Draw': 'Only 110W (Fraction of Traditional Aircon Cost)',
      'Controls': 'Touch LED Panel + Remote + 12-Hour Auto Timer',
      'Airflow': '3 Wind Modes (Normal / Natural / Sleep) + Auto Swing'
    },
    reviews: [
      { buyer: 'Mico P.', location: 'Parañaque', rating: 5, date: '2 days ago', comment: 'Sobrang presko sa sala kapag may yelo sa tank, tapos 110W lang! Malaking tipid kapag tanghaling tapat.' },
      { buyer: 'Gemma L.', location: 'Iloilo', rating: 5, date: '1 week ago', comment: 'Easy to roll from living room to dining area and water tank lasts the whole afternoon.' }
    ],
    description: 'Energy-smart 110W evaporative air cooler with a 15L reservoir, honeycomb cooling pads, and reusable ice packs for breezy open-room cooling without aircon bills.'
  },
  {
    id: 'ep-lg-neochef-25inv',
    name: 'LG NeoChef 25L Smart Inverter Microwave Oven',
    brand: 'LG',
    model: 'MS2595DIS',
    category: 'Small Kitchen Electrics',
    image: 'assets/products/microwave.png',
    price: 6850,
    originalPrice: 7600,
    discountPercent: 10,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 16,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 276,
    soldCount: 1410,
    doeRating: 'Smart Inverter · 10-Yr Magnetron',
    voltageSpec: '230V / 60Hz / 1000W',
    dimensions: '47.6 × 36.8 × 27.2 cm · 9.5 kg',
    warranty: '1-Year Full / 10-Year Smart Inverter Magnetron',
    variants: [
      { id: 'v-blk', label: 'Smoky Black Tempered Glass', priceDelta: 0 }
    ],
    shortSpecs: ['25L NeoChef', 'Smart Inverter', 'EasyClean™ 99.99%'],
    inTheBox: [
      '1× LG NeoChef MS2595DIS 25L Microwave Oven',
      '1× Hexagonal Stable Ring & 292mm Glass Turntable',
      '1× LG PH Warranty Card & Quick Guide'
    ],
    fullSpecs: {
      'Cavity Volume': '25 Liters with Bright White LED Interior Lamp',
      'Inverter Tech': 'LG Smart Inverter Linear Power Control (1000W)',
      'Interior Coating': 'Anti-Bacterial EasyClean™ (Eliminates 99.99% Bacteria)',
      'Cooking Modes': 'Even Defrost, Melt/Soften, Yogurt Ferment, Reheat',
      'Design': 'Minimalist Tempered Glass Front with Touch Controls'
    },
    reviews: [
      { buyer: 'Trisha P.', location: 'San Juan', rating: 5, date: '3 days ago', comment: 'Pantay na pantay mag-init ng ulam at mag-defrost ng karne — hindi na luto sa gilid tapos yelo pa sa gitna!' },
      { buyer: 'Nathan O.', location: 'Alabang', rating: 5, date: '2 weeks ago', comment: 'Looks like a luxury kitchen centerpiece. Love the cheerful chime when food is ready.' }
    ],
    description: 'LG NeoChef linear Smart Inverter heating eliminates cold centers and overcooked edges while offering a hygienic 99.99% anti-bacterial EasyClean interior.'
  },
  {
    id: 'ep-fujidenzo-miniref-35',
    name: 'Fujidenzo 3.5 cu.ft. Two-Door Personal Refrigerator',
    brand: 'Fujidenzo',
    model: 'RDD-35T',
    category: 'Refrigeration',
    image: 'assets/products/mini-ref.png',
    price: 8950,
    originalPrice: 9995,
    discountPercent: 10,
    isInverter: false,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 18,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 492,
    soldCount: 3210,
    doeRating: 'Eco R600a · 68W Low Draw',
    voltageSpec: '230V / 60Hz / 68W',
    dimensions: '47.4 × 49.8 × 83.7 cm · 24 kg',
    warranty: '2-Year Parts / 5-Year Compressor Warranty',
    variants: [
      { id: 'v-titanium', label: 'Brushed Titanium (3.5 cu.ft.)', priceDelta: 0 }
    ],
    shortSpecs: ['3.5 cu.ft. 2-Door', 'Separate Freezer', 'Condo & Dorm Ready'],
    inTheBox: [
      '1× Fujidenzo RDD-35T 3.5 cu.ft. Two-Door Refrigerator',
      '2× Adjustable Wire Shelves & Crisper Drawer',
      '1× Ice Cube Tray & Defrost Scraper',
      '1× Fujidenzo Official PH Warranty Certificate'
    ],
    fullSpecs: {
      'Capacity': '3.5 cu.ft. (99L) with True Separate Freezer Compartment',
      'Power Consumption': 'Ultra-Low 68W Energy-Efficient Compressor',
      'Refrigerant': 'R600a Eco-Friendly Clean Cooling',
      'Interior': 'Tempered Spill Shelf, Vegetable Crisper & Bottle Rack',
      'Ideal For': 'Studio Condos, Dorms, Home Offices & Bedrooms'
    },
    reviews: [
      { buyer: 'Alyssa V.', location: 'Taft, Manila', rating: 5, date: '1 day ago', comment: 'Best dorm ref! May hiwalay na freezer para sa ice cream at meat, tapos halos hindi ramdam sa kuryente.' },
      { buyer: 'Justin O.', location: 'Cebu IT Park', rating: 5, date: '1 week ago', comment: 'Compact outside, surprisingly spacious inside. Fits 2L pitchers on the door rack.' }
    ],
    description: 'Compact studio- and dorm-ready two-door Fujidenzo personal refrigerator with a dedicated top freezer compartment and whisper-quiet 68W energy draw.'
  },
  {
    id: 'ep-panasonic-twintub-8kg',
    name: 'Panasonic 8.0kg Heavy-Duty Twin-Tub Washing Machine',
    brand: 'Panasonic',
    model: 'NA-W8023B',
    category: 'Laundry',
    image: 'assets/products/twintub-washer.png',
    price: 8995,
    originalPrice: null,
    discountPercent: 0,
    isInverter: false,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 21,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 410,
    soldCount: 2560,
    doeRating: 'Low-Water Twin-Tub Wash',
    voltageSpec: '230V / 60Hz / 360W Wash · 160W Spin',
    dimensions: '79.1 × 47.0 × 94.3 cm · 23 kg',
    warranty: '1-Year Parts & Labor / 5-Year Motor Warranty',
    variants: [
      { id: 'v-8kg', label: '8.0kg Wash / 5.5kg Spin', priceDelta: 0 },
      { id: 'v-7kg', label: '7.0kg Wash / 4.5kg Spin', priceDelta: -400 }
    ],
    shortSpecs: ['8.0kg Wash Tub', 'Air-Dry Spin', 'Rust-Proof Body'],
    inTheBox: [
      '1× Panasonic NA-W8023B 8.0kg Twin-Tub Washer',
      '1× Water Inlet Hose & Spin Safety Press Cover',
      '1× Lint Filter Cartridge & Panasonic PH Warranty Card'
    ],
    fullSpecs: {
      'Capacity': '8.0 kg Wash Tub + 5.5 kg High-Speed Spin Dryer',
      'Pulsator': 'AG Clean Scrubbing Pulsator for Tough Stains',
      'Cabinet': '100% Rust-Proof Double-Layer Polypropylene Body',
      'Controls': 'Waterproof Wash Timer, Drain Selector & Spin Timer',
      'Water Saving': 'Reuses Sudsy Water Across Multiple Batches'
    },
    reviews: [
      { buyer: 'Tita Evelyn D.', location: 'Laguna', rating: 5, date: '3 days ago', comment: 'Sobrang lakas ng ikot at tuyong-tuyo sa spinner! Tipid sa tubig dahil pwede i-reuse ang sabon sa pangalawang salang.' },
      { buyer: 'Marvin G.', location: 'Cavite', rating: 5, date: '2 weeks ago', comment: 'Rust-proof body is ideal for our semi-outdoor dirty kitchen laundry area.' }
    ],
    description: 'Durable rust-proof Philippine household favorite pairing a deep-scrubbing 8.0kg wash tub with a high-velocity spin dryer that cuts outdoor drying time in half.'
  },
  {
    id: 'ep-samsung-soundbar-q600',
    name: 'Samsung 3.1.2ch Dolby Atmos Wireless Soundbar & Subwoofer',
    brand: 'Samsung',
    model: 'HW-Q600H/XP',
    category: 'Home Entertainment & Care',
    image: 'assets/products/soundbar.png',
    price: 13990,
    originalPrice: 16990,
    discountPercent: 18,
    isInverter: false,
    energySaver: false,
    flashDeal: true,
    inStock: true,
    stockCount: 12,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 231,
    soldCount: 940,
    doeRating: 'True 3.1.2ch Dolby Atmos',
    voltageSpec: '100–240V / 50–60Hz · 360W Total',
    dimensions: '103 × 10.5 × 5.7 cm (Bar) + Wireless Sub',
    warranty: '1-Year Official Samsung PH Warranty',
    variants: [
      { id: 'v-graphite', label: 'Graphite Black (Bar + Wireless Sub)', priceDelta: 0 }
    ],
    shortSpecs: ['3.1.2ch Atmos', 'Wireless Subwoofer', 'HDMI eARC + BT'],
    inTheBox: [
      '1× Samsung HW-Q600H 3.1.2ch Acoustic Beam Soundbar',
      '1× 6.5-inch Wireless Active Subwoofer',
      '1× HDMI Cable, Wall-Mount Kit & Remote Control',
      '1× Samsung PH Official Warranty Card'
    ],
    fullSpecs: {
      'Channels': 'True 3.1.2ch with Up-Firing Acoustic Beam Speakers',
      'Audio Formats': 'Dolby Atmos, DTS:X, Adaptive Sound, Game Mode Pro',
      'Subwoofer': 'Included Wireless Deep-Bass Subwoofer (Zero Rear Cables)',
      'Connectivity': 'HDMI eARC, HDMI In (4K Passthrough), Optical, Bluetooth',
      'Sync': 'Q-Symphony & Universal TV HDMI-CEC Control'
    },
    reviews: [
      { buyer: 'Gabriel S.', location: 'BGC, Taguig', rating: 5, date: '2 days ago', comment: 'Paired this with our 55" 4K Smart TV via HDMI eARC — instant home cinema! Ramdam yung bass ng subwoofer kahit 25% volume.' },
      { buyer: 'Celine T.', location: 'Alabang', rating: 5, date: '1 week ago', comment: 'Crystal-clear dialogue on Netflix and Spotify Bluetooth connects in 1 second.' }
    ],
    description: 'True 3.1.2-channel Dolby Atmos & DTS:X home theater soundbar with overhead Acoustic Beam drivers and a punchy wireless subwoofer for cinema-grade living rooms.'
  },

  // ---- Major Appliances ----
  {
    id: 'ep-elba-hob-dual',
    name: 'Elba 60cm Built-In Inverter Dual-Zone Induction Hob',
    brand: 'Elba',
    model: 'E 732-020',
    category: 'Large Cooking Appliances',
    image: 'assets/products/induction-hob.png',
    price: 14800,
    originalPrice: null,
    discountPercent: 0,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 11,
    installationFee: 1200,
    rating: 4.8,
    reviewCount: 94,
    soldCount: 380,
    doeRating: 'Inverter Eco-Induction',
    voltageSpec: '220–240V / 60Hz / 3500W',
    dimensions: '73 × 43 × 6.2 cm · 9.8 kg',
    warranty: '2-Year Official Elba PH Warranty',
    variants: [
      { id: 'v-builtin', label: 'Built-In Ceramic Glass (2-Zone)', priceDelta: 0 }
    ],
    shortSpecs: ['2 Induction Zones', 'Vitroceramic Glass', '9-Stage Touch'],
    inTheBox: [
      '1× Elba E 732-020 Dual-Zone Induction Cooktop',
      '1× Countertop Sealing Gasket & Mounting Clips',
      '1× Cut-Out Template & Elba PH Warranty Card'
    ],
    fullSpecs: {
      'Cooking Zones': '2 Independent Inverter Induction Zones (3500W Total)',
      'Glass Top': 'Beveled Black Italian Vitroceramic Glass',
      'Controls': '9-Level Digital Touch Slider + Power Booster',
      'Safety Suite': 'Pan Auto-Detect, Residual Heat Warning & Child Lock',
      'Cut-Out Size': '680mm × 380mm (Tabletop or Recessed Mount)'
    },
    reviews: [
      { buyer: 'Arch. Miguel B.', location: 'Ortigas', rating: 5, date: '1 week ago', comment: 'Installed cleanly in our granite island. Boils a pot of sinigang in half the time of gas!' },
      { buyer: 'Karen F.', location: 'Cebu', rating: 4.5, date: '3 weeks ago', comment: 'Very sleek and easy to wipe clean. Make sure to use magnetic stainless/induction cookware.' }
    ],
    description: 'Precision European-engineered dual-zone inverter induction cooktop delivering ultra-fast boiling, exact simmer control, and cool-to-touch safety for modern condo kitchens.'
  },
  {
    id: 'ep-panasonic-washer-9kg',
    name: 'Panasonic 9.5kg TD Inverter Top-Load Washing Machine',
    brand: 'Panasonic',
    model: 'NA-FJ95X1BM',
    category: 'Laundry',
    image: 'assets/products/topload-washer.png',
    price: 16490,
    originalPrice: 18500,
    discountPercent: 11,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 14,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 312,
    soldCount: 1520,
    doeRating: 'TD Inverter · 40% Energy Save',
    voltageSpec: '230V / 60Hz / 380W',
    dimensions: '55.4 × 61.7 × 104.3 cm · 36 kg',
    warranty: '1-Year Full / 12-Year Inverter Motor Warranty',
    variants: [
      { id: 'v-charcoal', label: 'Matte Charcoal Black (9.5kg)', priceDelta: 0 }
    ],
    shortSpecs: ['9.5kg Family Load', 'TD Inverter', 'ActiveFoam™ Wash'],
    inTheBox: [
      '1× Panasonic NA-FJ95X1BM 9.5kg Washing Machine',
      '1× Water Inlet Hose & Drain Hose',
      '1× Anti-Rat Bottom Cover Plate',
      '1× Panasonic PH Warranty Card & Manual'
    ],
    fullSpecs: {
      'Load Capacity': '9.5 kg Stainless Steel Sazanami Drum',
      'Motor': 'TD Inverter with 6-Speed Gear Transmission',
      'Stain Removal': 'ActiveFoam™ System + StainMaster+ Cycles',
      'Lid Design': 'Frameless Soft-Closing Tempered Glass Lid',
      'Efficiency': 'Up to 40% Lower Electricity & Water Consumption'
    },
    reviews: [
      { buyer: 'Maricel E.', location: 'Laguna', rating: 5, date: '4 days ago', comment: 'Ang linis maglaba kahit maduming uniform ng mga bata! At sobrang tahimik ng spin dry.' },
      { buyer: 'Jomar H.', location: 'Marikina', rating: 5, date: '2 weeks ago', comment: 'Matte black finish looks super premium. Free delivery straight to our laundry area!' }
    ],
    description: 'High-density ActiveFoam lifts stubborn collar stains while Panasonic TD Inverter adjusts torque dynamically for quieter spin cycles and lower monthly electric bills.'
  },
  {
    id: 'ep-condura-ref-8cuft',
    name: 'Condura 8.1 cu.ft. No-Frost Inverter Bottom Freezer Ref',
    brand: 'Condura',
    model: 'CBF255i',
    category: 'Refrigeration',
    image: 'assets/products/bottom-freezer-ref.png',
    price: 18900,
    originalPrice: 21500,
    discountPercent: 12,
    isInverter: true,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 10,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 245,
    soldCount: 1180,
    doeRating: '5-Star DOE Energy Label',
    voltageSpec: '230V / 60Hz / 105W',
    dimensions: '54.5 × 58.0 × 170.0 cm · 51 kg',
    warranty: '2-Year Parts / 10-Year Inverter Compressor',
    variants: [
      { id: 'v-darkinox', label: 'Dark Inox Matte (8.1 cu.ft.)', priceDelta: 0 }
    ],
    shortSpecs: ['8.1 cu.ft. No-Frost', '5-Star DOE EEF', 'Bottom Freezer'],
    inTheBox: [
      '1× Condura CBF255i Inverter Bottom Freezer Refrigerator',
      '3× Spill-Proof Tempered Glass Shelves & Crisper Box',
      '3× Pull-Out Freezer Drawers & Egg Tray',
      '1× Condura 10-Year Compressor Warranty Certificate'
    ],
    fullSpecs: {
      'Capacity': '8.1 cu.ft. (229L Net Capacity)',
      'Compressor': 'High-Efficiency Inverter Compressor (R600a Eco)',
      'Cooling System': 'No-Frost Multi-Airflow with Fast Freeze',
      'Energy Rating': '5-Star DOE Philippines Energy Efficiency',
      'Finish': 'Anti-Fingerprint Dark Inox Recessed Handle'
    },
    reviews: [
      { buyer: 'Aileen Q.', location: 'Antipolo', rating: 5, date: '2 days ago', comment: 'Hindi na kailangan yumuko araw-araw para kumuha ng tubig o gulay dahil nasa baba ang freezer. Ang tipid pa sa kuryente!' },
      { buyer: 'Vincent L.', location: 'Cagayan de Oro', rating: 5, date: '3 weeks ago', comment: 'Zero frost buildup and fits our condo kitchen alcove cleanly.' }
    ],
    description: 'Thoughtfully proportioned for Filipino homes with eye-level fresh food access, spacious pull-out bottom freezer drawers, and a tropical-rated 5-Star DOE inverter compressor.'
  },
  {
    id: 'ep-lg-winac-10hp',
    name: 'LG 1.0HP Dual Inverter ThinQ™ Window Type Aircon',
    brand: 'LG',
    model: 'LA100GC2',
    category: 'Cooling & Air Quality',
    image: 'assets/products/window-aircon.png',
    price: 19800,
    originalPrice: null,
    discountPercent: 0,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 13,
    installationFee: 1500,
    rating: 4.9,
    reviewCount: 478,
    soldCount: 2340,
    doeRating: '5-Star CSPF · Dual Inverter',
    voltageSpec: '230V / 60Hz / 780W',
    dimensions: '60.0 × 65.5 × 38.0 cm · 34 kg',
    warranty: '1-Year Parts & Labor / 10-Year Dual Inverter Compressor',
    variants: [
      { id: 'v-1hp', label: '1.0HP (12–18 sqm Bedroom)', priceDelta: 0 }
    ],
    shortSpecs: ['1.0HP Dual Inverter', 'ThinQ™ Wi-Fi App', '44 dB Quiet Mode'],
    inTheBox: [
      '1× LG LA100GC2 1.0HP Dual Inverter Window Aircon',
      '1× Wireless Remote Control + 2× AAA Batteries',
      '1× Drain Pan Spout & Installation Foam Seal',
      '1× LG 10-Year Compressor Warranty Card'
    ],
    fullSpecs: {
      'Cooling Capacity': '9,500 kJ/h (Ideal for 12–18 sqm Bedrooms)',
      'Compressor': 'LG Dual Inverter Compressor™ (Up to 70% Energy Savings)',
      'Smart Control': 'LG ThinQ™ Wi-Fi Smartphone Remote + Energy Monitor',
      'Refrigerant': 'Eco-Friendly R32 Zero-ODP',
      'Noise Level': 'Ultra-Quiet 44 dB Sleep Mode'
    },
    reviews: [
      { buyer: 'Carlo M.', location: 'Makati', rating: 5, date: '1 day ago', comment: 'Game changer yung ThinQ Wi-Fi! Binubuksan ko na sa phone 15 mins bago makauwi ng condo para malamig na pagpasok.' },
      { buyer: 'Sheila N.', location: 'Bacolod', rating: 5, date: '10 days ago', comment: 'Super quiet compared to our old non-inverter window AC, and Meralco bill dropped noticeably.' }
    ],
    description: 'Bestselling condo-ready LG Dual Inverter window aircon with built-in Wi-Fi ThinQ app control, ultra-quiet 44 dB night mode, and a 10-year compressor warranty.'
  },
  {
    id: 'ep-fujidenzo-ref-105',
    name: 'Fujidenzo 10.5 cu.ft. Two-Door Inverter Refrigerator',
    brand: 'Fujidenzo',
    model: 'INR-103HS',
    category: 'Refrigeration',
    image: 'assets/products/twodoor-ref.png',
    price: 22000,
    originalPrice: 25900,
    discountPercent: 15,
    isInverter: true,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 9,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 365,
    soldCount: 1890,
    doeRating: '5-Star DOE Energy Label',
    voltageSpec: '230V / 60Hz / 110W',
    dimensions: '59.5 × 62.0 × 165.0 cm · 54 kg',
    warranty: '2-Year Parts / 10-Year HD Inverter Compressor',
    variants: [
      { id: 'v-titanium', label: 'Brushed Dark Titanium', priceDelta: 0 }
    ],
    shortSpecs: ['10.5 cu.ft. No-Frost', 'HD Inverter', 'Deodorizer Filter'],
    inTheBox: [
      '1× Fujidenzo INR-103HS Two-Door Inverter Refrigerator',
      '1× Twist Ice Maker Tray & Chiller Room Box',
      '3× Spill-Proof Tempered Glass Shelves',
      '1× Fujidenzo Official PH Warranty Certificate'
    ],
    fullSpecs: {
      'Capacity': '10.5 cu.ft. Family Two-Door Top Freezer',
      'Compressor': 'Heavy-Duty Inverter Compressor (R600a)',
      'Energy Rating': '5-Star DOE Philippines Energy Label',
      'Freshness': 'Multi-Airflow Cooling + Active Carbon Deodorizer',
      'Finish': 'Anti-Fingerprint Brushed Dark Titanium Steel'
    },
    reviews: [
      { buyer: 'Rowena S.', location: 'Las Piñas', rating: 5, date: '2 days ago', comment: 'Malaki ang loob at ang bilis mag-yelo ng freezer! Paid via E-Bulsa Card and earned instant loyalty points.' },
      { buyer: 'Jerome P.', location: 'Pampanga', rating: 5, date: '1 week ago', comment: 'Zero dents on delivery, technicians helped place it in the kitchen. Worth every peso at -15% off.' }
    ],
    description: 'Bestselling family-sized Fujidenzo No-Frost Heavy-Duty Inverter refrigerator featuring crisp multi-airflow cooling, twist ice maker, and ultra-low electricity cost.'
  },
  {
    id: 'ep-lagermania-range-60',
    name: 'La Germania 60cm 4-Burner Gas & Electric Cooking Range',
    brand: 'La Germania',
    model: 'CGFC631-31XTR',
    category: 'Large Cooking Appliances',
    image: 'assets/products/cooking-range.png',
    price: 24500,
    originalPrice: 28900,
    discountPercent: 15,
    isInverter: false,
    energySaver: false,
    flashDeal: true,
    inStock: true,
    stockCount: 4,
    installationFee: 1400,
    rating: 4.9,
    reviewCount: 162,
    soldCount: 640,
    doeRating: 'Italian Sabaf Burners',
    voltageSpec: '230V / 60Hz (Oven & Hotplate) + LPG',
    dimensions: '60 × 60 × 85 cm · 44 kg',
    warranty: '1-Year Nationwide La Germania Service',
    variants: [
      { id: 'v-ss', label: 'Brushed 304 Stainless Steel', priceDelta: 0 }
    ],
    shortSpecs: ['3 Gas + 1 Hotplate', '62L Electric Oven', 'Tempered Glass Lid'],
    inTheBox: [
      '1× La Germania CGFC631-31XTR 60cm Cooking Range',
      '1× Heavy-Duty Oven Baking Tray & Chrome Grill Rack',
      '1× Cast-Iron Pan Support Grates & Wok Adapter',
      '1× Official La Germania Warranty Booklet'
    ],
    fullSpecs: {
      'Cooktop': '3 Italian Sabaf Gas Burners + 1 Rapid Electric Hotplate',
      'Oven': '62L Thermostat-Controlled Electric Oven with Grill & Lamp',
      'Ignition': 'One-Hand Electronic Push-Button Auto-Ignition',
      'Safety': 'Flame Failure Safety Device + Double-Glazed Oven Glass',
      'Body': 'Full Brushed 304 Stainless Steel with Tempered Glass Top Lid'
    },
    reviews: [
      { buyer: 'Chef Lorna D.', location: 'Quezon City', rating: 5, date: '5 days ago', comment: 'Pantay ang init ng electric oven para sa lasagna at banana bread! Classic La Germania durability.' },
      { buyer: 'Arnel G.', location: 'Bulacan', rating: 5, date: '3 weeks ago', comment: 'Lifesaver yung 1 electric hotplate kapag biglang naubusan ng LPG in the middle of cooking.' }
    ],
    description: 'Built for serious Filipino cooking and home baking, pairing authentic Italian Sabaf gas burners and a backup electric hotplate with a 62L thermostat-controlled oven.'
  },
  {
    id: 'ep-samsung-ref-90',
    name: 'Samsung 9.0 cu.ft. Digital Inverter No-Frost Refrigerator',
    brand: 'Samsung',
    model: 'RT25FARBDUT/TC',
    category: 'Refrigeration',
    image: 'assets/products/samsung-ref.png',
    price: 24900,
    originalPrice: 27900,
    discountPercent: 11,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 11,
    installationFee: 0,
    rating: 4.9,
    reviewCount: 318,
    soldCount: 1470,
    doeRating: '5-Star DOE · 20-Yr Compressor',
    voltageSpec: '230V / 60Hz / 115W',
    dimensions: '55.5 × 63.7 × 163.5 cm · 49 kg',
    warranty: '1-Year Full / 20-Year Digital Inverter Compressor',
    variants: [
      { id: 'v-pebble', label: 'Pebble Blue Matte (9.0 cu.ft.)', priceDelta: 0 }
    ],
    shortSpecs: ['9.0 cu.ft. No-Frost', '20-Yr Compressor', 'CoolPack 12H Brownout'],
    inTheBox: [
      '1× Samsung RT25FARBDUT/TC Digital Inverter Refrigerator',
      '1× CoolPack Freezer Retention Plate & Easy-Slide Shelf',
      '1× MoistFresh Vegetable Drawer & Twist Ice Maker',
      '1× Samsung 20-Year Compressor Warranty Certificate'
    ],
    fullSpecs: {
      'Capacity': '9.0 cu.ft. (255L Net) All-Around Cooling',
      'Compressor': 'Samsung Digital Inverter (20-Year Warranty)',
      'Brownout Shield': 'Built-In CoolPack Keeps Freezer Frozen Up to 12 Hours',
      'Shelving': 'Easy-Slide Pull-Out Tempered Glass Shelves',
      'Finish': 'Signature Pebble Blue Anti-Fingerprint Steel'
    },
    reviews: [
      { buyer: 'Dr. Elaine R.', location: 'Quezon City', rating: 5, date: '4 days ago', comment: 'Lifesaver yung CoolPack feature during brownouts—frozen pa rin ang meats after 8 hours! Super quiet compressor.' },
      { buyer: 'Patrick M.', location: 'Pasig', rating: 5, date: '2 weeks ago', comment: 'Pebble blue finish is a head-turner in our kitchen and the Easy Slide shelf makes grabbing food effortless.' }
    ],
    description: 'Samsung Digital Inverter refrigerator engineered with a 12-hour CoolPack brownout freezer shield, Easy-Slide shelving, and an industry-leading 20-year compressor warranty.'
  },
  {
    id: 'ep-lg-dehumidifier-40l',
    name: 'LG PuriCare 40L Dual Inverter Smart Dehumidifier',
    brand: 'LG',
    model: 'DD23GMWE1',
    category: 'Cooling & Air Quality',
    image: 'assets/products/dehumidifier.png',
    price: 25995,
    originalPrice: 28995,
    discountPercent: 10,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 9,
    installationFee: 0,
    rating: 5.0,
    reviewCount: 147,
    soldCount: 520,
    doeRating: 'Dual Inverter · 34 dB Quiet',
    voltageSpec: '230V / 60Hz / 285W',
    dimensions: '41.5 × 29.6 × 71.5 cm · 17.5 kg',
    warranty: '1-Year Parts & Labor / 10-Year Inverter Compressor',
    variants: [
      { id: 'v-white', label: 'Essence White (40L/Day + Shoe Hose)', priceDelta: 0 }
    ],
    shortSpecs: ['40L/Day Moisture Pull', 'Dual Inverter', 'Shoe & Closet Hose'],
    inTheBox: [
      '1× LG PuriCare DD23GMWE1 Dual Inverter Dehumidifier',
      '1× Y-Shaped Shoe Drying Nozzle & Closet Drying Hose',
      '1× One-Hand 5.3L Slide-Out Water Bucket',
      '1× LG 10-Year Inverter Compressor Warranty Card'
    ],
    fullSpecs: {
      'Extraction Rate': 'Up to 40 Liters/Day (Tropical Philippine Humidity)',
      'Technology': 'LG Dual Inverter Compressor + UVnano™ Fan Sterilization',
      'Smart Control': 'LG ThinQ™ Wi-Fi Humidity Sensor & Auto-Dry',
      'Accessories': 'Dedicated Hose Kit for Drying Wet Shoes & Cabinets',
      'Noise Level': 'Whisper-Quiet 34 dB Low Mode'
    },
    reviews: [
      { buyer: 'Stephanie C.', location: 'Tagaytay', rating: 5, date: '3 days ago', comment: 'A MUST-HAVE sa Tagaytay at rainy season! Zero amag sa closets at natutuyo agad ang sinampay sa loob ng condo.' },
      { buyer: 'Marco D.', location: 'Makati', rating: 5, date: '2 weeks ago', comment: 'The shoe dryer hose attachment works miracles after getting caught in Metro Manila downpours.' }
    ],
    description: 'High-capacity LG Dual Inverter smart dehumidifier that prevents condo mold, dries indoor laundry rapidly during typhoons, and includes a dedicated shoe & closet hose.'
  },
  {
    id: 'ep-lg-frontload-85',
    name: 'LG 8.5kg AI Direct Drive™ Front-Load Inverter Washer',
    brand: 'LG',
    model: 'FV1208S4W',
    category: 'Laundry',
    image: 'assets/products/frontload-washer.png',
    price: 28500,
    originalPrice: null,
    discountPercent: 0,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 8,
    installationFee: 0,
    rating: 5.0,
    reviewCount: 289,
    soldCount: 1120,
    doeRating: 'AI DD™ Inverter · 10-Yr Motor',
    voltageSpec: '230V / 60Hz / 2000W Max (Heater)',
    dimensions: '60 × 56.5 × 85 cm · 66 kg',
    warranty: '1-Year Parts & Labor / 10-Year Direct Drive Motor',
    variants: [
      { id: 'v-white', label: 'Vivace Pearl White (8.5kg)', priceDelta: 0 }
    ],
    shortSpecs: ['8.5kg AI DD™', 'Steam™ Hygiene', '1200 RPM Spin'],
    inTheBox: [
      '1× LG FV1208S4W Front-Load Inverter Washing Machine',
      '1× Cold Water Supply Hose & Drain Elbow Bracket',
      '1× Transit Bolt Wrench & Protective Caps',
      '1× LG 10-Year Direct Drive Warranty Card'
    ],
    fullSpecs: {
      'Capacity': '8.5 kg Stainless Steel Lifters Drum',
      'Drive Motor': 'Beltless Inverter Direct Drive™ (Low Vibration)',
      'Smart Sensing': 'AI DD™ Detects Load Weight & Fabric Softness',
      'Hygiene': 'LG Steam™ Removes 99.9% Dust Mites & Allergens',
      'Connectivity': 'LG ThinQ™ Wi-Fi Cycle Download & Smart Diagnosis'
    },
    reviews: [
      { buyer: 'Camille R.', location: 'Muntinlupa', rating: 5, date: '3 days ago', comment: 'Sobrang gentle sa clothes! Zero lint and halos tuyo na pagkatapos ng 1200 RPM spin. Upgraded my E-Bulsa tier to Plus too!' },
      { buyer: 'Francis T.', location: 'Cebu City', rating: 5, date: '2 weeks ago', comment: 'Super quiet even during spin cycle. Allergy Care steam cycle is a must for baby clothes.' }
    ],
    description: 'Whisper-quiet beltless LG Inverter Direct Drive front-load washer with AI fabric sensing, 99.9% allergen-reducing Steam hygiene, and Wi-Fi ThinQ smart controls.'
  },
  {
    id: 'ep-tcl-tv-55uhd',
    name: 'TCL 55" 4K UHD QLED HDR10+ Google Smart TV',
    brand: 'TCL',
    model: '55P79L',
    category: 'Home Entertainment & Care',
    image: 'assets/products/smart-tv.png',
    price: 32000,
    originalPrice: 36500,
    discountPercent: 12,
    isInverter: false,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 12,
    installationFee: 1000,
    rating: 4.9,
    reviewCount: 410,
    soldCount: 1760,
    doeRating: 'Eco Power 125W QLED',
    voltageSpec: '100–240V / 50–60Hz / 125W',
    dimensions: '122.6 × 71.1 × 7.5 cm · 11.4 kg',
    warranty: '2-Year Official TCL Panel, Parts & Service',
    variants: [
      { id: 'v-stand', label: '55" TV w/ Tabletop Stand', priceDelta: 0 },
      { id: 'v-bracket', label: '55" TV + Heavy-Duty Wall Bracket', priceDelta: 850 }
    ],
    shortSpecs: ['55" 4K QLED', 'Dolby Vision & Atmos', 'Google TV OS'],
    inTheBox: [
      '1× TCL 55P79L 55-inch 4K QLED Google Smart TV',
      '1× Bluetooth Voice Remote Control + Batteries',
      '1× Dual Tabletop Stand Legs & Screws',
      '1× Power Cable, Manual & 2-Year TCL Warranty Card'
    ],
    fullSpecs: {
      'Panel': '55-inch 4K UHD QLED (3840 × 2160) Metallic Bezel-Less',
      'Picture Tech': 'Dolby Vision, HDR10+, HLG, AiPQ Pro Processor',
      'Audio': 'Dolby Atmos + DTS Virtual:X Dual 15W Speakers',
      'Smart OS': 'Official Google TV (Netflix, YouTube, Disney+, Prime)',
      'Connectivity': '3× HDMI 2.1 (eARC), 2× USB, Dual-Band Wi-Fi, BT 5.0'
    },
    reviews: [
      { buyer: 'Kenji W.', location: 'Pasay', rating: 5, date: '1 day ago', comment: 'Grabe ang linaw ng QLED colors for PS5 and Netflix 4K! Super snappy Google TV interface, walang lag.' },
      { buyer: 'Mikaela C.', location: 'Davao City', rating: 5, date: '2 weeks ago', comment: 'Packed securely with thick styro. Delivery team tested the screen right in front of us before leaving.' }
    ],
    description: 'Ultra-slim metallic bezel-less 55-inch 4K QLED Google TV delivering cinema-grade Dolby Vision brightness, rich Dolby Atmos sound, and hands-free voice search.'
  },
  {
    id: 'ep-elba-range-fullgas',
    name: 'Elba 60cm 4-Burner Full Gas Oven Cooking Range (Matte Black)',
    brand: 'Elba',
    model: 'RFCIL 6640 FGB',
    category: 'Large Cooking Appliances',
    image: 'assets/products/elba-range.png',
    price: 32500,
    originalPrice: 36900,
    discountPercent: 12,
    isInverter: false,
    energySaver: false,
    flashDeal: false,
    inStock: false,
    stockCount: 0,
    installationFee: 1500,
    rating: 4.9,
    reviewCount: 128,
    soldCount: 410,
    doeRating: 'Made in Italy Burners',
    voltageSpec: '230V / 60Hz (Ignition & Lamp) + LPG',
    dimensions: '60 × 60 × 85 cm · 48 kg',
    warranty: '2-Year Official Elba PH Warranty',
    variants: [
      { id: 'v-matteblk', label: 'Matte Black Full Gas Oven', priceDelta: 0 }
    ],
    shortSpecs: ['4 Italian Gas Burners', '65L Gas Oven + Grill', 'Cast-Iron Grids'],
    inTheBox: [
      '1× Elba RFCIL 6640 FGB 60cm Matte Black Cooking Range',
      '1× Heavy-Duty Cast-Iron Pan Supports & Wok Ring',
      '1× Enamel Roasting Tray, Chrome Shelf & Rotisserie Skewer',
      '1× Elba 2-Year PH Warranty Certificate'
    ],
    fullSpecs: {
      'Burners': '4 Italian Gas Burners incl. Triple-Ring Rapid Wok Burner',
      'Oven': '65L Thermostatic Gas Oven with Turnspit Rotisserie & Grill',
      'Safety': 'Full Flame-Failure Device (Cooktop + Oven) & Double Glass Door',
      'Grates': 'Heavy-Duty Matte Cast-Iron Pan Supports',
      'Finish': 'Architectural Matte Obsidian Black w/ Glass Lid'
    },
    reviews: [
      { buyer: 'Chef Bianca R.', location: 'Alabang', rating: 5, date: '5 days ago', comment: 'Matte black finish looks straight out of an Italian kitchen! Cast iron grates are rock solid for heavy woks.' },
      { buyer: 'Oscar T.', location: 'Cebu', rating: 5, date: '3 weeks ago', comment: 'Full gas oven means we can still roast chicken even during scheduled power outages.' }
    ],
    description: 'Architectural matte-black 60cm Italian-engineered cooking range featuring heavy cast-iron grates, a triple-ring wok burner, and a 65L rotisserie gas oven.'
  },
  {
    id: 'ep-carrier-split-15hp',
    name: 'Carrier Optima 1.5HP Full DC Split-Type Inverter Aircon',
    brand: 'Carrier',
    model: '42/38CAC012308-1',
    category: 'Cooling & Air Quality',
    image: 'assets/products/split-aircon.png',
    price: 36000,
    originalPrice: 41900,
    discountPercent: 14,
    isInverter: true,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 3,
    installationFee: 2500,
    rating: 5.0,
    reviewCount: 334,
    soldCount: 1350,
    doeRating: '5-Star CSPF 5.42 · Full DC',
    voltageSpec: '230V / 60Hz / 960W Nominal',
    dimensions: '80.5 × 19.4 × 28.5 cm (Indoor) · 8.1 kg',
    warranty: '1-Year Parts & Labor / 5-Year Inverter Compressor',
    variants: [
      { id: 'v-15hp', label: '1.5HP Split Set (18–26 sqm)', priceDelta: 0 }
    ],
    shortSpecs: ['1.5HP Full DC', '5-Star CSPF 5.42', 'Gold Fin Anti-Rust'],
    inTheBox: [
      '1× Carrier Indoor Wall Unit (42CAC012308-1)',
      '1× Carrier Outdoor Condenser Unit (38CAC012308-1)',
      '1× Backlit Wireless Remote + Wall Holder & Batteries',
      '1× Mounting Plate, Drain Joint & Carrier PH Warranty'
    ],
    fullSpecs: {
      'Cooling Capacity': '12,660 kJ/h (Ideal for 18–26 sqm Living/Master Rooms)',
      'Efficiency': '5-Star DOE Energy Label (CSPF 5.42 Full DC Inverter)',
      'Filtration': '3-in-1 Nano Silver + High-Density + Cold Catalyst Filter',
      'Durability': 'Anti-Corrosive Gold Fin Condenser for Tropical Humidity',
      'Smart Watt Cap': 'Econo-Gear Selectable Power Limit (50% / 75% / 100%)'
    },
    reviews: [
      { buyer: 'Engr. Paolo V.', location: 'Quezon City', rating: 5, date: '2 days ago', comment: 'Super lamig kahit 38°C sa labas! Bumaba Meralco bill namin by ~₱1,900/month using the 75% Econo-Gear mode.' },
      { buyer: 'Bea K.', location: 'Santa Rosa, Laguna', rating: 5, date: '1 week ago', comment: 'Added authorized installation at checkout — super neat copper tubing work and huge E-Bulsa points earned!' }
    ],
    description: 'Flagship Carrier Optima full-DC split inverter aircon engineered for Philippine tropical heat, achieving up to 60% electricity savings with selectable Econo-Gear watt caps.'
  },
  {
    id: 'ep-lg-sbs-ref-20',
    name: 'LG 20.0 cu.ft. Side-by-Side Smart Inverter Refrigerator',
    brand: 'LG',
    model: 'RVS-B200MC',
    category: 'Refrigeration',
    image: 'assets/products/side-by-side-ref.png',
    price: 42250,
    originalPrice: 48995,
    discountPercent: 14,
    isInverter: true,
    energySaver: true,
    flashDeal: true,
    inStock: true,
    stockCount: 2,
    installationFee: 0,
    rating: 5.0,
    reviewCount: 194,
    soldCount: 610,
    doeRating: '5-Star DOE · Smart Inverter',
    voltageSpec: '230V / 60Hz / 150W',
    dimensions: '91.3 × 70.5 × 179.0 cm · 94 kg',
    warranty: '1-Year Full / 10-Year Smart Inverter Compressor',
    variants: [
      { id: 'v-matteblk', label: 'Matte Black Steel (20.0 cu.ft.)', priceDelta: 0 }
    ],
    shortSpecs: ['20.0 cu.ft. Side-by-Side', 'LinearCooling™', 'Express Freeze'],
    inTheBox: [
      '1× LG RVS-B200MC 20.0 cu.ft. Side-by-Side Inverter Refrigerator',
      '4× Tempered Glass Shelves + Dual Fresh Crisper Boxes',
      '1× Moving Twist Ice Maker & Door Basket Set',
      '1× LG 10-Year Inverter Compressor Warranty Card'
    ],
    fullSpecs: {
      'Total Capacity': '20.0 cu.ft. (566L) Full-Height Side-by-Side',
      'Cooling Tech': 'LinearCooling™ (±0.5°C Precision) + Multi-Air Flow',
      'Compressor': 'LG Smart Inverter Compressor™ (Quiet & Low Bill)',
      'Controls': 'External Hidden LED Touch Temperature Panel',
      'Finish': 'Luxury Fingerprint-Resistant Matte Black Steel'
    },
    reviews: [
      { buyer: 'Atty. Lorenzo P.', location: 'Greenhills', rating: 5, date: '2 days ago', comment: 'Dream ref for our big family! Kasya dalawang linggong S&R grocery haul at sobrang tahimik.' },
      { buyer: 'Marge F.', location: 'Nuvali, Laguna', rating: 5, date: '2 weeks ago', comment: 'Used MEGABULSA1000 voucher + E-Bulsa Card and instantly leveled up my loyalty tier!' }
    ],
    description: 'Flagship 20.0 cu.ft. matte-black side-by-side inverter refrigerator with LinearCooling temperature stability to lock in produce freshness for up to 7 days.'
  },
  {
    id: 'ep-panasonic-dryer-105',
    name: 'Panasonic 10.5kg Heat Pump Inverter Front-Load Dryer',
    brand: 'Panasonic',
    model: 'NH-XE21R1',
    category: 'Laundry',
    image: 'assets/products/heatpump-dryer.png',
    price: 44900,
    originalPrice: 51995,
    discountPercent: 14,
    isInverter: true,
    energySaver: true,
    flashDeal: false,
    inStock: true,
    stockCount: 2,
    installationFee: 0,
    rating: 5.0,
    reviewCount: 112,
    soldCount: 340,
    doeRating: 'Heat Pump Inverter · 50% Less Energy',
    voltageSpec: '230V / 60Hz / 750W',
    dimensions: '59.8 × 66.5 × 84.5 cm · 54 kg',
    warranty: '1-Year Full / 10-Year Inverter Motor Warranty',
    variants: [
      { id: 'v-obsidian', label: 'Obsidian Matte Black (10.5kg)', priceDelta: 0 }
    ],
    shortSpecs: ['10.5kg Heat Pump', 'Ventless Condo Ready', '65°C Gentle Dry'],
    inTheBox: [
      '1× Panasonic NH-XE21R1 10.5kg Heat Pump Inverter Dryer',
      '1× Internal Condensed Water Tank + Optional Drain Hose',
      '1× Shoe & Delicate Drying Rack Insert',
      '1× Panasonic 10-Year Inverter Motor Warranty Card'
    ],
    fullSpecs: {
      'Drying Capacity': '10.5 kg Family Load (Comforters & Towels Ready)',
      'Technology': 'Low-Temp Heat Pump Inverter (Zero Shrinkage, 50% Lower Watts)',
      'Condo Friendly': '100% Ventless—No Exhaust Duct Drilling Required',
      'Hygiene Mode': 'Hygiene Dry Eliminates 99.9% Bacteria & Dust Mites',
      'Sensors': 'Smart Moisture Sensors Auto-Stop When Clothes Are Dry'
    },
    reviews: [
      { buyer: 'Clarisse G.', location: 'Ortigas', rating: 5, date: '4 days ago', comment: 'No vent hose needed for our condo laundry closet! Soft, fluffy towels kahit bagyo sa labas, and barely adds to Meralco.' },
      { buyer: 'Paolo N.', location: 'Alabang', rating: 5, date: '3 weeks ago', comment: 'Stackable cleanly above a front-load washer. Low-heat pump never shrinks our cotton shirts.' }
    ],
    description: 'Ventless condo-ready 10.5kg Panasonic Heat Pump Inverter dryer that recirculates gentle 65°C warmth to keep fabrics soft and shrink-free at half the energy cost of vented dryers.'
  },
  ...EXTRA_APPLIANCES
];

// Enrich all 102 catalog items with canonical SKU, minor-unit priceCentavos, and release date for Newest sorting
APPLIANCES.forEach((item, index) => {
  item.sku = item.model;
  item.priceCentavos = Math.round(item.price * 100);
  item.originalPriceCentavos = item.originalPrice ? Math.round(item.originalPrice * 100) : null;
  item.installationFeeCentavos = Math.round((item.installationFee || 0) * 100);
  // Staggered 2026 release timestamps so Newest Arrivals highlights the latest catalog entries
  const baseDate = new Date(2026, 2, 1 + index * 2);
  item.addedAt = baseDate.toISOString();
});

/**
 * Authoritative catalog price & variant resolver used by the backend store
 * so checkout totals never rely on untrusted client-submitted prices.
 */
export function resolveCatalogVariant(productId, variantId = null) {
  const product = APPLIANCES.find((p) => p.id === productId);
  if (!product) return null;
  const variants = product.variants && product.variants.length
    ? product.variants
    : [{ id: 'v-default', label: 'Standard PH Unit', priceDelta: 0 }];
  const variant = variants.find((v) => v.id === variantId) || variants[0];
  const unitPriceCentavos = Math.max(0, Math.round((product.price + (variant.priceDelta || 0)) * 100));
  return {
    product,
    variant,
    unitPriceCentavos,
    unitPrice: unitPriceCentavos / 100
  };
}
