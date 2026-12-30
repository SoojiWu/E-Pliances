/**
 * E-Pliances x E-Bulsa — Authoritative Real-Time Store & Order Lifecycle Service
 *
 * - Authoritative Pricing & Inventory:
 *     Computes all line prices in integer centavos from canonical catalog definitions
 *     and verifies/deducts inventory atomically inside Firestore runTransaction
 *     (or local atomic transaction in Demo Guest Mode when Firebase keys are unset).
 * - Duplicate-Order Protection:
 *     Enforces both an in-flight checkout lock and idempotency-key deduplication.
 * - Full Order Lifecycle:
 *     PENDING -> PROCESSING (Paid) -> SHIPPED -> DELIVERED (releases points & updates tier)
 *     or CANCELLED (atomically restocks items & refunds E-Bulsa Card + points).
 */

import {
  isFirebaseConfigured,
  auth,
  db,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from './firebase-config.js';

import {
  APPLIANCES,
  SHIPPING_REGIONS,
  STORE_VOUCHERS,
  WELCOME_BONUS_POINTS,
  WELCOME_VOUCHER_CODES,
  resolveCatalogVariant
} from './data.js';

import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  calculateDeliveryFee,
  calculateVoucherSavings,
  computeCheckoutTotals,
  evaluateVoucherEligibility,
  getTierFromSpend,
  meetsTierRequirement
} from './loyalty.js';

import {
  addCentavos,
  fromCentavos,
  hashPasswordForDemo,
  normalizePHPhone,
  sanitizeText,
  subCentavos,
  toCentavos
} from './validators.js';

const DEMO_DB_KEY = 'epliances_demo_ebulsa_db_v2';
const DEMO_SESSION_KEY = 'epliances_demo_active_uid_v1';
const GUEST_ORDERS_KEY = 'epliances_guest_orders_v1';

export const DEMO_PERSONAS = [
  {
    uid: 'demo_maria_santos',
    label: 'Maria Clara Santos',
    badge: 'Starter · ₱48,500 · 145 pts',
    description: '₱6,500 away from Plus tier · 1 processing order ready to confirm',
    profile: {
      firstName: 'Maria',
      middleName: 'Clara',
      lastName: 'Santos',
      age: 29,
      phone: '0917 842 3319',
      email: 'maria.santos@ebulsa.demo',
      ebulsaCardNumber: '5380 4419 8820 4821',
      balance: 48500,
      loyaltyTier: 'Starter',
      annualSpend: 18500,
      availablePoints: 145,
      pendingPoints: 34,
      kycVerified: true,
      claimedVouchers: ['EPFLASH200'],
      usedVouchers: [],
      welcomePackGranted: false,
      savedShipping: {
        fullName: 'Maria Clara Santos',
        phone: '09178423319',
        regionId: 'ncr',
        address: 'Unit 14B, Ayala Ave., Brgy. Bel-Air, Makati City',
        note: 'Call upon arrival at condo lobby'
      }
    },
    seedOrders: [
      {
        id: 'ORD-EP-20261214-8041',
        uid: 'demo_maria_santos',
        items: [
          {
            id: 'ep-lg-neochef-25inv',
            sku: 'MS2595DIS',
            model: 'MS2595DIS',
            name: 'LG NeoChef 25L Smart Inverter Microwave Oven',
            variantId: 'v-blk',
            variantLabel: 'Smoky Black Tempered Glass',
            image: 'assets/products/microwave.png',
            unitPriceCentavos: 685000,
            price: 6850,
            qty: 1,
            lineTotalCentavos: 685000,
            lineTotal: 6850
          }
        ],
        subtotal: 6850,
        shippingFee: 0,
        installationFee: 0,
        voucherCode: null,
        voucherDiscount: 0,
        discountFromPoints: 0,
        vatIncluded: 733.93,
        totalPaid: 6850,
        paymentMethod: PAYMENT_METHODS.EBULSA_CARD,
        deliveryMethod: 'STANDARD',
        trackingCode: 'EPX-PH-804192',
        deliveryInfo: {
          fullName: 'Maria Clara Santos',
          phone: '09178423319',
          address: 'Unit 14B, Ayala Ave., Brgy. Bel-Air, Makati City',
          region: 'Metro Manila (NCR)',
          note: 'Call upon arrival at condo lobby'
        },
        pointsEarned: 34,
        status: ORDER_STATUSES.SHIPPED,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
      }
    ],
    seedTransactions: [
      {
        id: 'TX-EB-20261214-8041',
        type: 'PURCHASE',
        senderUid: 'demo_maria_santos',
        receiverUid: 'EPLIANCES_MERCHANT',
        merchantName: 'E-Pliances',
        amount: 6850,
        pointsEarned: 34,
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
      }
    ]
  },
  {
    uid: 'demo_carlos_reyes',
    label: 'Carlos Miguel Reyes',
    badge: 'Plus · ₱112,000 · 420 pts',
    description: '₱23,000 away from Volt tier (1 pt / ₱100)',
    profile: {
      firstName: 'Carlos',
      middleName: 'Miguel',
      lastName: 'Reyes',
      age: 35,
      phone: '0918 552 9014',
      email: 'carlos.reyes@ebulsa.demo',
      ebulsaCardNumber: '5380 9102 3341 7394',
      balance: 112000,
      loyaltyTier: 'Plus',
      annualSpend: 52000,
      availablePoints: 420,
      pendingPoints: 0,
      kycVerified: true,
      claimedVouchers: ['EPFLASH200', 'INVERTER500', 'PLUS1200'],
      usedVouchers: [],
      welcomePackGranted: false,
      savedShipping: {
        fullName: 'Carlos Miguel Reyes',
        phone: '09185529014',
        regionId: 'visayas',
        address: '24 Gov. M. Cuenco Ave., Banilad, Cebu City',
        note: 'Guard house drop-off permitted'
      }
    },
    seedOrders: [],
    seedTransactions: []
  }
];

function buildDefaultInventoryMap() {
  const map = {};
  APPLIANCES.forEach((p) => {
    map[p.id] = Math.max(0, Math.floor(Number(p.stockCount) || 0));
  });
  return map;
}

function generateCardNumber() {
  const block = () => String(Math.floor(1000 + Math.random() * 9000));
  return `5380 ${block()} ${block()} ${block()}`;
}

function generateId(prefix) {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}

function timestampToMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid E-Bulsa credentials. Please check your email/phone and password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address or Philippine mobile number.';
    case 'auth/email-already-in-use':
      return 'An E-Bulsa account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase. Check your internet connection.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

function normalizeUserDoc(uid, raw = {}) {
  const annualSpend = Math.max(0, fromCentavos(toCentavos(raw.annualSpend || 0)));
  const resolvedTier = raw.loyaltyTier || getTierFromSpend(annualSpend);
  return {
    uid,
    firstName: sanitizeText(raw.firstName || 'E-Bulsa', 50),
    middleName: sanitizeText(raw.middleName || '', 50),
    lastName: sanitizeText(raw.lastName || 'Member', 50),
    age: Number(raw.age) || 25,
    phone: sanitizeText(raw.phone || '', 30),
    email: sanitizeText(raw.email || '', 120),
    ebulsaCardNumber: sanitizeText(raw.ebulsaCardNumber || generateCardNumber(), 30),
    balance: Math.max(0, fromCentavos(toCentavos(raw.balance || 0))),
    loyaltyTier: resolvedTier,
    annualSpend,
    availablePoints: Math.max(0, Math.floor(Number(raw.availablePoints) || 0)),
    pendingPoints: Math.max(0, Math.floor(Number(raw.pendingPoints) || 0)),
    kycVerified: Boolean(raw.kycVerified),
    claimedVouchers: Array.isArray(raw.claimedVouchers) ? [...new Set(raw.claimedVouchers)] : [],
    usedVouchers: Array.isArray(raw.usedVouchers) ? [...new Set(raw.usedVouchers)] : [],
    welcomePackGranted: Boolean(raw.welcomePackGranted),
    savedShipping: raw.savedShipping || null
  };
}

/**
 * Authoritatively builds snapshot order line items & totals from canonical catalog data
 * (never trusting client-submitted unit prices or subtotals).
 */
function buildAuthoritativeOrderCalculation({
  cartLines,
  deliveryMethod,
  regionId,
  includeInstallation,
  voucherCode,
  paymentMethod,
  tierName,
  availablePoints,
  requestedPoints,
  usedVouchers = []
}) {
  if (!Array.isArray(cartLines) || cartLines.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const snapshotItems = [];
  const requestedByProduct = {};
  let subtotalCentavos = 0;
  let possibleInstallCentavos = 0;
  let hasInverterItem = false;

  for (const line of cartLines) {
    const qty = Math.floor(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1) {
      throw new Error('Order quantities must be positive whole numbers.');
    }

    const resolved = resolveCatalogVariant(line.id, line.variantId);
    if (!resolved) {
      throw new Error(`Product "${line.id}" is no longer available in the catalog.`);
    }

    const { product, variant, unitPriceCentavos, unitPrice } = resolved;
    const lineTotalCentavos = unitPriceCentavos * qty;

    subtotalCentavos = addCentavos(subtotalCentavos, lineTotalCentavos);
    possibleInstallCentavos = addCentavos(possibleInstallCentavos, (product.installationFeeCentavos || 0) * qty);
    if (product.isInverter) hasInverterItem = true;

    requestedByProduct[product.id] = (requestedByProduct[product.id] || 0) + qty;

    snapshotItems.push({
      id: product.id,
      sku: product.sku,
      model: product.model,
      name: product.name,
      variantId: variant.id,
      variantLabel: variant.label,
      image: product.image,
      unitPriceCentavos,
      price: unitPrice,
      qty,
      lineTotalCentavos,
      lineTotal: fromCentavos(lineTotalCentavos)
    });
  }

  const region = SHIPPING_REGIONS.find((r) => r.id === regionId) || SHIPPING_REGIONS[0];
  const subtotalPhp = fromCentavos(subtotalCentavos);
  const shippingFee = calculateDeliveryFee(subtotalPhp, deliveryMethod, region.baseFee);
  const installationFee = includeInstallation && deliveryMethod !== 'PICKUP'
    ? fromCentavos(possibleInstallCentavos)
    : 0;

  let voucherObj = null;
  if (voucherCode) {
    const candidate = STORE_VOUCHERS.find((v) => v.code === voucherCode);
    if (candidate) {
      const check = evaluateVoucherEligibility(candidate, {
        subtotal: subtotalPhp,
        hasInverterItem,
        userTier: tierName,
        usedVouchers,
        isSignedIn: true,
        shippingFee
      });
      if (check.eligible) voucherObj = candidate;
    }
  }

  const savings = calculateVoucherSavings(voucherObj, subtotalPhp, shippingFee);

  const totals = computeCheckoutTotals({
    subtotal: subtotalPhp,
    shippingFee,
    installationFee,
    voucherDiscount: savings.productDiscount,
    shippingVoucherDiscount: savings.shippingDiscount,
    paymentMethod,
    tierName,
    availablePoints,
    requestedPoints
  });

  return {
    snapshotItems,
    requestedByProduct,
    region,
    voucherObj,
    voucherCode: voucherObj ? voucherObj.code : null,
    totals
  };
}

class EPliancesStore {
  constructor() {
    this.firebaseReady = isFirebaseConfigured();
    this.listeners = new Set();
    this.unsubscribes = [];
    this.inFlightCheckout = false;
    this.processedIdempotencyKeys = new Map();

    this.state = {
      initialized: false,
      isLoading: true,
      syncError: null,
      firebaseReady: this.firebaseReady,
      isDemoMode: false,
      user: null,
      orders: [],
      transactions: [],
      inventory: buildDefaultInventoryMap()
    };
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.getSnapshot());
    return () => this.listeners.delete(callback);
  }

  getSnapshot() {
    return {
      ...this.state,
      user: this.state.user ? { ...this.state.user } : null,
      orders: [...this.state.orders],
      transactions: [...this.state.transactions],
      inventory: { ...this.state.inventory }
    };
  }

  getStockForProduct(productId) {
    const val = this.state.inventory[productId];
    return Math.max(0, Math.floor(Number(val ?? 0)));
  }

  emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  init() {
    this._bindNetworkListeners();
    this._startSync();
  }

  _bindNetworkListeners() {
    if (this._networkListenersBound) return;
    this._networkListenersBound = true;
    window.addEventListener('offline', () => {
      this.state.syncError = 'You appear to be offline. Live stock & checkout sync will resume once your internet connection returns.';
      this.emit();
    });
    window.addEventListener('online', () => {
      if (this.state.syncError) {
        this.retrySync();
      }
    });
  }

  _startSync() {
    this.state.isLoading = true;
    this.state.syncError = typeof navigator !== 'undefined' && navigator.onLine === false
      ? 'You appear to be offline. Showing cached E-Pliances catalog.'
      : null;
    this.emit();

    if (this.firebaseReady) {
      this._initFirebaseAuth();
    } else {
      try {
        const dbData = this._ensureDemoDbSeeded();
        this.state.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };
        const activeUid = localStorage.getItem(DEMO_SESSION_KEY);
        if (activeUid) {
          this._syncDemoStateFromStorage(activeUid);
        } else {
          this.state.initialized = true;
          this.state.isLoading = false;
          this.state.orders = this._readGuestOrders();
          this.emit();
        }
      } catch (err) {
        this.state.initialized = true;
        this.state.isLoading = false;
        this.state.syncError = 'Local storage access was blocked. Running with in-memory catalog session.';
        this.emit();
      }

      if (!this._storageListenerBound) {
        this._storageListenerBound = true;
        window.addEventListener('storage', (evt) => {
          if (evt.key === DEMO_DB_KEY || evt.key === DEMO_SESSION_KEY) {
            const latest = this._readDemoDb();
            this.state.inventory = { ...buildDefaultInventoryMap(), ...(latest.inventory || {}) };
            const uid = localStorage.getItem(DEMO_SESSION_KEY);
            if (uid) {
              this._syncDemoStateFromStorage(uid);
            } else {
              this.state.user = null;
              this.state.isDemoMode = false;
              this.state.orders = [];
              this.state.transactions = [];
              this.emit();
            }
          }
        });
      }
    }
  }

  retrySync() {
    this._clearFirestoreListeners();
    this.state.syncError = null;
    this._startSync();
  }

  /* ==================== FIREBASE LIVE SYNC ==================== */
  _clearFirestoreListeners() {
    this.unsubscribes.forEach((fn) => {
      try {
        fn();
      } catch (_) {
        // ignore
      }
    });
    this.unsubscribes = [];
  }

  _initFirebaseAuth() {
    // Subscribe to live Firestore inventory docs if present
    try {
      const unsubProducts = onSnapshot(
        collection(db, 'products'),
        (snap) => {
          const nextInv = { ...buildDefaultInventoryMap() };
          snap.docs.forEach((d) => {
            const data = d.data();
            if (typeof data.stockCount === 'number') {
              nextInv[d.id] = Math.max(0, Math.floor(data.stockCount));
            }
          });
          this.state.inventory = nextInv;
          this.emit();
        },
        () => {
          // Graceful fallback if products collection is not yet populated
        }
      );
      this.unsubscribes.push(unsubProducts);
    } catch (_) {
      // ignore
    }

    onAuthStateChanged(auth, (fbUser) => {
      this._clearFirestoreListeners();

      if (!fbUser) {
        this.state.initialized = true;
        this.state.isLoading = false;
        this.state.isDemoMode = false;
        this.state.user = null;
        this.state.orders = this._readGuestOrders();
        this.state.transactions = [];
        this.emit();
        return;
      }

      const uid = fbUser.uid;
      const userRef = doc(db, 'users', uid);

      const unsubUser = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            this.state.user = normalizeUserDoc(uid, snap.data());
          } else {
            this.state.user = normalizeUserDoc(uid, {
              firstName: fbUser.displayName || 'E-Bulsa',
              lastName: 'User',
              email: fbUser.email || ''
            });
          }
          this.state.initialized = true;
          this.state.isLoading = false;
          this.state.syncError = null;
          this.state.isDemoMode = false;
          this.emit();
        },
        (err) => {
          console.error('[E-Pliances] User onSnapshot error:', err);
          this.state.initialized = true;
          this.state.isLoading = false;
          this.state.syncError = 'Unable to sync live E-Bulsa profile from Firebase. Check your connection and retry.';
          this.emit();
        }
      );

      const ordersQuery = query(collection(db, 'orders'), where('uid', '==', uid));
      const unsubOrders = onSnapshot(
        ordersQuery,
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          rows.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
          this.state.orders = rows;
          this.emit();
        },
        (err) => {
          console.error('[E-Pliances] Orders onSnapshot error:', err);
          this.state.syncError = 'Order history sync was interrupted. Click Retry Connection to refresh.';
          this.emit();
        }
      );

      const txQuery = query(collection(db, 'transactions'), where('senderUid', '==', uid));
      const unsubTx = onSnapshot(
        txQuery,
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          rows.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
          this.state.transactions = rows;
          this.emit();
        },
        (err) => console.error('[E-Pliances] Transactions onSnapshot error:', err)
      );

      this.unsubscribes.push(unsubUser, unsubOrders, unsubTx);
    });
  }

  /* ==================== AUTHENTICATION ==================== */
  async signIn(identifier, password) {
    const cleanId = sanitizeText(identifier, 120);
    const cleanPw = String(password || '');
    if (!cleanId || !cleanPw) {
      throw new Error('Please enter both your email/phone and password.');
    }

    if (!this.firebaseReady) {
      return this._demoSignIn(cleanId, cleanPw);
    }

    let emailToUse = cleanId;
    if (!cleanId.includes('@')) {
      const normalized = normalizePHPhone(cleanId);
      const candidates = Array.from(new Set([
        cleanId,
        normalized,
        normalized.startsWith('0') ? `+63${normalized.slice(1)}` : normalized
      ])).filter(Boolean);

      let resolved = null;
      for (const phoneCandidate of candidates) {
        try {
          const q = query(collection(db, 'users'), where('phone', '==', phoneCandidate));
          const snap = await getDocs(q);
          if (!snap.empty) {
            const data = snap.docs[0].data();
            if (data.email) {
              resolved = data.email;
              break;
            }
          }
        } catch (_) {
          // ignore if rules block unauth phone query
        }
      }
      emailToUse = resolved || `${normalized}@ebulsa.ph`;
    }

    try {
      await signInWithEmailAndPassword(auth, emailToUse, cleanPw);
      return { ok: true };
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  async signUp({ firstName, middleName, lastName, age, phone, email, password }) {
    const cleanFirst = sanitizeText(firstName, 50);
    const cleanMiddle = sanitizeText(middleName, 50);
    const cleanLast = sanitizeText(lastName, 50);
    const cleanPhone = normalizePHPhone(phone);
    const cleanEmail = sanitizeText(email, 120).toLowerCase();
    const cleanAge = Number(age) || 18;

    // New accounts automatically receive 3 FREE Welcome Vouchers + 100 bonus points!
    const userSchemaPayload = {
      firstName: cleanFirst,
      middleName: cleanMiddle,
      lastName: cleanLast,
      age: cleanAge,
      phone: cleanPhone,
      email: cleanEmail,
      ebulsaCardNumber: generateCardNumber(),
      balance: 0,
      loyaltyTier: 'Starter',
      annualSpend: 0,
      availablePoints: WELCOME_BONUS_POINTS,
      pendingPoints: 0,
      kycVerified: false,
      claimedVouchers: [...WELCOME_VOUCHER_CODES, 'EPFLASH200'],
      usedVouchers: [],
      welcomePackGranted: true
    };

    if (!this.firebaseReady) {
      const passwordHash = await hashPasswordForDemo(password);
      return this._demoCreateAccount({
        ...userSchemaPayload,
        balance: 35000,
        kycVerified: true,
        passwordHash
      });
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await setDoc(doc(db, 'users', cred.user.uid), userSchemaPayload, { merge: true });
      return { ok: true, welcomeGranted: true, welcomeVouchers: WELCOME_VOUCHER_CODES, bonusPoints: WELCOME_BONUS_POINTS };
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  /**
   * Claims a storefront or tier-exclusive membership voucher into the active user's wallet.
   */
  async claimMemberVoucher(code) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const voucher = STORE_VOUCHERS.find((v) => v.code === cleanCode);
    if (!voucher) throw new Error(`Voucher code "${cleanCode}" was not found.`);

    const activeUser = this.state.user;
    if (!activeUser) {
      if (voucher.isWelcomeGift) {
        throw new Error('Create a free E-Pliances account to receive your Welcome Gift vouchers!');
      }
      if (voucher.minTier) {
        throw new Error(`Sign in with a ${voucher.minTier} Tier E-Bulsa account to claim ${cleanCode}.`);
      }
      return { ok: true, code: cleanCode, guestOnly: true };
    }

    if (voucher.minTier && !meetsTierRequirement(activeUser.loyaltyTier, voucher.minTier)) {
      throw new Error(`${cleanCode} is exclusive to ${voucher.minTier} Tier members and above.`);
    }
    if (voucher.oneTimeUse && (activeUser.usedVouchers || []).includes(cleanCode)) {
      throw new Error(`${cleanCode} has already been redeemed on a previous order.`);
    }

    const nextClaimed = Array.from(new Set([...(activeUser.claimedVouchers || []), cleanCode]));

    if (this.firebaseReady) {
      await setDoc(doc(db, 'users', activeUser.uid), { claimedVouchers: nextClaimed }, { merge: true });
      return { ok: true, code: cleanCode, voucher };
    }

    const dbData = this._readDemoDb();
    if (dbData.users[activeUser.uid]) {
      dbData.users[activeUser.uid].claimedVouchers = nextClaimed;
      this._writeDemoDb(dbData);
      this._syncDemoStateFromStorage(activeUser.uid);
    }
    return { ok: true, code: cleanCode, voucher };
  }

  _readGuestOrders() {
    try {
      const raw = localStorage.getItem(GUEST_ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  _writeGuestOrders(orders) {
    try {
      localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(orders));
    } catch (_) {
      // ignore
    }
  }

  /**
   * Ingests a real authenticated E-Bulsa user profile returned from the linked E-Bulsa website.
   */
  syncLinkedEBulsaProfile(handoff) {
    if (!handoff || !handoff.uid) return null;
    const dbData = this._readDemoDb();
    const uid = String(handoff.uid);
    const existing = dbData.users[uid] || {};

    const merged = normalizeUserDoc(uid, {
      ...existing,
      firstName: handoff.firstName || existing.firstName || 'E-Bulsa',
      middleName: handoff.middleName !== undefined ? handoff.middleName : (existing.middleName || ''),
      lastName: handoff.lastName || existing.lastName || 'Member',
      age: Number(handoff.age) || existing.age || 25,
      phone: handoff.phone || existing.phone || '',
      email: handoff.email || existing.email || '',
      ebulsaCardNumber: handoff.ebulsaCardNumber || existing.ebulsaCardNumber || generateCardNumber(),
      balance: handoff.balance !== undefined ? Number(handoff.balance) : (existing.balance || 0),
      loyaltyTier: handoff.loyaltyTier || existing.loyaltyTier || 'Starter',
      annualSpend: handoff.annualSpend !== undefined ? Number(handoff.annualSpend) : (existing.annualSpend || 0),
      availablePoints: handoff.availablePoints !== undefined ? Number(handoff.availablePoints) : (existing.availablePoints || 0),
      pendingPoints: handoff.pendingPoints !== undefined ? Number(handoff.pendingPoints) : (existing.pendingPoints || 0),
      kycVerified: handoff.kycVerified !== undefined ? Boolean(handoff.kycVerified) : Boolean(existing.kycVerified),
      claimedVouchers: Array.from(new Set([
        ...(existing.claimedVouchers || []),
        ...(handoff.isNewSignup ? WELCOME_VOUCHER_CODES : []),
        'EPFLASH200'
      ])),
      usedVouchers: existing.usedVouchers || []
    });

    dbData.users[uid] = merged;
    this._writeDemoDb(dbData);
    localStorage.setItem(DEMO_SESSION_KEY, uid);
    this._syncDemoStateFromStorage(uid);
    this.state.isDemoMode = false;
    this.emit();
    return this.state.user;
  }

  async logout() {
    if (this.firebaseReady) {
      await signOut(auth);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    this.state.user = null;
    this.state.isDemoMode = false;
    this.state.orders = this._readGuestOrders();
    this.state.transactions = [];
    this.emit();
  }

  /* ==================== DEMO GUEST MODE (ONLY IF FIREBASE UNSET) ==================== */
  _ensureDemoDbSeeded() {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users) {
          parsed.inventory = { ...buildDefaultInventoryMap(), ...(parsed.inventory || {}) };
          return parsed;
        }
      } catch (_) {
        // re-seed
      }
    }

    const seeded = {
      users: {},
      orders: [],
      transactions: [],
      inventory: buildDefaultInventoryMap()
    };

    DEMO_PERSONAS.forEach((p) => {
      seeded.users[p.uid] = { ...p.profile };
      seeded.orders.push(...p.seedOrders);
      seeded.transactions.push(...p.seedTransactions);
    });

    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  _readDemoDb() {
    return this._ensureDemoDbSeeded();
  }

  _writeDemoDb(data) {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(data));
  }

  _syncDemoStateFromStorage(uid) {
    const dbData = this._readDemoDb();
    this.state.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };
    const rawUser = dbData.users[uid];
    if (!rawUser) {
      localStorage.removeItem(DEMO_SESSION_KEY);
      this.state.initialized = true;
      this.state.isLoading = false;
      this.state.isDemoMode = false;
      this.state.user = null;
      this.state.orders = [];
      this.state.transactions = [];
      this.emit();
      return;
    }

    this.state.initialized = true;
    this.state.isLoading = false;
    this.state.isDemoMode = true;
    this.state.user = normalizeUserDoc(uid, rawUser);
    this.state.orders = dbData.orders
      .filter((o) => o.uid === uid)
      .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
    this.state.transactions = dbData.transactions
      .filter((t) => t.senderUid === uid)
      .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
    this.emit();
  }

  enterDemoGuestMode(personaUid = DEMO_PERSONAS[0].uid) {
    if (this.firebaseReady) {
      throw new Error('Demo Guest Mode is disabled because Firebase is configured.');
    }
    this._ensureDemoDbSeeded();
    localStorage.setItem(DEMO_SESSION_KEY, personaUid);
    this._syncDemoStateFromStorage(personaUid);
    return { ok: true, user: this.state.user };
  }

  async _demoSignIn(identifier, password) {
    const dbData = this._readDemoDb();
    const lower = identifier.toLowerCase();
    const normPhone = normalizePHPhone(identifier);

    const matchedUid = Object.keys(dbData.users).find((uid) => {
      const u = dbData.users[uid];
      return (
        (u.email && u.email.toLowerCase() === lower) ||
        (normPhone && normalizePHPhone(u.phone) === normPhone)
      );
    });

    if (matchedUid) {
      const targetUser = dbData.users[matchedUid];
      if (targetUser.passwordHash) {
        const providedHash = await hashPasswordForDemo(password);
        if (providedHash !== targetUser.passwordHash) {
          throw new Error('Incorrect password for this Demo account.');
        }
      }
      localStorage.setItem(DEMO_SESSION_KEY, matchedUid);
      this._syncDemoStateFromStorage(matchedUid);
      return { ok: true, user: this.state.user };
    }

    const fallbackUid = DEMO_PERSONAS[0].uid;
    localStorage.setItem(DEMO_SESSION_KEY, fallbackUid);
    this._syncDemoStateFromStorage(fallbackUid);
    return { ok: true, user: this.state.user };
  }

  _demoCreateAccount(userPayload) {
    const dbData = this._readDemoDb();
    const duplicate = Object.values(dbData.users).some(
      (u) => u.email && u.email.toLowerCase() === userPayload.email.toLowerCase()
    );
    if (duplicate) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const uid = `demo_usr_${Date.now()}`;
    dbData.users[uid] = userPayload;
    this._writeDemoDb(dbData);
    localStorage.setItem(DEMO_SESSION_KEY, uid);
    this._syncDemoStateFromStorage(uid);
    return {
      ok: true,
      user: this.state.user,
      welcomeGranted: true,
      welcomeVouchers: WELCOME_VOUCHER_CODES,
      bonusPoints: WELCOME_BONUS_POINTS
    };
  }

  topUpDemoBalance(amount = 25000) {
    if (this.firebaseReady || !this.state.user) {
      throw new Error('Demo top-up is only available in Demo Guest Mode.');
    }
    const uid = this.state.user.uid;
    const dbData = this._readDemoDb();
    const user = dbData.users[uid];
    if (!user) throw new Error('Demo user not found.');
    const nextCentavos = addCentavos(toCentavos(user.balance), toCentavos(amount));
    user.balance = fromCentavos(nextCentavos);
    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(uid);
    return { ok: true, newBalance: user.balance };
  }

  async updateSavedShipping({ fullName, phone, regionId = 'ncr', address, note = '' }) {
    const activeUser = this.state.user;
    if (!activeUser) throw new Error('Please sign in to manage your saved shipping details.');

    const cleanPayload = {
      fullName: sanitizeText(fullName, 90),
      phone: normalizePHPhone(phone),
      regionId: sanitizeText(regionId || 'ncr', 20),
      address: sanitizeText(address, 220),
      note: sanitizeText(note, 180)
    };

    if (this.firebaseReady) {
      await setDoc(doc(db, 'users', activeUser.uid), { savedShipping: cleanPayload }, { merge: true });
      return { ok: true, savedShipping: cleanPayload };
    }

    const dbData = this._readDemoDb();
    if (!dbData.users[activeUser.uid]) throw new Error('Demo user profile not found.');
    dbData.users[activeUser.uid].savedShipping = cleanPayload;
    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(activeUser.uid);
    return { ok: true, savedShipping: cleanPayload };
  }

  async clearSavedShipping() {
    const activeUser = this.state.user;
    if (!activeUser) throw new Error('Please sign in first.');

    if (this.firebaseReady) {
      await setDoc(doc(db, 'users', activeUser.uid), { savedShipping: null }, { merge: true });
      return { ok: true };
    }

    const dbData = this._readDemoDb();
    if (dbData.users[activeUser.uid]) {
      dbData.users[activeUser.uid].savedShipping = null;
      this._writeDemoDb(dbData);
      this._syncDemoStateFromStorage(activeUser.uid);
    }
    return { ok: true };
  }

  /* ==================== ATOMIC CHECKOUT + STOCK DEDUCTION ==================== */
  async placeOrder({
    cartLines,
    deliveryMethod = 'STANDARD',
    regionId = 'ncr',
    includeInstallation = false,
    voucherCode = null,
    paymentMethod = PAYMENT_METHODS.EBULSA_CARD,
    paymentMeta = null,
    requestedPoints = 0,
    deliveryInfo = null,
    saveShipping = true,
    idempotencyKey = null
  }) {
    const activeUser = this.state.user;
    if (!activeUser && paymentMethod === PAYMENT_METHODS.EBULSA_CARD) {
      throw new Error('Please sign in with E-Bulsa to pay using your E-Bulsa Card.');
    }

    // Duplicate-order protection: return cached result if same idempotencyKey already succeeded
    if (idempotencyKey && this.processedIdempotencyKeys.has(idempotencyKey)) {
      return this.processedIdempotencyKeys.get(idempotencyKey);
    }

    if (this.inFlightCheckout) {
      throw new Error('An order is already being processed. Please wait a moment.');
    }

    this.inFlightCheckout = true;
    const orderId = generateId('ORD-EP');
    const txId = generateId('TX-EB');
    const trackingCode = `EPX-PH-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const payload = {
        uid: activeUser ? activeUser.uid : 'guest',
        orderId,
        txId,
        trackingCode,
        cartLines,
        deliveryMethod,
        regionId,
        includeInstallation,
        voucherCode,
        paymentMethod,
        paymentMeta,
        requestedPoints: activeUser ? requestedPoints : 0,
        deliveryInfo,
        saveShipping: Boolean(activeUser && saveShipping)
      };

      const result = !activeUser
        ? await this._placeOrderGuest(payload)
        : (this.firebaseReady
            ? await this._placeOrderFirestore(payload)
            : await this._placeOrderDemo(payload));

      if (idempotencyKey) {
        this.processedIdempotencyKeys.set(idempotencyKey, result);
      }
      return result;
    } finally {
      this.inFlightCheckout = false;
    }
  }

  /**
   * Guest Checkout for Cash on Delivery (COD) and Bank Transfer (InstaPay / PESONet).
   * Verifies catalog pricing in integer centavos, deducts live stock atomically, and persists receipt.
   */
  async _placeOrderGuest({
    orderId,
    trackingCode,
    cartLines,
    deliveryMethod,
    regionId,
    includeInstallation,
    voucherCode,
    paymentMethod,
    paymentMeta,
    deliveryInfo
  }) {
    const calc = buildAuthoritativeOrderCalculation({
      cartLines,
      deliveryMethod,
      regionId,
      includeInstallation,
      voucherCode,
      paymentMethod,
      tierName: 'Starter',
      availablePoints: 0,
      requestedPoints: 0,
      usedVouchers: []
    });

    const { snapshotItems, requestedByProduct, totals, voucherCode: appliedVoucher } = calc;

    const dbData = this._readDemoDb();
    dbData.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };
    for (const [productId, neededQty] of Object.entries(requestedByProduct)) {
      const currentStock = Math.max(0, Math.floor(Number(dbData.inventory[productId] ?? 0)));
      if (currentStock < neededQty) {
        const seed = APPLIANCES.find((p) => p.id === productId);
        throw new Error(
          `Insufficient stock for ${seed ? seed.name : productId} (${currentStock} remaining, ${neededQty} requested).`
        );
      }
    }

    for (const [productId, neededQty] of Object.entries(requestedByProduct)) {
      dbData.inventory[productId] = Math.max(0, dbData.inventory[productId] - neededQty);
    }
    this._writeDemoDb(dbData);
    this.state.inventory = { ...dbData.inventory };

    const nowIso = new Date().toISOString();
    const orderRecord = {
      id: orderId,
      uid: 'guest',
      items: snapshotItems,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      installationFee: totals.installationFee,
      voucherCode: appliedVoucher,
      voucherDiscount: totals.voucherDiscount,
      discountFromPoints: 0,
      vatIncluded: totals.vatIncluded,
      totalPaid: totals.totalPaid,
      paymentMethod,
      paymentMeta: paymentMeta || null,
      deliveryMethod,
      trackingCode,
      deliveryInfo: deliveryInfo || null,
      pointsEarned: 0,
      status: ORDER_STATUSES.PENDING,
      createdAt: nowIso
    };

    const guestOrders = this._readGuestOrders();
    guestOrders.unshift(orderRecord);
    this._writeGuestOrders(guestOrders);
    this.state.orders = guestOrders;
    this.emit();

    return {
      orderId,
      txId: null,
      order: orderRecord,
      totals
    };
  }

  async _placeOrderFirestore({
    uid,
    orderId,
    txId,
    trackingCode,
    cartLines,
    deliveryMethod,
    regionId,
    includeInstallation,
    voucherCode,
    paymentMethod,
    paymentMeta,
    requestedPoints,
    deliveryInfo,
    saveShipping
  }) {
    const userRef = doc(db, 'users', uid);
    const orderRef = doc(db, 'orders', orderId);
    const txRef = doc(db, 'transactions', txId);

    return runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) {
        throw new Error('Linked E-Bulsa account document was not found in Firestore.');
      }

      const liveUser = normalizeUserDoc(uid, userSnap.data());
      const calc = buildAuthoritativeOrderCalculation({
        cartLines,
        deliveryMethod,
        regionId,
        includeInstallation,
        voucherCode,
        paymentMethod,
        tierName: liveUser.loyaltyTier,
        availablePoints: liveUser.availablePoints,
        requestedPoints,
        usedVouchers: liveUser.usedVouchers
      });

      const { snapshotItems, requestedByProduct, totals, voucherObj, voucherCode: appliedVoucher } = calc;

      // Authoritative stock check on Firestore products/{productId}
      const stockUpdates = [];
      for (const [productId, neededQty] of Object.entries(requestedByProduct)) {
        const prodRef = doc(db, 'products', productId);
        const prodSnap = await tx.get(prodRef);
        const catalogSeed = APPLIANCES.find((p) => p.id === productId);
        const currentStock = prodSnap.exists() && typeof prodSnap.data().stockCount === 'number'
          ? Math.max(0, Math.floor(prodSnap.data().stockCount))
          : (catalogSeed ? catalogSeed.stockCount : 0);

        if (currentStock < neededQty) {
          throw new Error(
            `Insufficient stock for ${catalogSeed ? catalogSeed.name : productId} (${currentStock} remaining, ${neededQty} requested).`
          );
        }
        stockUpdates.push({ prodRef, nextStock: currentStock - neededQty, productId });
      }

      const balanceCentavos = toCentavos(liveUser.balance);
      if (totals.discountFromPoints > liveUser.availablePoints) {
        throw new Error('Insufficient available E-Bulsa points for redemption.');
      }
      if (paymentMethod === PAYMENT_METHODS.EBULSA_CARD && balanceCentavos < totals.totalPaidCentavos) {
        throw new Error(
          `Insufficient E-Bulsa balance (₱${liveUser.balance.toLocaleString('en-PH')} available, ₱${totals.totalPaid.toLocaleString('en-PH')} required).`
        );
      }

      const nextBalanceCentavos = paymentMethod === PAYMENT_METHODS.EBULSA_CARD
        ? subCentavos(balanceCentavos, totals.totalPaidCentavos)
        : balanceCentavos;

      const userUpdate = {
        balance: fromCentavos(nextBalanceCentavos),
        availablePoints: liveUser.availablePoints - totals.discountFromPoints,
        pendingPoints: liveUser.pendingPoints + totals.pointsEarned
      };

      if (voucherObj && voucherObj.oneTimeUse) {
        userUpdate.usedVouchers = Array.from(new Set([...(liveUser.usedVouchers || []), voucherObj.code]));
      }

      if (saveShipping && deliveryInfo) {
        userUpdate.savedShipping = {
          fullName: deliveryInfo.fullName,
          phone: deliveryInfo.phone,
          regionId,
          address: deliveryInfo.address,
          note: deliveryInfo.note || ''
        };
      }

      tx.update(userRef, userUpdate);

      // Atomically deduct product inventory
      stockUpdates.forEach(({ prodRef, nextStock }) => {
        tx.set(prodRef, { stockCount: nextStock, updatedAt: serverTimestamp() }, { merge: true });
      });

      const initialStatus = paymentMethod === PAYMENT_METHODS.EBULSA_CARD
        ? ORDER_STATUSES.PROCESSING
        : ORDER_STATUSES.PENDING;

      const orderDoc = {
        uid,
        items: snapshotItems,
        subtotal: totals.subtotal,
        shippingFee: totals.shippingFee,
        installationFee: totals.installationFee,
        voucherCode: appliedVoucher,
        voucherDiscount: totals.voucherDiscount,
        discountFromPoints: totals.discountFromPoints,
        vatIncluded: totals.vatIncluded,
        totalPaid: totals.totalPaid,
        paymentMethod,
        paymentMeta: paymentMeta || null,
        deliveryMethod,
        trackingCode,
        deliveryInfo: deliveryInfo || null,
        pointsEarned: totals.pointsEarned,
        status: initialStatus,
        createdAt: serverTimestamp()
      };
      tx.set(orderRef, orderDoc);

      if (paymentMethod === PAYMENT_METHODS.EBULSA_CARD) {
        tx.set(txRef, {
          type: 'PURCHASE',
          senderUid: uid,
          receiverUid: 'EPLIANCES_MERCHANT',
          merchantName: 'E-Pliances',
          amount: totals.totalPaid,
          pointsEarned: totals.pointsEarned,
          status: 'COMPLETED',
          createdAt: serverTimestamp()
        });
      }

      return {
        orderId,
        txId: paymentMethod === PAYMENT_METHODS.EBULSA_CARD ? txId : null,
        order: { id: orderId, ...orderDoc, createdAt: new Date().toISOString() },
        totals
      };
    });
  }

  async _placeOrderDemo({
    uid,
    orderId,
    txId,
    trackingCode,
    cartLines,
    deliveryMethod,
    regionId,
    includeInstallation,
    voucherCode,
    paymentMethod,
    paymentMeta,
    requestedPoints,
    deliveryInfo,
    saveShipping
  }) {
    const dbData = this._readDemoDb();
    const rawUser = dbData.users[uid];
    if (!rawUser) throw new Error('Demo E-Bulsa user not found.');

    const liveUser = normalizeUserDoc(uid, rawUser);
    const calc = buildAuthoritativeOrderCalculation({
      cartLines,
      deliveryMethod,
      regionId,
      includeInstallation,
      voucherCode,
      paymentMethod,
      tierName: liveUser.loyaltyTier,
      availablePoints: liveUser.availablePoints,
      requestedPoints,
      usedVouchers: liveUser.usedVouchers
    });

    const { snapshotItems, requestedByProduct, totals, voucherObj, voucherCode: appliedVoucher } = calc;

    // Atomic stock verification
    dbData.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };
    for (const [productId, neededQty] of Object.entries(requestedByProduct)) {
      const currentStock = Math.max(0, Math.floor(Number(dbData.inventory[productId] ?? 0)));
      if (currentStock < neededQty) {
        const seed = APPLIANCES.find((p) => p.id === productId);
        throw new Error(
          `Insufficient stock for ${seed ? seed.name : productId} (${currentStock} remaining, ${neededQty} requested).`
        );
      }
    }

    const balanceCentavos = toCentavos(liveUser.balance);
    if (totals.discountFromPoints > liveUser.availablePoints) {
      throw new Error('Insufficient available E-Bulsa points for redemption.');
    }
    if (paymentMethod === PAYMENT_METHODS.EBULSA_CARD && balanceCentavos < totals.totalPaidCentavos) {
      throw new Error(
        `Insufficient E-Bulsa balance (₱${liveUser.balance.toLocaleString('en-PH')} available, ₱${totals.totalPaid.toLocaleString('en-PH')} required).`
      );
    }

    // Commit stock deduction
    for (const [productId, neededQty] of Object.entries(requestedByProduct)) {
      dbData.inventory[productId] = Math.max(0, dbData.inventory[productId] - neededQty);
    }

    const nowIso = new Date().toISOString();
    if (paymentMethod === PAYMENT_METHODS.EBULSA_CARD) {
      rawUser.balance = fromCentavos(subCentavos(balanceCentavos, totals.totalPaidCentavos));
    }
    rawUser.availablePoints = liveUser.availablePoints - totals.discountFromPoints;
    rawUser.pendingPoints = liveUser.pendingPoints + totals.pointsEarned;
    if (voucherObj && voucherObj.oneTimeUse) {
      rawUser.usedVouchers = Array.from(new Set([...(liveUser.usedVouchers || []), voucherObj.code]));
    }

    if (saveShipping && deliveryInfo) {
      rawUser.savedShipping = {
        fullName: deliveryInfo.fullName,
        phone: deliveryInfo.phone,
        regionId,
        address: deliveryInfo.address,
        note: deliveryInfo.note || ''
      };
    }

    const initialStatus = paymentMethod === PAYMENT_METHODS.EBULSA_CARD
      ? ORDER_STATUSES.PROCESSING
      : ORDER_STATUSES.PENDING;

    const orderRecord = {
      id: orderId,
      uid,
      items: snapshotItems,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      installationFee: totals.installationFee,
      voucherCode: appliedVoucher,
      voucherDiscount: totals.voucherDiscount,
      discountFromPoints: totals.discountFromPoints,
      vatIncluded: totals.vatIncluded,
      totalPaid: totals.totalPaid,
      paymentMethod,
      paymentMeta: paymentMeta || null,
      deliveryMethod,
      trackingCode,
      deliveryInfo: deliveryInfo || null,
      pointsEarned: totals.pointsEarned,
      status: initialStatus,
      createdAt: nowIso
    };

    dbData.orders.unshift(orderRecord);

    if (paymentMethod === PAYMENT_METHODS.EBULSA_CARD) {
      dbData.transactions.unshift({
        id: txId,
        type: 'PURCHASE',
        senderUid: uid,
        receiverUid: 'EPLIANCES_MERCHANT',
        merchantName: 'E-Pliances',
        amount: totals.totalPaid,
        pointsEarned: totals.pointsEarned,
        status: 'COMPLETED',
        createdAt: nowIso
      });
    }

    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(uid);

    return {
      orderId,
      txId: paymentMethod === PAYMENT_METHODS.EBULSA_CARD ? txId : null,
      order: orderRecord,
      totals
    };
  }

  /* ==================== ORDER LIFECYCLE MUTATIONS ==================== */
  async advanceOrderToShipped(orderId) {
    const activeUser = this.state.user;
    if (!activeUser) {
      const guestOrders = this._readGuestOrders();
      const order = guestOrders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found.');
      if (order.status === ORDER_STATUSES.DELIVERED || order.status === ORDER_STATUSES.CANCELLED) {
        throw new Error('Order can no longer be marked as shipped.');
      }
      order.status = ORDER_STATUSES.SHIPPED;
      order.shippedAt = new Date().toISOString();
      this._writeGuestOrders(guestOrders);
      this.state.orders = guestOrders;
      this.emit();
      return { orderId, status: ORDER_STATUSES.SHIPPED };
    }

    if (this.firebaseReady) {
      const orderRef = doc(db, 'orders', orderId);
      return runTransaction(db, async (tx) => {
        const snap = await tx.get(orderRef);
        if (!snap.exists()) throw new Error('Order not found.');
        const order = snap.data();
        if (order.uid !== activeUser.uid) throw new Error('Unauthorized order access.');
        if (order.status === ORDER_STATUSES.DELIVERED || order.status === ORDER_STATUSES.CANCELLED) {
          throw new Error('Order can no longer be marked as shipped.');
        }
        tx.update(orderRef, { status: ORDER_STATUSES.SHIPPED, shippedAt: serverTimestamp() });
        return { orderId, status: ORDER_STATUSES.SHIPPED };
      });
    }

    const dbData = this._readDemoDb();
    const order = dbData.orders.find((o) => o.id === orderId && o.uid === activeUser.uid);
    if (!order) throw new Error('Order not found.');
    if (order.status === ORDER_STATUSES.DELIVERED || order.status === ORDER_STATUSES.CANCELLED) {
      throw new Error('Order can no longer be marked as shipped.');
    }
    order.status = ORDER_STATUSES.SHIPPED;
    order.shippedAt = new Date().toISOString();
    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(activeUser.uid);
    return { orderId, status: ORDER_STATUSES.SHIPPED };
  }

  async confirmOrderDelivery(orderId) {
    const activeUser = this.state.user;
    if (!activeUser) {
      const guestOrders = this._readGuestOrders();
      const order = guestOrders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found.');
      if (order.status === ORDER_STATUSES.DELIVERED) throw new Error('Delivery already confirmed.');
      if (order.status === ORDER_STATUSES.CANCELLED) throw new Error('Cannot confirm delivery on a cancelled order.');
      order.status = ORDER_STATUSES.DELIVERED;
      order.deliveredAt = new Date().toISOString();
      this._writeGuestOrders(guestOrders);
      this.state.orders = guestOrders;
      this.emit();
      return { orderId, releasedPoints: 0, qualifyingSpend: 0, previousTier: 'Starter', nextTier: 'Starter', upgraded: false, nextAnnualSpend: 0 };
    }

    if (this.firebaseReady) {
      return this._confirmDeliveryFirestore(activeUser.uid, orderId);
    }
    return this._confirmDeliveryDemo(activeUser.uid, orderId);
  }

  async _confirmDeliveryFirestore(uid, orderId) {
    const userRef = doc(db, 'users', uid);
    const orderRef = doc(db, 'orders', orderId);

    return runTransaction(db, async (tx) => {
      const [userSnap, orderSnap] = await Promise.all([tx.get(userRef), tx.get(orderRef)]);
      if (!userSnap.exists()) throw new Error('User profile not found.');
      if (!orderSnap.exists()) throw new Error('Order record not found.');

      const order = orderSnap.data();
      if (order.uid !== uid) throw new Error('Unauthorized order confirmation.');
      if (order.status === ORDER_STATUSES.DELIVERED) {
        throw new Error('Delivery for this order has already been confirmed.');
      }
      if (order.status === ORDER_STATUSES.CANCELLED) {
        throw new Error('Cannot confirm delivery on a cancelled order.');
      }

      const liveUser = normalizeUserDoc(uid, userSnap.data());
      const orderPoints = Math.max(0, Math.floor(Number(order.pointsEarned) || 0));
      const releasedPoints = Math.min(liveUser.pendingPoints, orderPoints);
      const qualifyingCentavos = order.paymentMethod === PAYMENT_METHODS.EBULSA_CARD
        ? subCentavos(
            toCentavos(order.subtotal || 0),
            addCentavos(toCentavos(order.voucherDiscount || 0), toCentavos(order.discountFromPoints || 0))
          )
        : 0;

      const nextPendingPoints = Math.max(0, liveUser.pendingPoints - releasedPoints);
      const nextAvailablePoints = liveUser.availablePoints + releasedPoints;
      const nextAnnualSpend = fromCentavos(addCentavos(toCentavos(liveUser.annualSpend), qualifyingCentavos));
      const previousTier = liveUser.loyaltyTier;
      const nextTier = getTierFromSpend(nextAnnualSpend);

      tx.update(userRef, {
        pendingPoints: nextPendingPoints,
        availablePoints: nextAvailablePoints,
        annualSpend: nextAnnualSpend,
        loyaltyTier: nextTier
      });

      tx.update(orderRef, {
        status: ORDER_STATUSES.DELIVERED,
        deliveredAt: serverTimestamp()
      });

      return {
        orderId,
        releasedPoints,
        qualifyingSpend: fromCentavos(qualifyingCentavos),
        previousTier,
        nextTier,
        upgraded: previousTier !== nextTier,
        nextAnnualSpend
      };
    });
  }

  async _confirmDeliveryDemo(uid, orderId) {
    const dbData = this._readDemoDb();
    const rawUser = dbData.users[uid];
    const order = dbData.orders.find((o) => o.id === orderId && o.uid === uid);

    if (!rawUser) throw new Error('Demo user not found.');
    if (!order) throw new Error('Order not found.');
    if (order.status === ORDER_STATUSES.DELIVERED) {
      throw new Error('Delivery for this order has already been confirmed.');
    }
    if (order.status === ORDER_STATUSES.CANCELLED) {
      throw new Error('Cannot confirm delivery on a cancelled order.');
    }

    const liveUser = normalizeUserDoc(uid, rawUser);
    const orderPoints = Math.max(0, Math.floor(Number(order.pointsEarned) || 0));
    const releasedPoints = Math.min(liveUser.pendingPoints, orderPoints);
    const qualifyingCentavos = order.paymentMethod === PAYMENT_METHODS.EBULSA_CARD
      ? subCentavos(
          toCentavos(order.subtotal || 0),
          addCentavos(toCentavos(order.voucherDiscount || 0), toCentavos(order.discountFromPoints || 0))
        )
      : 0;

    const previousTier = liveUser.loyaltyTier;
    const nextAnnualSpend = fromCentavos(addCentavos(toCentavos(liveUser.annualSpend), qualifyingCentavos));
    const nextTier = getTierFromSpend(nextAnnualSpend);

    rawUser.pendingPoints = Math.max(0, liveUser.pendingPoints - releasedPoints);
    rawUser.availablePoints = liveUser.availablePoints + releasedPoints;
    rawUser.annualSpend = nextAnnualSpend;
    rawUser.loyaltyTier = nextTier;

    order.status = ORDER_STATUSES.DELIVERED;
    order.deliveredAt = new Date().toISOString();

    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(uid);

    return {
      orderId,
      releasedPoints,
      qualifyingSpend: fromCentavos(qualifyingCentavos),
      previousTier,
      nextTier,
      upgraded: previousTier !== nextTier,
      nextAnnualSpend
    };
  }

  /**
   * Atomically cancels an active order, restocks all purchased units,
   * refunds E-Bulsa Card balance & redeemed points, and reverses pending points.
   */
  async cancelOrder(orderId) {
    const activeUser = this.state.user;
    if (!activeUser) {
      const guestOrders = this._readGuestOrders();
      const order = guestOrders.find((o) => o.id === orderId);
      if (!order) throw new Error('Order not found.');
      if (order.status === ORDER_STATUSES.DELIVERED) throw new Error('Delivered orders cannot be cancelled.');
      if (order.status === ORDER_STATUSES.CANCELLED) throw new Error('This order is already cancelled.');
      const dbData = this._readDemoDb();
      dbData.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };
      (order.items || []).forEach((it) => {
        const qty = Math.max(0, Math.floor(Number(it.qty) || 0));
        dbData.inventory[it.id] = (dbData.inventory[it.id] || 0) + qty;
      });
      this._writeDemoDb(dbData);
      this.state.inventory = { ...dbData.inventory };
      order.status = ORDER_STATUSES.CANCELLED;
      order.cancelledAt = new Date().toISOString();
      this._writeGuestOrders(guestOrders);
      this.state.orders = guestOrders;
      this.emit();
      return { orderId, refundedAmount: 0, restoredPoints: 0 };
    }

    if (this.firebaseReady) {
      return this._cancelOrderFirestore(activeUser.uid, orderId);
    }
    return this._cancelOrderDemo(activeUser.uid, orderId);
  }

  async _cancelOrderFirestore(uid, orderId) {
    const userRef = doc(db, 'users', uid);
    const orderRef = doc(db, 'orders', orderId);
    const refundTxRef = doc(db, 'transactions', generateId('TX-RF'));

    return runTransaction(db, async (tx) => {
      const [userSnap, orderSnap] = await Promise.all([tx.get(userRef), tx.get(orderRef)]);
      if (!userSnap.exists() || !orderSnap.exists()) throw new Error('Order or user not found.');
      const order = orderSnap.data();
      if (order.uid !== uid) throw new Error('Unauthorized cancellation attempt.');
      if (order.status === ORDER_STATUSES.DELIVERED) {
        throw new Error('Delivered orders cannot be cancelled.');
      }
      if (order.status === ORDER_STATUSES.CANCELLED) {
        throw new Error('This order is already cancelled.');
      }

      const liveUser = normalizeUserDoc(uid, userSnap.data());
      const restockMap = {};
      (order.items || []).forEach((it) => {
        restockMap[it.id] = (restockMap[it.id] || 0) + Math.max(0, Math.floor(Number(it.qty) || 0));
      });

      const restockOps = [];
      for (const [productId, qty] of Object.entries(restockMap)) {
        const prodRef = doc(db, 'products', productId);
        const prodSnap = await tx.get(prodRef);
        const seed = APPLIANCES.find((p) => p.id === productId);
        const cur = prodSnap.exists() && typeof prodSnap.data().stockCount === 'number'
          ? prodSnap.data().stockCount
          : (seed ? seed.stockCount : 0);
        restockOps.push({ prodRef, nextStock: cur + qty });
      }

      const refundedBalanceCentavos = order.paymentMethod === PAYMENT_METHODS.EBULSA_CARD
        ? toCentavos(order.totalPaid || 0)
        : 0;
      const nextBalance = fromCentavos(addCentavos(toCentavos(liveUser.balance), refundedBalanceCentavos));
      const nextAvailablePoints = liveUser.availablePoints + Math.max(0, Math.floor(Number(order.discountFromPoints) || 0));
      const nextPendingPoints = Math.max(0, liveUser.pendingPoints - Math.max(0, Math.floor(Number(order.pointsEarned) || 0)));

      const nextUsedVouchers = order.voucherCode
        ? (liveUser.usedVouchers || []).filter((c) => c !== order.voucherCode)
        : (liveUser.usedVouchers || []);

      tx.update(userRef, {
        balance: nextBalance,
        availablePoints: nextAvailablePoints,
        pendingPoints: nextPendingPoints,
        usedVouchers: nextUsedVouchers
      });

      restockOps.forEach(({ prodRef, nextStock }) => {
        tx.set(prodRef, { stockCount: nextStock, updatedAt: serverTimestamp() }, { merge: true });
      });

      tx.update(orderRef, {
        status: ORDER_STATUSES.CANCELLED,
        cancelledAt: serverTimestamp()
      });

      if (refundedBalanceCentavos > 0) {
        tx.set(refundTxRef, {
          type: 'REFUND',
          senderUid: uid,
          receiverUid: uid,
          merchantName: `E-Pliances Refund (${orderId})`,
          amount: fromCentavos(refundedBalanceCentavos),
          pointsEarned: 0,
          status: 'COMPLETED',
          createdAt: serverTimestamp()
        });
      }

      return {
        orderId,
        refundedAmount: fromCentavos(refundedBalanceCentavos),
        restoredPoints: Math.max(0, Math.floor(Number(order.discountFromPoints) || 0))
      };
    });
  }

  async _cancelOrderDemo(uid, orderId) {
    const dbData = this._readDemoDb();
    const rawUser = dbData.users[uid];
    const order = dbData.orders.find((o) => o.id === orderId && o.uid === uid);

    if (!rawUser || !order) throw new Error('Order not found.');
    if (order.status === ORDER_STATUSES.DELIVERED) throw new Error('Delivered orders cannot be cancelled.');
    if (order.status === ORDER_STATUSES.CANCELLED) throw new Error('This order is already cancelled.');

    const liveUser = normalizeUserDoc(uid, rawUser);
    dbData.inventory = { ...buildDefaultInventoryMap(), ...(dbData.inventory || {}) };

    (order.items || []).forEach((it) => {
      const qty = Math.max(0, Math.floor(Number(it.qty) || 0));
      dbData.inventory[it.id] = (dbData.inventory[it.id] || 0) + qty;
    });

    const refundedBalanceCentavos = order.paymentMethod === PAYMENT_METHODS.EBULSA_CARD
      ? toCentavos(order.totalPaid || 0)
      : 0;

    rawUser.balance = fromCentavos(addCentavos(toCentavos(liveUser.balance), refundedBalanceCentavos));
    rawUser.availablePoints = liveUser.availablePoints + Math.max(0, Math.floor(Number(order.discountFromPoints) || 0));
    rawUser.pendingPoints = Math.max(0, liveUser.pendingPoints - Math.max(0, Math.floor(Number(order.pointsEarned) || 0)));
    if (order.voucherCode) {
      rawUser.usedVouchers = (liveUser.usedVouchers || []).filter((c) => c !== order.voucherCode);
    }

    order.status = ORDER_STATUSES.CANCELLED;
    order.cancelledAt = new Date().toISOString();

    if (refundedBalanceCentavos > 0) {
      dbData.transactions.unshift({
        id: generateId('TX-RF'),
        type: 'REFUND',
        senderUid: uid,
        receiverUid: uid,
        merchantName: `E-Pliances Refund (${orderId})`,
        amount: fromCentavos(refundedBalanceCentavos),
        pointsEarned: 0,
        status: 'COMPLETED',
        createdAt: new Date().toISOString()
      });
    }

    this._writeDemoDb(dbData);
    this._syncDemoStateFromStorage(uid);

    return {
      orderId,
      refundedAmount: fromCentavos(refundedBalanceCentavos),
      restoredPoints: Math.max(0, Math.floor(Number(order.discountFromPoints) || 0))
    };
  }
}

export const store = new EPliancesStore();
