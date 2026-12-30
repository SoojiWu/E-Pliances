/**
 * E-Pliances — Application Controller (ES6 Entry Point)
 * Coordinates discovery filters, strict stock caps, numeric cart controls,
 * inline form validation, duplicate-order protection, destructive confirmations,
 * Order Confirmation receipt, and 5-state order lifecycle.
 */

import { APPLIANCES, HERO_CAROUSEL_SLIDES, PICKUP_BRANCHES, SHIPPING_REGIONS, STORE_VOUCHERS } from './data.js';
import { getTopSearchSuggestions, searchProducts } from './search.js';
import { getEBulsaMarkSvg } from './product-art.js';
import {
  PAYMENT_METHODS,
  calculateDeliveryFee,
  calculatePointsEarned,
  evaluateVoucherEligibility,
  formatNumber,
  formatPHP
} from './loyalty.js';
import {
  clampQuantity,
  validateCheckoutForm,
  validateSignInForm,
  validateSignUpForm
} from './validators.js';
import { store } from './store.js';
import {
  consumeIncomingEBulsaAuth,
  consumeResumeAction,
  openLinkedEBulsaWallet,
  redirectToEBulsaAuth
} from './site-bridge.js';
import {
  getShelfPreviewCount,
  renderCartDrawer,
  renderCategoryPills,
  renderCheckoutModal,
  renderCompareModal,
  renderCompareTray,
  renderCustomFilterDropdowns,
  renderDemoFallbackSlot,
  renderFooterSyncStatus,
  renderHeroCarousel,
  renderHeroLoyaltyPanel,
  renderNetworkErrorBanner,
  renderOrdersLoyaltyModal,
  renderProductGrid,
  renderQuickViewModal,
  renderSearchSuggestions,
  renderVoucherStrip,
  renderWalletNavSlot,
  renderWelcomeGiftModal,
  setFieldErrors,
  showToast,
  syncCheckoutDynamicAreas
} from './ui.js';

const CART_STORAGE_KEY = 'epliances_cart_v2';
const WISHLIST_STORAGE_KEY = 'epliances_wishlist_v1';
const VOUCHERS_STORAGE_KEY = 'epliances_vouchers_v1';
const PAGE_BATCH_SIZE = 20;
let lastShelfPreviewCount = getShelfPreviewCount();
let searchSugActiveIdx = -1;
let currentSearchSuggestions = [];

let pendingConfirmAction = null;
let carouselAutoTimer = null;
let carouselPaused = false;
function getHolidayCountdownParts() {
  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const diffSec = Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 1000));
  const hours = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');
  return {
    days: '00',
    hours,
    mins,
    secs,
    ribbonLabel: `Daily Flash Ends in ${hours}h : ${mins}m : ${secs}s`
  };
}

function syncLiveCountdownDom() {
  const cd = getHolidayCountdownParts();
  const ribbonEl = document.getElementById('holiday-ribbon-countdown');
  if (ribbonEl) ribbonEl.textContent = cd.ribbonLabel;
  document.querySelectorAll('[data-cd-days]').forEach((el) => { el.textContent = cd.days; });
  document.querySelectorAll('[data-cd-hours]').forEach((el) => { el.textContent = cd.hours; });
  document.querySelectorAll('[data-cd-mins]').forEach((el) => { el.textContent = cd.mins; });
  document.querySelectorAll('[data-cd-secs]').forEach((el) => { el.textContent = cd.secs; });
}

function createIdempotencyKey() {
  return `chk_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

const appState = {
  store: store.getSnapshot(),
  carouselIndex: 0,
  brandSearchQuery: '',
  filters: {
    category: 'All Appliances',
    search: '',
    inverterOnly: false,
    inStockOnly: false,
    flashOnly: false,
    wishlistOnly: false,
    brand: 'all',
    priceRange: 'all',
    sortBy: 'featured'
  },
  cart: loadSavedCart(),
  wishlist: loadSavedList(WISHLIST_STORAGE_KEY),
  guestClaimedVouchers: loadSavedList(VOUCHERS_STORAGE_KEY),
  compareIds: [],
  visibleLimit: PAGE_BATCH_SIZE,
  viewMode: 'grouped',
  expandedCategories: {},
  activeOrdersTab: 'loyalty',
  expandedOrderId: null,
  orderStatusFilter: 'ALL',
  editingShipping: false,
  savingShipping: false,
  quickView: {
    productId: null,
    variantId: null,
    qty: 1,
    regionId: 'ncr',
    tab: 'specs',
    zoomed: false
  },
  checkout: {
    paymentMethod: PAYMENT_METHODS.EBULSA_CARD,
    bankChannel: 'BDO Unibank — Acct #0048-2910-5541 (E-Pliances PH Corp.)',
    bankRef: '',
    deliveryMethod: 'STANDARD',
    regionId: 'ncr',
    pickupBranch: PICKUP_BRANCHES[0],
    includeInstallation: false,
    saveShipping: true,
    appliedVoucherCode: null,
    promoFeedback: '',
    promoFeedbackOk: false,
    requestedPoints: 0,
    submitting: false,
    idempotencyKey: createIdempotencyKey(),
    lastConfirmedOrder: null,
    lastConfirmedTxId: null,
    delivery: {
      fullName: '',
      phone: '',
      address: '',
      note: ''
    }
  }
};

function getMergedClaimedVouchers() {
  if (appState.store.user) {
    return Array.from(new Set(appState.store.user.claimedVouchers || []));
  }
  return Array.from(new Set(appState.guestClaimedVouchers || []));
}

function closeAllCustomDropdowns(exceptRoot = null) {
  document.querySelectorAll('.custom-dd.is-open').forEach((dd) => {
    if (exceptRoot && dd === exceptRoot) return;
    dd.classList.remove('is-open');
    dd.querySelector('.custom-dd-trigger')?.setAttribute('aria-expanded', 'false');
  });
}

function loadSavedList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveList(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch (_) {
    // ignore
  }
}

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = APPLIANCES.find((p) => p.id === entry.id);
        if (!product) return null;
        const variant = (product.variants || []).find((v) => v.id === entry.variantId) || product.variants?.[0];
        const variantId = variant ? variant.id : 'default';
        const variantLabel = variant ? variant.label : '';
        const unitPrice = product.price + (variant?.priceDelta || 0);
        return {
          ...product,
          price: unitPrice,
          variantId,
          variantLabel,
          cartKey: `${product.id}::${variantId}`,
          qty: Math.max(1, Math.min(20, Math.floor(Number(entry.qty) || 1)))
        };
      })
      .filter(Boolean);
  } catch (_) {
    return [];
  }
}

function saveCart() {
  try {
    const slim = appState.cart.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      qty: item.qty
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(slim));
  } catch (_) {
    // ignore
  }
}

function getActiveTier() {
  return appState.store.user ? appState.store.user.loyaltyTier : 'Starter';
}

function getLiveStock(productId) {
  return appState.store.inventory[productId] ?? 0;
}

function getCartQtyForProduct(productId, excludeCartKey = null) {
  return appState.cart.reduce((sum, item) => {
    if (item.id !== productId) return sum;
    if (excludeCartKey && item.cartKey === excludeCartKey) return sum;
    return sum + item.qty;
  }, 0);
}

/**
 * Keeps persisted cart quantities strictly bounded by live stock if stock changes.
 */
function reconcileCartWithInventory() {
  let changed = false;
  const nextCart = [];
  const runningByProduct = {};

  for (const item of appState.cart) {
    const stock = getLiveStock(item.id);
    const used = runningByProduct[item.id] || 0;
    const remaining = Math.max(0, stock - used);
    if (remaining <= 0) {
      changed = true;
      continue;
    }
    const clamped = Math.min(item.qty, remaining);
    if (clamped !== item.qty) {
      changed = true;
    }
    runningByProduct[item.id] = used + clamped;
    nextCart.push({ ...item, qty: clamped });
  }

  if (changed) {
    appState.cart = nextCart;
    saveCart();
  }
}

function getFilteredProducts() {
  const {
    category,
    search,
    inverterOnly,
    inStockOnly,
    flashOnly,
    wishlistOnly,
    brand,
    priceRange,
    sortBy
  } = appState.filters;
  const q = search.trim();
  const activeTier = getActiveTier();

  let list = APPLIANCES.filter((p) => {
    const liveStock = getLiveStock(p.id);
    if (category !== 'All Appliances' && p.category !== category) return false;
    if (inverterOnly && !p.isInverter) return false;
    if (inStockOnly && liveStock <= 0) return false;
    if (flashOnly && !p.flashDeal) return false;
    if (wishlistOnly && !appState.wishlist.includes(p.id)) return false;
    if (brand !== 'all' && p.brand !== brand) return false;

    if (priceRange === 'under-1000' && p.price >= 1000) return false;
    if (priceRange === '1000-10000' && (p.price < 1000 || p.price > 10000)) return false;
    if (priceRange === '10000-25000' && (p.price < 10000 || p.price > 25000)) return false;
    if (priceRange === 'over-25000' && p.price < 25000) return false;
    return true;
  });

  if (q) {
    // Smart relevance-ranked search (word boundaries, PH appliance synonyms & typo fallback)
    const ranked = searchProducts(list, q);
    list = ranked.map((r) => r.product);
  }

  switch (sortBy) {
    case 'newest':
      list = [...list].sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
      break;
    case 'top-sales':
      list = [...list].sort((a, b) => b.soldCount - a.soldCount);
      break;
    case 'top-rated':
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'price-asc':
      list = [...list].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list = [...list].sort((a, b) => b.price - a.price);
      break;
    case 'discount':
      list = [...list].sort((a, b) => b.discountPercent - a.discountPercent || a.price - b.price);
      break;
    case 'points':
      list = [...list].sort(
        (a, b) => calculatePointsEarned(b.price, activeTier) - calculatePointsEarned(a.price, activeTier)
      );
      break;
    default:
      // Keep exact relevance order while searching; otherwise sort cleanly by price
      if (!q) {
        list = [...list].sort((a, b) => a.price - b.price);
      }
      break;
  }

  return list;
}

/* ==================== OVERLAY & CONFIRMATION MODAL ==================== */
function openOverlay(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeOverlay(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  if (id === 'checkout-modal-backdrop') {
    appState.checkout.lastConfirmedOrder = null;
    appState.checkout.lastConfirmedTxId = null;
  }
  const anyStillOpen = Boolean(document.querySelector('.overlay-backdrop.is-open'));
  if (!anyStillOpen) {
    document.body.classList.remove('modal-open');
  }
}

function isOverlayOpen(id) {
  const el = document.getElementById(id);
  return Boolean(el && el.classList.contains('is-open'));
}

function openConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm }) {
  const titleEl = document.getElementById('confirm-modal-title');
  const msgEl = document.getElementById('confirm-modal-message');
  const proceedBtn = document.getElementById('confirm-modal-proceed-btn');
  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.textContent = message;
  if (proceedBtn) {
    proceedBtn.disabled = false;
    proceedBtn.textContent = confirmLabel;
  }
  pendingConfirmAction = onConfirm;
  openOverlay('confirm-modal-backdrop');
}

/* ==================== RENDER PIPELINE ==================== */
function renderCatalogSection() {
  const activeTier = getActiveTier();
  renderCategoryPills(APPLIANCES, appState.filters.category);
  renderCustomFilterDropdowns(APPLIANCES, appState.filters, appState.brandSearchQuery);
  renderProductGrid(
    getFilteredProducts(),
    APPLIANCES.length,
    activeTier,
    appState.filters,
    appState.wishlist,
    appState.compareIds,
    appState.store.inventory,
    appState.visibleLimit,
    appState.viewMode,
    appState.expandedCategories,
    appState.store.isLoading
  );
  const compareProducts = appState.compareIds
    .map((id) => APPLIANCES.find((p) => p.id === id))
    .filter(Boolean);
  renderCompareTray(compareProducts);
}

function renderOrdersModalView() {
  renderOrdersLoyaltyModal(
    appState.store,
    appState.activeOrdersTab,
    appState.expandedOrderId,
    getMergedClaimedVouchers(),
    {
      editingShipping: appState.editingShipping,
      orderStatusFilter: appState.orderStatusFilter
    }
  );
}

function renderQuickViewCurrent() {
  if (!appState.quickView.productId) return;
  const prod = APPLIANCES.find((p) => p.id === appState.quickView.productId);
  if (prod) {
    renderQuickViewModal(
      prod,
      getActiveTier(),
      appState.quickView,
      appState.store.inventory,
      getCartQtyForProduct(prod.id)
    );
  }
}

function renderAll() {
  reconcileCartWithInventory();
  const activeTier = getActiveTier();
  const mergedVouchers = getMergedClaimedVouchers();

  const saved = appState.store.user?.savedShipping;
  if (saved && !appState.checkout.delivery.address) {
    appState.checkout.delivery = {
      fullName: saved.fullName || '',
      phone: saved.phone || '',
      address: saved.address || '',
      note: saved.note || ''
    };
    if (saved.regionId) appState.checkout.regionId = saved.regionId;
  }

  renderWalletNavSlot(appState.store);
  renderNetworkErrorBanner(appState.store);
  renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
  renderHeroLoyaltyPanel(appState.store, mergedVouchers);
  renderVoucherStrip(mergedVouchers, appState.store);
  syncLiveCountdownDom();
  renderFooterSyncStatus(appState.store);
  renderCatalogSection();
  renderCartDrawer(appState.cart, activeTier, appState.store.inventory);

  if (isOverlayOpen('orders-modal-backdrop')) {
    renderOrdersModalView();
  }
  if (isOverlayOpen('checkout-modal-backdrop')) {
    renderCheckoutModal(appState.cart, appState.store, appState.checkout, mergedVouchers);
  }
  if (isOverlayOpen('quickview-modal-backdrop') && appState.quickView.productId) {
    renderQuickViewCurrent();
  }
  if (isOverlayOpen('compare-modal-backdrop')) {
    const compareProducts = appState.compareIds
      .map((id) => APPLIANCES.find((p) => p.id === id))
      .filter(Boolean);
    renderCompareModal(compareProducts, activeTier, appState.store.inventory);
  }
}

/* ==================== CART WITH STRICT STOCK GUARDS ==================== */
function addToCart(productId, variantId = null, qty = 1, silent = false) {
  const product = APPLIANCES.find((p) => p.id === productId);
  if (!product) return false;

  const liveStock = getLiveStock(productId);
  if (liveStock <= 0) {
    showToast('Out of Stock', `${product.name} is currently unavailable.`, 'error');
    return false;
  }

  const variant = (product.variants || []).find((v) => v.id === variantId) || product.variants?.[0];
  const resolvedVariantId = variant ? variant.id : 'default';
  const variantLabel = variant ? variant.label : '';
  const unitPrice = product.price + (variant?.priceDelta || 0);
  const cartKey = `${product.id}::${resolvedVariantId}`;

  const totalAlreadyInCart = getCartQtyForProduct(productId);
  const remainingRoom = Math.max(0, liveStock - totalAlreadyInCart);

  if (remainingRoom <= 0) {
    showToast('Stock Limit Reached', `Only ${liveStock} unit(s) of ${product.name} available in stock.`, 'error');
    return false;
  }

  const safeAdd = Math.min(Math.max(1, Math.floor(Number(qty) || 1)), remainingRoom);
  const existing = appState.cart.find((c) => c.cartKey === cartKey);
  if (existing) {
    existing.qty = clampQuantity(existing.qty + safeAdd, liveStock);
  } else {
    appState.cart.push({
      ...product,
      price: unitPrice,
      variantId: resolvedVariantId,
      variantLabel,
      cartKey,
      qty: safeAdd
    });
  }

  saveCart();
  renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);

  if (safeAdd < qty) {
    showToast('Quantity Capped to Stock', `Added ${safeAdd} unit(s) — only ${liveStock} available.`, 'yellow');
  } else if (!silent) {
    showToast('Added to Cart', `${safeAdd}× ${product.name} (${formatPHP(unitPrice)})`, 'success');
  }
  return true;
}

function setCartItemQty(cartKey, targetQty) {
  const idx = appState.cart.findIndex((c) => c.cartKey === cartKey);
  if (idx === -1) return;
  const item = appState.cart[idx];
  const liveStock = getLiveStock(item.id);
  const otherVariantsQty = getCartQtyForProduct(item.id, cartKey);
  const maxForLine = Math.max(0, liveStock - otherVariantsQty);

  if (targetQty <= 0) {
    appState.cart.splice(idx, 1);
  } else if (targetQty > maxForLine) {
    item.qty = Math.max(1, maxForLine);
    showToast('Stock Limit Reached', `Capped at ${item.qty} unit(s) available for ${item.name}.`, 'error');
  } else {
    item.qty = clampQuantity(targetQty, maxForLine);
  }

  saveCart();
  renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);
}

function updateCartQty(cartKey, delta) {
  const item = appState.cart.find((c) => c.cartKey === cartKey);
  if (!item) return;
  setCartItemQty(cartKey, item.qty + delta);
}

function removeFromCart(cartKey) {
  appState.cart = appState.cart.filter((c) => c.cartKey !== cartKey);
  saveCart();
  renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);
}

function toggleWishlist(productId) {
  const idx = appState.wishlist.indexOf(productId);
  const product = APPLIANCES.find((p) => p.id === productId);
  if (idx === -1) {
    appState.wishlist.push(productId);
    showToast('Saved to Wishlist', product ? product.name : 'Appliance saved');
  } else {
    appState.wishlist.splice(idx, 1);
  }
  saveList(WISHLIST_STORAGE_KEY, appState.wishlist);
  renderCatalogSection();
}

function toggleCompare(productId) {
  const idx = appState.compareIds.indexOf(productId);
  if (idx !== -1) {
    appState.compareIds.splice(idx, 1);
  } else {
    if (appState.compareIds.length >= 3) {
      showToast('Compare Limit Reached', 'You can compare up to 3 appliances side-by-side.', 'error');
      return;
    }
    appState.compareIds.push(productId);
  }
  renderCatalogSection();
}

async function claimVoucher(code) {
  try {
    const res = await store.claimMemberVoucher(code);
    if (res.guestOnly && !appState.guestClaimedVouchers.includes(code)) {
      appState.guestClaimedVouchers.push(code);
      saveList(VOUCHERS_STORAGE_KEY, appState.guestClaimedVouchers);
    }
    const v = STORE_VOUCHERS.find((x) => x.code === code);
    showToast('Voucher Claimed!', v ? `${v.title} (${v.code}) ready in your wallet.` : code, 'yellow');
  } catch (err) {
    showToast('Voucher Locked', err.message, 'error');
  } finally {
    renderVoucherStrip(getMergedClaimedVouchers(), appState.store);
    if (isOverlayOpen('orders-modal-backdrop')) {
      renderOrdersModalView();
    }
  }
}

async function handleManualPromoApply() {
  const input = document.getElementById('chk-promo-input');
  const rawCode = String(input?.value || '').trim().toUpperCase();
  if (!rawCode) {
    appState.checkout.promoFeedback = 'Enter a voucher code to apply.';
    appState.checkout.promoFeedbackOk = false;
    syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
    return;
  }

  const voucher = STORE_VOUCHERS.find((v) => v.code === rawCode);
  if (!voucher) {
    appState.checkout.promoFeedback = `Voucher code "${rawCode}" is not valid.`;
    appState.checkout.promoFeedbackOk = false;
    syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
    return;
  }

  const subtotal = appState.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const hasInverterItem = appState.cart.some((i) => i.isInverter);
  const selectedRegion = SHIPPING_REGIONS.find((r) => r.id === appState.checkout.regionId) || SHIPPING_REGIONS[0];
  const shippingFee = calculateDeliveryFee(subtotal, appState.checkout.deliveryMethod, selectedRegion.baseFee);
  const check = evaluateVoucherEligibility(voucher, {
    subtotal,
    hasInverterItem,
    userTier: getActiveTier(),
    usedVouchers: appState.store.user?.usedVouchers || [],
    isSignedIn: Boolean(appState.store.user),
    shippingFee
  });

  if (!check.eligible) {
    appState.checkout.promoFeedback = check.reason;
    appState.checkout.promoFeedbackOk = false;
    syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
    return;
  }

  try {
    const res = await store.claimMemberVoucher(rawCode);
    if (res.guestOnly && !appState.guestClaimedVouchers.includes(rawCode)) {
      appState.guestClaimedVouchers.push(rawCode);
      saveList(VOUCHERS_STORAGE_KEY, appState.guestClaimedVouchers);
    }
  } catch (_) {
    // ignore claim error if already eligible
  }

  appState.checkout.appliedVoucherCode = rawCode;
  appState.checkout.promoFeedback = `✓ Applied ${voucher.code} (${voucher.title})!`;
  appState.checkout.promoFeedbackOk = true;
  if (input) input.value = '';
  syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
}

/* ==================== MODAL OPENERS ==================== */
function setAuthError(msg) {
  const box = document.getElementById('auth-error-box');
  if (!box) return;
  if (!msg) {
    box.textContent = '';
    box.classList.add('is-hidden');
  } else {
    box.textContent = msg;
    box.classList.remove('is-hidden');
  }
}

function clearAuthFieldErrors() {
  setFieldErrors({
    'signin-identifier': '',
    'signin-password': '',
    'signup-first': '',
    'signup-last': '',
    'signup-age': '',
    'signup-phone': '',
    'signup-email': '',
    'signup-password': ''
  });
}

function switchAuthTab(tabName) {
  setAuthError('');
  clearAuthFieldErrors();
  const isSignup = tabName === 'signup';
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    const active = btn.getAttribute('data-auth-tab') === tabName;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.getElementById('ebulsa-signin-form')?.classList.toggle('is-hidden', isSignup);
  document.getElementById('ebulsa-signup-form')?.classList.toggle('is-hidden', !isSignup);
}

function openAuthModal(defaultTab = 'signin') {
  setAuthError('');
  switchAuthTab(defaultTab);
  renderDemoFallbackSlot(appState.store.firebaseReady);
  openOverlay('auth-modal-backdrop');
}

function openOrdersModal(tab = 'loyalty') {
  appState.activeOrdersTab = tab;
  appState.editingShipping = false;
  renderOrdersModalView();
  openOverlay('orders-modal-backdrop');
}

function openQuickView(productId) {
  const prod = APPLIANCES.find((p) => p.id === productId);
  if (!prod) return;
  appState.quickView = {
    productId,
    variantId: prod.variants?.[0]?.id || 'default',
    qty: 1,
    regionId: appState.checkout.regionId || 'ncr',
    tab: 'specs',
    zoomed: false
  };
  renderQuickViewCurrent();
  openOverlay('quickview-modal-backdrop');
}

function openCheckoutModal() {
  reconcileCartWithInventory();
  if (appState.cart.length === 0) {
    showToast('Your cart is empty', 'Add an in-stock appliance before checking out.', 'error');
    return;
  }
  closeOverlay('cart-drawer-backdrop');
  closeOverlay('quickview-modal-backdrop');

  appState.checkout.requestedPoints = 0;
  appState.checkout.promoFeedback = '';
  appState.checkout.promoFeedbackOk = false;
  appState.checkout.lastConfirmedOrder = null;
  appState.checkout.lastConfirmedTxId = null;
  appState.checkout.idempotencyKey = createIdempotencyKey();

  renderCheckoutModal(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
  openOverlay('checkout-modal-backdrop');
}

/* ==================== CHECKOUT EXECUTION (VALIDATED + IDEMPOTENT) ==================== */
async function handlePlaceOrder() {
  if (appState.checkout.submitting) return;

  const errBox = document.getElementById('chk-error-box');
  const setErr = (msg) => {
    if (!errBox) return;
    if (!msg) {
      errBox.textContent = '';
      errBox.classList.add('is-hidden');
    } else {
      errBox.textContent = msg;
      errBox.classList.remove('is-hidden');
    }
  };
  setErr('');

  if (appState.checkout.paymentMethod === PAYMENT_METHODS.EBULSA_CARD && !appState.store.user) {
    redirectToEBulsaAuth({ mode: 'login', resume: 'checkout' });
    return;
  }

  const fullName = document.getElementById('chk-fullname')?.value || '';
  const phone = document.getElementById('chk-phone')?.value || '';
  const address = document.getElementById('chk-address')?.value || '';
  const note = document.getElementById('chk-note')?.value || '';
  const pickupBranch = document.getElementById('chk-pickup-branch')?.value || appState.checkout.pickupBranch;

  const validation = validateCheckoutForm({
    fullName,
    phone,
    address,
    note,
    deliveryMethod: appState.checkout.deliveryMethod,
    pickupBranch
  });

  setFieldErrors({
    'chk-fullname': validation.errors.fullName || '',
    'chk-phone': validation.errors.phone || '',
    'chk-address': validation.errors.address || '',
    'chk-pickup-branch': validation.errors.pickupBranch || ''
  });

  if (!validation.valid) {
    setErr('Please fix the highlighted checkout fields above before placing your order.');
    return;
  }

  appState.checkout.delivery = {
    fullName: validation.clean.fullName,
    phone: validation.clean.phone,
    address: appState.checkout.deliveryMethod === 'PICKUP' ? address : validation.clean.address,
    note: validation.clean.note
  };
  appState.checkout.pickupBranch = pickupBranch;

  const submitBtn = document.getElementById('place-order-submit-btn');
  appState.checkout.submitting = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Verifying Stock & Processing…';
  }

  try {
    const cartLines = appState.cart.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      qty: item.qty
    }));

    const paymentMeta = appState.checkout.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER
      ? {
          channel: document.getElementById('chk-bank-channel')?.value || appState.checkout.bankChannel,
          reference: (document.getElementById('chk-bank-ref')?.value || appState.checkout.bankRef || '').trim()
        }
      : null;

    const result = await store.placeOrder({
      cartLines,
      deliveryMethod: appState.checkout.deliveryMethod,
      regionId: appState.checkout.regionId,
      includeInstallation: appState.checkout.includeInstallation,
      voucherCode: appState.checkout.appliedVoucherCode,
      paymentMethod: appState.checkout.paymentMethod,
      paymentMeta,
      requestedPoints: appState.checkout.requestedPoints,
      deliveryInfo: validation.clean,
      saveShipping: appState.checkout.saveShipping,
      idempotencyKey: appState.checkout.idempotencyKey
    });

    appState.cart = [];
    appState.checkout.requestedPoints = 0;
    appState.checkout.includeInstallation = false;
    appState.checkout.appliedVoucherCode = null;
    appState.checkout.lastConfirmedOrder = result.order;
    appState.checkout.lastConfirmedTxId = result.txId;
    saveCart();

    renderAll();

    const ptsText = result.totals.pointsEarned > 0
      ? `+${formatNumber(result.totals.pointsEarned)} pending pts added — confirm delivery to credit!`
      : 'Stock deducted and order receipt generated.';
    showToast(`Order ${result.orderId} Confirmed!`, ptsText, result.totals.pointsEarned > 0 ? 'yellow' : 'success');
  } catch (err) {
    setErr(err.message || 'Unable to complete checkout. Please try again.');
  } finally {
    appState.checkout.submitting = false;
    if (!appState.checkout.lastConfirmedOrder) {
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
    }
  }
}

/* ==================== ORDER LIFECYCLE HANDLERS ==================== */
async function handleAdvanceShipped(orderId, btn) {
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Updating…';
  }
  try {
    await store.advanceOrderToShipped(orderId);
    showToast('Order Shipped', `Order ${orderId} is now in transit.`, 'success');
  } catch (err) {
    showToast('Update Failed', err.message || 'Could not update status.', 'error');
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Mark Shipped';
    }
  }
}

async function handleConfirmDelivery(orderId, triggerBtn) {
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Confirming…';
  }
  try {
    const res = await store.confirmOrderDelivery(orderId);
    const tierNote = res.upgraded
      ? ` Tier Upgraded: ${res.previousTier} → ${res.nextTier}!`
      : '';
    const ptsNote = res.releasedPoints > 0
      ? `+${formatNumber(res.releasedPoints)} pts moved to Available Points.${tierNote}`
      : `Delivery confirmed.${tierNote}`;
    showToast('Delivery Confirmed!', ptsNote, res.upgraded ? 'yellow' : 'success');
  } catch (err) {
    showToast('Confirmation Failed', err.message || 'Please try again.', 'error');
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = 'Confirm Delivery';
    }
  }
}

function promptCancelOrder(orderId) {
  openConfirmDialog({
    title: `Cancel Order ${orderId}?`,
    message: 'Cancelling this order will immediately restore the purchased units back into live inventory and refund any E-Bulsa Card payment or redeemed points.',
    confirmLabel: 'Yes, Cancel Order',
    onConfirm: async () => {
      const res = await store.cancelOrder(orderId);
      const refundMsg = res.refundedAmount > 0
        ? `Refunded ${formatPHP(res.refundedAmount, true)} to E-Bulsa & restored stock.`
        : 'Order cancelled and inventory restocked.';
      showToast(`Order ${orderId} Cancelled`, refundMsg, 'success');
    }
  });
}

async function handleSavedShippingSubmit(form) {
  if (appState.savingShipping) return;
  const fullName = document.getElementById('prof-ship-name')?.value || '';
  const phone = document.getElementById('prof-ship-phone')?.value || '';
  const regionId = document.getElementById('prof-ship-region')?.value || 'ncr';
  const address = document.getElementById('prof-ship-address')?.value || '';
  const note = document.getElementById('prof-ship-note')?.value || '';

  const check = validateCheckoutForm({
    fullName,
    phone,
    address,
    note,
    deliveryMethod: 'STANDARD'
  });

  setFieldErrors({
    'prof-ship-name': check.errors.fullName || '',
    'prof-ship-phone': check.errors.phone || '',
    'prof-ship-address': check.errors.address || ''
  });

  if (!check.valid) return;

  const btn = document.getElementById('save-shipping-submit-btn');
  appState.savingShipping = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Saving…';
  }
  try {
    await store.updateSavedShipping({
      fullName: check.clean.fullName,
      phone: check.clean.phone,
      regionId,
      address: check.clean.address,
      note: check.clean.note
    });
    appState.checkout.delivery = {
      fullName: check.clean.fullName,
      phone: check.clean.phone,
      address: check.clean.address,
      note: check.clean.note
    };
    appState.checkout.regionId = regionId;
    appState.editingShipping = false;
    renderOrdersModalView();
    showToast('Shipping Profile Saved', 'Your recipient and address details will auto-fill at checkout.', 'success');
  } catch (err) {
    showToast('Could Not Save Address', err.message || 'Please try again.', 'error');
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Save Shipping Details';
    }
  } finally {
    appState.savingShipping = false;
  }
}

/* ==================== EVENT WIRING ==================== */
function bindEvents() {
  document.getElementById('brand-reset-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    resetAllFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Search (Smart Relevance + Live Dropdown + Enter Jump to #1 Result)
  const searchInput = document.getElementById('catalog-search');
  const clearSearchBtn = document.getElementById('search-clear-btn');
  const searchSuggestionsBox = document.getElementById('search-suggestions');

  function hideSearchSuggestions() {
    searchSugActiveIdx = -1;
    searchSuggestionsBox?.classList.add('is-hidden');
  }

  function updateSearchSuggestions(query) {
    const { items, total } = getTopSearchSuggestions(APPLIANCES, query, 6);
    currentSearchSuggestions = items;
    searchSugActiveIdx = -1;
    renderSearchSuggestions(query, items, total, searchSugActiveIdx);
  }

  function executeSearchSubmit() {
    const raw = (searchInput?.value || '').trim();
    hideSearchSuggestions();
    if (!raw) return;

    appState.filters.search = raw;
    // Always search across all categories on Enter so typing "tv" while on another tab still shows TVs immediately
    if (appState.filters.category !== 'All Appliances') {
      appState.filters.category = 'All Appliances';
    }
    appState.visibleLimit = PAGE_BATCH_SIZE;
    renderCatalogSection();
    searchInput?.blur();

    const targetEl = document.getElementById('catalog-display-root') || document.getElementById('catalog-section');
    if (targetEl) {
      const headerHeight = document.querySelector('.site-header')?.offsetHeight || 72;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 14;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }

    // Spotlight the #1 matching product card right at the top
    window.requestAnimationFrame(() => {
      const firstCard = document.querySelector('#product-grid .product-card');
      if (firstCard) {
        firstCard.classList.remove('is-search-spotlight');
        void firstCard.offsetWidth;
        firstCard.classList.add('is-search-spotlight');
        window.setTimeout(() => firstCard.classList.remove('is-search-spotlight'), 2000);
      }
    });
  }

  searchInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    appState.filters.search = val;
    appState.visibleLimit = PAGE_BATCH_SIZE;
    clearSearchBtn?.classList.toggle('is-hidden', !val);
    if (val.trim() && appState.filters.category !== 'All Appliances') {
      appState.filters.category = 'All Appliances';
    }
    renderCatalogSection();
    updateSearchSuggestions(val);
  });

  searchInput?.addEventListener('focus', () => {
    if (searchInput.value.trim()) {
      updateSearchSuggestions(searchInput.value);
    }
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && currentSearchSuggestions.length > 0 && !searchSuggestionsBox?.classList.contains('is-hidden')) {
      e.preventDefault();
      searchSugActiveIdx = (searchSugActiveIdx + 1) % currentSearchSuggestions.length;
      const { total } = getTopSearchSuggestions(APPLIANCES, searchInput.value, 6);
      renderSearchSuggestions(searchInput.value, currentSearchSuggestions, total, searchSugActiveIdx);
      return;
    }
    if (e.key === 'ArrowUp' && currentSearchSuggestions.length > 0 && !searchSuggestionsBox?.classList.contains('is-hidden')) {
      e.preventDefault();
      searchSugActiveIdx = (searchSugActiveIdx - 1 + currentSearchSuggestions.length) % currentSearchSuggestions.length;
      const { total } = getTopSearchSuggestions(APPLIANCES, searchInput.value, 6);
      renderSearchSuggestions(searchInput.value, currentSearchSuggestions, total, searchSugActiveIdx);
      return;
    }
    if (e.key === 'Escape') {
      hideSearchSuggestions();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchSugActiveIdx >= 0 && currentSearchSuggestions[searchSugActiveIdx]) {
        const picked = currentSearchSuggestions[searchSugActiveIdx];
        hideSearchSuggestions();
        openQuickView(picked.id);
        return;
      }
      executeSearchSubmit();
    }
  });

  searchSuggestionsBox?.addEventListener('click', (e) => {
    const sugItem = e.target.closest('[data-sug-product]');
    if (sugItem) {
      const pid = sugItem.getAttribute('data-sug-product');
      hideSearchSuggestions();
      openQuickView(pid);
      return;
    }
    if (e.target.closest('#search-sug-view-all-btn')) {
      executeSearchSubmit();
    }
  });

  clearSearchBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    appState.filters.search = '';
    appState.visibleLimit = PAGE_BATCH_SIZE;
    clearSearchBtn.classList.add('is-hidden');
    hideSearchSuggestions();
    renderCatalogSection();
    searchInput?.focus();
  });

  // Inverter Only toggle
  const invToggle = document.getElementById('inverter-only-toggle');
  const invLabel = document.getElementById('inverter-toggle-label');
  invToggle?.addEventListener('change', (e) => {
    appState.filters.inverterOnly = e.target.checked;
    appState.visibleLimit = PAGE_BATCH_SIZE;
    invLabel?.classList.toggle('is-checked', e.target.checked);
    renderCatalogSection();
  });

  // Quick Filter Chips: In Stock Only, Flash Deals, Saved Wishlist
  const inStockChip = document.getElementById('instock-filter-chip');
  inStockChip?.addEventListener('click', () => {
    appState.filters.inStockOnly = !appState.filters.inStockOnly;
    appState.visibleLimit = PAGE_BATCH_SIZE;
    inStockChip.classList.toggle('is-active', appState.filters.inStockOnly);
    inStockChip.setAttribute('aria-pressed', String(appState.filters.inStockOnly));
    renderCatalogSection();
  });

  const flashChip = document.getElementById('flash-deals-chip');
  flashChip?.addEventListener('click', () => {
    appState.filters.flashOnly = !appState.filters.flashOnly;
    appState.visibleLimit = PAGE_BATCH_SIZE;
    flashChip.classList.toggle('is-active', appState.filters.flashOnly);
    flashChip.setAttribute('aria-pressed', String(appState.filters.flashOnly));
    renderCatalogSection();
  });

  const wishChip = document.getElementById('wishlist-filter-chip');
  wishChip?.addEventListener('click', () => {
    appState.filters.wishlistOnly = !appState.filters.wishlistOnly;
    appState.visibleLimit = PAGE_BATCH_SIZE;
    wishChip.classList.toggle('is-active', appState.filters.wishlistOnly);
    wishChip.setAttribute('aria-pressed', String(appState.filters.wishlistOnly));
    renderCatalogSection();
  });

  // Carousel pause on hover/focus
  const carouselEl = document.getElementById('hero-carousel');
  carouselEl?.addEventListener('mouseenter', () => { carouselPaused = true; });
  carouselEl?.addEventListener('mouseleave', () => { carouselPaused = false; });
  carouselEl?.addEventListener('focusin', () => { carouselPaused = true; });
  carouselEl?.addEventListener('focusout', () => { carouselPaused = false; });

  // Basic touch swipe for Hero Carousel on mobile / iOS
  let touchStartX = 0;
  carouselEl?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  carouselEl?.addEventListener('touchend', (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(dx) > 45) {
      appState.carouselIndex = (appState.carouselIndex + (dx < 0 ? 1 : -1) + HERO_CAROUSEL_SLIDES.length) % HERO_CAROUSEL_SLIDES.length;
      renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
    }
  }, { passive: true });

  // Navbar Cart & Orders buttons
  document.getElementById('open-cart-btn')?.addEventListener('click', () => {
    renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);
    openOverlay('cart-drawer-backdrop');
  });
  document.getElementById('open-orders-btn')?.addEventListener('click', () => {
    openOrdersModal('orders');
  });

  // Mobile & Foldable Sticky Bottom Navigation Dock (< 768px)
  document.getElementById('mobile-bottom-nav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mob-nav]');
    if (!btn) return;
    const dest = btn.getAttribute('data-mob-nav');
    document.querySelectorAll('#mobile-bottom-nav .mob-nav-item').forEach((el) => {
      el.classList.toggle('is-active', el === btn);
    });

    if (dest === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (dest === 'catalog') {
      const catEl = document.getElementById('catalog-section');
      if (catEl) {
        const hh = document.querySelector('.site-header')?.offsetHeight || 96;
        window.scrollTo({ top: Math.max(0, catEl.getBoundingClientRect().top + window.scrollY - hh - 8), behavior: 'smooth' });
      }
      return;
    }
    if (dest === 'vouchers') {
      if (appState.store.user) {
        openOrdersModal('vouchers');
      } else {
        const vEl = document.getElementById('voucher-strip');
        if (vEl) {
          const hh = document.querySelector('.site-header')?.offsetHeight || 96;
          window.scrollTo({ top: Math.max(0, vEl.getBoundingClientRect().top + window.scrollY - hh - 8), behavior: 'smooth' });
        }
      }
      return;
    }
    if (dest === 'wallet') {
      if (appState.store.user) {
        openOrdersModal('loyalty');
      } else {
        redirectToEBulsaAuth({ mode: 'login' });
      }
      return;
    }
    if (dest === 'cart') {
      renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);
      openOverlay('cart-drawer-backdrop');
    }
  });

  // Clear Cart (with destructive confirmation dialog)
  document.getElementById('clear-cart-trigger-btn')?.addEventListener('click', () => {
    openConfirmDialog({
      title: 'Clear Your Shopping Cart?',
      message: `Remove all ${appState.cart.reduce((s, i) => s + i.qty, 0)} item(s) from your cart? This cannot be undone.`,
      confirmLabel: 'Yes, Clear Cart',
      onConfirm: () => {
        appState.cart = [];
        saveCart();
        renderCartDrawer(appState.cart, getActiveTier(), appState.store.inventory);
        showToast('Cart Cleared', 'All items have been removed from your cart.');
      }
    });
  });

  // Confirm Dialog Proceed Button
  document.getElementById('confirm-modal-proceed-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!pendingConfirmAction) {
      closeOverlay('confirm-modal-backdrop');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Processing…';
    try {
      await pendingConfirmAction();
      closeOverlay('confirm-modal-backdrop');
    } catch (err) {
      showToast('Action Failed', err.message || 'Please try again.', 'error');
      btn.disabled = false;
      btn.textContent = 'Retry';
    } finally {
      pendingConfirmAction = null;
    }
  });

  // Auth modal tabs & inline validated forms
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.getAttribute('data-auth-tab')));
  });

  document.getElementById('ebulsa-signin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAuthError('');
    const check = validateSignInForm({
      identifier: document.getElementById('signin-identifier')?.value,
      password: document.getElementById('signin-password')?.value
    });
    setFieldErrors({
      'signin-identifier': check.errors.identifier || '',
      'signin-password': check.errors.password || ''
    });
    if (!check.valid) return;

    const btn = document.getElementById('signin-submit-btn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Signing in…';
    }
    try {
      await store.signIn(check.clean.identifier, check.clean.password);
      closeOverlay('auth-modal-backdrop');
      e.target.reset();
      showToast('Connected to E-Bulsa', 'Your live balance, tier, and points are now synced.', 'success');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Sign in with E-Bulsa';
      }
    }
  });

  document.getElementById('ebulsa-signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAuthError('');
    const check = validateSignUpForm({
      firstName: document.getElementById('signup-first')?.value,
      middleName: document.getElementById('signup-middle')?.value,
      lastName: document.getElementById('signup-last')?.value,
      age: document.getElementById('signup-age')?.value,
      phone: document.getElementById('signup-phone')?.value,
      email: document.getElementById('signup-email')?.value,
      password: document.getElementById('signup-password')?.value
    });
    setFieldErrors({
      'signup-first': check.errors.firstName || '',
      'signup-last': check.errors.lastName || '',
      'signup-age': check.errors.age || '',
      'signup-phone': check.errors.phone || '',
      'signup-email': check.errors.email || '',
      'signup-password': check.errors.password || ''
    });
    if (!check.valid) return;

    const btn = document.getElementById('signup-submit-btn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Creating Account…';
    }
    try {
      const res = await store.signUp(check.clean);
      closeOverlay('auth-modal-backdrop');
      e.target.reset();
      if (res && res.welcomeGranted) {
        renderWelcomeGiftModal(store.getSnapshot().user);
        openOverlay('welcome-gift-modal-backdrop');
      } else {
        showToast('E-Bulsa Account Created', 'Welcome to E-Pliances! 3 Free Welcome Vouchers unlocked.', 'yellow');
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Create Linked E-Bulsa Account';
      }
    }
  });

  // Orders modal tabs
  document.querySelectorAll('[data-orders-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.activeOrdersTab = btn.getAttribute('data-orders-tab');
      appState.editingShipping = false;
      renderOrdersModalView();
    });
  });

  // Delegated Submit for dynamic Saved Shipping Editor form
  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'saved-shipping-form') {
      e.preventDefault();
      await handleSavedShippingSubmit(e.target);
    }
  });

  // Global Delegated Click Handling
  document.addEventListener('click', async (e) => {
    const target = e.target;

    // Close custom dropdowns & search suggestions when clicking outside
    if (!target.closest('.custom-dd')) {
      closeAllCustomDropdowns();
    }
    if (!target.closest('.search-box')) {
      hideSearchSuggestions();
    }

    // Custom Dropdown Trigger toggle
    const ddTrigger = target.closest('.custom-dd-trigger');
    if (ddTrigger) {
      const root = ddTrigger.closest('.custom-dd');
      const willOpen = !root.classList.contains('is-open');
      closeAllCustomDropdowns(root);
      root.classList.toggle('is-open', willOpen);
      ddTrigger.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && root.id === 'dd-brand') {
        setTimeout(() => document.getElementById('dd-brand-search')?.focus(), 30);
      }
      return;
    }

    // Custom Dropdown Option Selections (Brand / Price / Sort)
    const brandOpt = target.closest('[data-select-brand]');
    if (brandOpt) {
      appState.filters.brand = brandOpt.getAttribute('data-select-brand');
      appState.brandSearchQuery = '';
      appState.visibleLimit = PAGE_BATCH_SIZE;
      closeAllCustomDropdowns();
      renderCatalogSection();
      return;
    }
    const priceOpt = target.closest('[data-select-price]');
    if (priceOpt) {
      appState.filters.priceRange = priceOpt.getAttribute('data-select-price');
      appState.visibleLimit = PAGE_BATCH_SIZE;
      closeAllCustomDropdowns();
      renderCatalogSection();
      return;
    }
    const sortOpt = target.closest('[data-select-sort]');
    if (sortOpt) {
      appState.filters.sortBy = sortOpt.getAttribute('data-select-sort');
      appState.visibleLimit = PAGE_BATCH_SIZE;
      closeAllCustomDropdowns();
      renderCatalogSection();
      return;
    }

    // Voucher Dock horizontal chevron scroll controls
    if (target.closest('#voucher-scroll-prev')) {
      document.getElementById('voucher-scroll-rail')?.scrollBy({ left: -340, behavior: 'smooth' });
      return;
    }
    if (target.closest('#voucher-scroll-next')) {
      document.getElementById('voucher-scroll-rail')?.scrollBy({ left: 340, behavior: 'smooth' });
      return;
    }

    // Hero Carousel Controls & CTAs
    if (target.closest('#carousel-prev-btn')) {
      appState.carouselIndex = (appState.carouselIndex - 1 + HERO_CAROUSEL_SLIDES.length) % HERO_CAROUSEL_SLIDES.length;
      renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
      return;
    }
    if (target.closest('#carousel-next-btn')) {
      appState.carouselIndex = (appState.carouselIndex + 1) % HERO_CAROUSEL_SLIDES.length;
      renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
      return;
    }
    const dotBtn = target.closest('[data-carousel-goto]');
    if (dotBtn) {
      appState.carouselIndex = Number(dotBtn.getAttribute('data-carousel-goto')) || 0;
      renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
      return;
    }
    const carAction = target.closest('[data-carousel-action]');
    if (carAction) {
      const action = carAction.getAttribute('data-carousel-action');
      const tgt = carAction.getAttribute('data-carousel-target');
      if (action === 'quickview') openQuickView(tgt);
      else if (action === 'signup') redirectToEBulsaAuth({ mode: 'signup' });
      else if (action === 'membership') {
        if (appState.store.user) openOrdersModal('vouchers');
        else redirectToEBulsaAuth({ mode: 'signup' });
      } else if (action === 'category') {
        appState.filters.category = tgt;
        appState.visibleLimit = PAGE_BATCH_SIZE;
        renderCatalogSection();
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // Hero Loyalty Panel & Voucher Strip CTAs -> Redirect to linked E-Bulsa Website
    if (target.closest('#hero-loyalty-btn')) {
      if (appState.store.user) openOrdersModal('loyalty');
      else redirectToEBulsaAuth({ mode: 'login' });
      return;
    }
    if (target.closest('#hero-signup-gift-btn') || target.closest('#strip-create-acc-btn') || target.closest('#orders-signup-prompt-btn')) {
      closeOverlay('orders-modal-backdrop');
      redirectToEBulsaAuth({ mode: 'signup' });
      return;
    }
    if (target.closest('#open-ebulsa-site-btn') || target.closest('#footer-open-ebulsa-link')) {
      e.preventDefault();
      openLinkedEBulsaWallet({
        user: appState.store.user,
        recentTx: appState.store.transactions?.[0] || null,
        recentOrder: appState.store.orders?.[0] || null
      });
      return;
    }
    if (target.closest('#hero-open-vouchers-btn') || target.closest('#strip-open-vouchers-btn')) {
      openOrdersModal('vouchers');
      return;
    }
    if (target.closest('#welcome-open-wallet-btn')) {
      closeOverlay('welcome-gift-modal-backdrop');
      openOrdersModal('vouchers');
      return;
    }
    const lockedVoucherBtn = target.closest('[data-locked-voucher]');
    if (lockedVoucherBtn) {
      const v = STORE_VOUCHERS.find((x) => x.code === lockedVoucherBtn.getAttribute('data-locked-voucher'));
      showToast(
        `${v?.minTier || 'Member'} Exclusive Voucher`,
        v ? `Reach ${v.minTier} Tier via E-Bulsa Card purchases to unlock ${v.code} (${v.title}).` : 'Upgrade your E-Bulsa tier to unlock.',
        'yellow'
      );
      return;
    }

    const closeBtn = target.closest('[data-close-overlay]');
    if (closeBtn) {
      closeOverlay(closeBtn.getAttribute('data-close-overlay'));
      return;
    }
    if (target.classList.contains('overlay-backdrop')) {
      closeOverlay(target.id);
      return;
    }

    // Wishlist & Compare icon buttons inside card visual
    const wishBtn = target.closest('[data-toggle-wishlist]');
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(wishBtn.getAttribute('data-toggle-wishlist'));
      return;
    }
    const compBtn = target.closest('[data-toggle-compare]');
    if (compBtn) {
      e.stopPropagation();
      toggleCompare(compBtn.getAttribute('data-toggle-compare'));
      return;
    }

    // Compare Tray actions
    if (target.closest('#clear-compare-btn')) {
      appState.compareIds = [];
      renderCatalogSection();
      return;
    }
    if (target.closest('#open-compare-modal-btn')) {
      const list = appState.compareIds.map((id) => APPLIANCES.find((p) => p.id === id)).filter(Boolean);
      renderCompareModal(list, getActiveTier(), appState.store.inventory);
      openOverlay('compare-modal-backdrop');
      return;
    }

    // Store Vouchers (double-submit guarded)
    const claimBtn = target.closest('[data-claim-voucher]');
    if (claimBtn) {
      if (claimBtn.disabled) return;
      claimBtn.disabled = true;
      claimBtn.textContent = 'Claiming…';
      await claimVoucher(claimBtn.getAttribute('data-claim-voucher'));
      return;
    }
    if (target.closest('#chk-promo-apply-btn')) {
      await handleManualPromoApply();
      return;
    }
    if (target.closest('#chk-claim-all-vouchers-btn')) {
      for (const v of STORE_VOUCHERS.filter((x) => !x.isWelcomeGift && !x.minTier)) {
        try {
          const res = await store.claimMemberVoucher(v.code);
          if (res.guestOnly && !appState.guestClaimedVouchers.includes(v.code)) {
            appState.guestClaimedVouchers.push(v.code);
            saveList(VOUCHERS_STORAGE_KEY, appState.guestClaimedVouchers);
          }
        } catch (_) { /* ignore */ }
      }
      renderVoucherStrip(getMergedClaimedVouchers(), appState.store);
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      showToast('Mall Vouchers Claimed', 'Select an eligible voucher below to apply.', 'yellow');
      return;
    }
    const applyVoucherBtn = target.closest('[data-apply-voucher]');
    if (applyVoucherBtn) {
      const code = applyVoucherBtn.getAttribute('data-apply-voucher');
      appState.checkout.appliedVoucherCode = appState.checkout.appliedVoucherCode === code ? null : code;
      appState.checkout.promoFeedback = '';
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    // Navbar / Checkout / Orders Sign in with E-Bulsa -> Redirect to actual E-Bulsa website!
    if (target.closest('#nav-signin-btn') || target.closest('#orders-signin-prompt-btn')) {
      redirectToEBulsaAuth({ mode: 'login' });
      return;
    }
    if (target.closest('#chk-inline-signin-btn')) {
      redirectToEBulsaAuth({ mode: 'login', resume: 'checkout' });
      return;
    }
    if (target.closest('#wallet-pill-btn')) {
      openOrdersModal('loyalty');
      return;
    }

    // View mode toggle (By Category vs All Grid)
    const viewModeBtn = target.closest('[data-view-mode]');
    if (viewModeBtn) {
      appState.viewMode = viewModeBtn.getAttribute('data-view-mode');
      appState.filters.category = 'All Appliances';
      appState.visibleLimit = PAGE_BATCH_SIZE;
      renderCatalogSection();
      return;
    }

    // Category selection (top pills or "<- All Categories")
    const catBtn = target.closest('[data-category]');
    if (catBtn) {
      appState.filters.category = catBtn.getAttribute('data-category');
      appState.visibleLimit = PAGE_BATCH_SIZE;
      renderCatalogSection();
      return;
    }

    // Focus into a specific category from a Category Showcase section ("View All X ->")
    const focusCatBtn = target.closest('[data-focus-category]');
    if (focusCatBtn) {
      appState.filters.category = focusCatBtn.getAttribute('data-focus-category');
      appState.visibleLimit = PAGE_BATCH_SIZE;
      renderCatalogSection();
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Inline expand/collapse inside a Category Showcase section
    const expandCatBtn = target.closest('[data-toggle-cat-expand]');
    if (expandCatBtn) {
      const catName = expandCatBtn.getAttribute('data-toggle-cat-expand');
      appState.expandedCategories[catName] = !appState.expandedCategories[catName];
      renderCatalogSection();
      return;
    }

    // Load More / Show All / Back to Top pagination controls
    if (target.closest('#load-more-products-btn')) {
      appState.visibleLimit += PAGE_BATCH_SIZE;
      renderCatalogSection();
      return;
    }
    if (target.closest('#show-all-products-btn')) {
      appState.visibleLimit = APPLIANCES.length;
      renderCatalogSection();
      return;
    }
    if (target.closest('#back-to-top-catalog-btn')) {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (target.closest('#reset-filters-btn')) {
      resetAllFilters();
      return;
    }

    if (target.closest('#retry-sync-btn') || target.closest('#retry-sync-catalog-btn')) {
      store.retrySync();
      showToast('Reconnecting…', 'Refreshing E-Pliances catalog & E-Bulsa sync.');
      return;
    }

    if (target.closest('[data-print-receipt]')) {
      window.print();
      return;
    }

    // Card Add to Cart & Buy Now
    const addBtn = target.closest('[data-add-to-cart]');
    if (addBtn) {
      addToCart(addBtn.getAttribute('data-add-to-cart'));
      return;
    }
    const buyNowBtn = target.closest('[data-buy-now]');
    if (buyNowBtn) {
      const added = addToCart(buyNowBtn.getAttribute('data-buy-now'), null, 1, true);
      if (added) openCheckoutModal();
      return;
    }

    // Quick View open & controls
    const qvBtn = target.closest('[data-open-quickview]');
    if (qvBtn) {
      openQuickView(qvBtn.getAttribute('data-open-quickview'));
      return;
    }
    if (target.closest('#qv-zoom-stage')) {
      appState.quickView.zoomed = !appState.quickView.zoomed;
      renderQuickViewCurrent();
      return;
    }
    const qvVarBtn = target.closest('[data-qv-variant]');
    if (qvVarBtn) {
      appState.quickView.variantId = qvVarBtn.getAttribute('data-qv-variant');
      renderQuickViewCurrent();
      return;
    }
    const qvTabBtn = target.closest('[data-qv-tab]');
    if (qvTabBtn) {
      appState.quickView.tab = qvTabBtn.getAttribute('data-qv-tab');
      renderQuickViewCurrent();
      return;
    }
    if (target.closest('#qv-qty-dec')) {
      appState.quickView.qty = Math.max(1, appState.quickView.qty - 1);
      renderQuickViewCurrent();
      return;
    }
    if (target.closest('#qv-qty-inc')) {
      const liveStock = getLiveStock(appState.quickView.productId);
      const maxAddable = Math.max(1, liveStock - getCartQtyForProduct(appState.quickView.productId));
      appState.quickView.qty = Math.min(maxAddable, appState.quickView.qty + 1);
      renderQuickViewCurrent();
      return;
    }
    if (target.closest('#qv-add-cart-btn') && appState.quickView.productId) {
      const ok = addToCart(appState.quickView.productId, appState.quickView.variantId, appState.quickView.qty);
      if (ok) closeOverlay('quickview-modal-backdrop');
      return;
    }
    if (target.closest('#qv-buy-now-btn') && appState.quickView.productId) {
      appState.checkout.regionId = appState.quickView.regionId;
      const ok = addToCart(appState.quickView.productId, appState.quickView.variantId, appState.quickView.qty, true);
      if (ok) openCheckoutModal();
      return;
    }

    // Cart Drawer controls
    const decBtn = target.closest('[data-cart-dec]');
    if (decBtn) {
      updateCartQty(decBtn.getAttribute('data-cart-dec'), -1);
      return;
    }
    const incBtn = target.closest('[data-cart-inc]');
    if (incBtn) {
      updateCartQty(incBtn.getAttribute('data-cart-inc'), 1);
      return;
    }
    const remBtn = target.closest('[data-cart-remove]');
    if (remBtn) {
      removeFromCart(remBtn.getAttribute('data-cart-remove'));
      return;
    }
    if (target.closest('#proceed-checkout-btn')) {
      openCheckoutModal();
      return;
    }

    // Demo Guest Mode persona selector
    const demoPersonaBtn = target.closest('[data-demo-persona]');
    if (demoPersonaBtn) {
      const uid = demoPersonaBtn.getAttribute('data-demo-persona');
      try {
        const res = store.enterDemoGuestMode(uid);
        closeOverlay('auth-modal-backdrop');
        showToast(
          `Demo Guest Mode: ${res.user.firstName} ${res.user.lastName}`,
          `${res.user.loyaltyTier} Tier · ${formatPHP(res.user.balance, true)} · ${formatNumber(res.user.availablePoints)} pts`,
          'yellow'
        );
      } catch (err) {
        setAuthError(err.message);
      }
      return;
    }

    // Checkout: Switch to E-Bulsa Card nudge
    if (target.closest('#nudge-switch-ebulsa-btn')) {
      appState.checkout.paymentMethod = PAYMENT_METHODS.EBULSA_CARD;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    // Checkout: Redeem Max / Clear
    if (target.closest('#chk-redeem-max-btn')) {
      const range = document.getElementById('chk-redeem-range');
      if (range) {
        appState.checkout.requestedPoints = Number(range.max) || 0;
        syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      }
      return;
    }
    if (target.closest('#chk-redeem-clear-btn')) {
      appState.checkout.requestedPoints = 0;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    // Checkout: Place Order & Order Confirmation screen CTA
    if (target.closest('#place-order-submit-btn')) {
      await handlePlaceOrder();
      return;
    }
    if (target.closest('#confirm-view-orders-btn')) {
      const recentId = appState.checkout.lastConfirmedOrder?.id || null;
      appState.expandedOrderId = recentId;
      closeOverlay('checkout-modal-backdrop');
      openOrdersModal('orders');
      return;
    }

    // Orders & Loyalty actions
    if (target.closest('#open-edit-shipping-btn')) {
      appState.editingShipping = true;
      renderOrdersModalView();
      return;
    }
    if (target.closest('#cancel-edit-shipping-btn')) {
      appState.editingShipping = false;
      renderOrdersModalView();
      return;
    }
    if (target.closest('#delete-saved-shipping-btn')) {
      openConfirmDialog({
        title: 'Remove Saved Shipping Address?',
        message: 'Delete your default recipient and address details from your E-Bulsa profile? Past order snapshots will remain untouched.',
        confirmLabel: 'Yes, Remove Address',
        onConfirm: async () => {
          await store.clearSavedShipping();
          appState.checkout.delivery = { fullName: '', phone: '', address: '', note: '' };
          appState.editingShipping = false;
          renderOrdersModalView();
          showToast('Saved Address Removed', 'Your default shipping profile was cleared.');
        }
      });
      return;
    }

    const orderFilterBtn = target.closest('[data-order-status-filter]');
    if (orderFilterBtn) {
      appState.orderStatusFilter = orderFilterBtn.getAttribute('data-order-status-filter') || 'ALL';
      renderOrdersModalView();
      return;
    }

    const switchOrdersTabBtn = target.closest('[data-switch-orders-tab]');
    if (switchOrdersTabBtn) {
      appState.activeOrdersTab = switchOrdersTabBtn.getAttribute('data-switch-orders-tab');
      appState.editingShipping = false;
      renderOrdersModalView();
      return;
    }

    const toggleDetailBtn = target.closest('[data-toggle-order-detail]');
    if (toggleDetailBtn) {
      const oid = toggleDetailBtn.getAttribute('data-toggle-order-detail');
      appState.expandedOrderId = appState.expandedOrderId === oid ? null : oid;
      renderOrdersModalView();
      return;
    }

    const shipBtn = target.closest('[data-advance-shipped]');
    if (shipBtn) {
      await handleAdvanceShipped(shipBtn.getAttribute('data-advance-shipped'), shipBtn);
      return;
    }

    const confirmDeliveryBtn = target.closest('[data-confirm-delivery]');
    if (confirmDeliveryBtn) {
      await handleConfirmDelivery(confirmDeliveryBtn.getAttribute('data-confirm-delivery'), confirmDeliveryBtn);
      return;
    }

    const cancelOrderBtn = target.closest('[data-cancel-order]');
    if (cancelOrderBtn) {
      promptCancelOrder(cancelOrderBtn.getAttribute('data-cancel-order'));
      return;
    }

    if (target.closest('#demo-topup-btn')) {
      try {
        const res = store.topUpDemoBalance(25000);
        showToast('Demo Cash-In Complete', `New E-Bulsa balance: ${formatPHP(res.newBalance, true)}`, 'success');
      } catch (err) {
        showToast('Cash-In Unavailable', err.message, 'error');
      }
      return;
    }

    if (target.closest('#logout-ebulsa-btn')) {
      await store.logout();
      closeOverlay('orders-modal-backdrop');
      showToast('Signed Out', 'You have disconnected your E-Bulsa account.');
    }
  });

  // Delegated Change & Input Events
  document.addEventListener('change', (e) => {
    const target = e.target;

    // Cart numeric quantity input (strict positive integer validation + stock cap feedback)
    if (target.hasAttribute('data-cart-qty-input')) {
      const key = target.getAttribute('data-cart-qty-input');
      const parsed = Math.floor(Number(target.value));
      if (!Number.isFinite(parsed) || parsed < 1) {
        showToast('Invalid Quantity', 'Quantity must be at least 1. Click Remove to delete an item.', 'error');
        setCartItemQty(key, 1);
        return;
      }
      setCartItemQty(key, parsed);
      return;
    }

    // Quick View numeric quantity input
    if (target.id === 'qv-qty-input' && appState.quickView.productId) {
      const liveStock = getLiveStock(appState.quickView.productId);
      const maxAddable = Math.max(1, liveStock - getCartQtyForProduct(appState.quickView.productId));
      const parsed = Math.floor(Number(target.value));
      if (!Number.isFinite(parsed) || parsed < 1) {
        appState.quickView.qty = 1;
        showToast('Invalid Quantity', 'Please enter a positive whole number (minimum 1).', 'error');
      } else if (parsed > maxAddable) {
        appState.quickView.qty = maxAddable;
        showToast('Stock Limit Reached', `Only ${maxAddable} more unit(s) can be added from current stock.`, 'error');
      } else {
        appState.quickView.qty = parsed;
      }
      renderQuickViewCurrent();
      return;
    }

    if (target.id === 'chk-bank-channel') {
      appState.checkout.bankChannel = target.value;
      return;
    }

    if (target.name === 'checkout-payment') {
      appState.checkout.paymentMethod = target.value;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    if (target.name === 'checkout-delivery-method') {
      appState.checkout.deliveryMethod = target.value;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    if (target.id === 'chk-install-toggle') {
      appState.checkout.includeInstallation = target.checked;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    if (target.id === 'chk-save-shipping') {
      appState.checkout.saveShipping = target.checked;
      return;
    }

    if (target.id === 'chk-region') {
      appState.checkout.regionId = target.value;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    if (target.id === 'chk-pickup-branch') {
      appState.checkout.pickupBranch = target.value;
      return;
    }

    if (target.id === 'qv-region-select') {
      appState.quickView.regionId = target.value;
      renderQuickViewCurrent();
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target;

    if (target.id === 'chk-bank-ref') {
      appState.checkout.bankRef = target.value;
      return;
    }

    if (target.id === 'dd-brand-search') {
      appState.brandSearchQuery = target.value;
      renderCustomFilterDropdowns(APPLIANCES, appState.filters, appState.brandSearchQuery);
      return;
    }

    if (target.id === 'chk-redeem-range' || target.id === 'chk-redeem-input') {
      const val = Math.max(0, Math.floor(Number(target.value) || 0));
      appState.checkout.requestedPoints = val;
      syncCheckoutDynamicAreas(appState.cart, appState.store, appState.checkout, getMergedClaimedVouchers());
      return;
    }

    if (target.id === 'chk-fullname') appState.checkout.delivery.fullName = target.value;
    if (target.id === 'chk-phone') appState.checkout.delivery.phone = target.value;
    if (target.id === 'chk-address') appState.checkout.delivery.address = target.value;
    if (target.id === 'chk-note') appState.checkout.delivery.note = target.value;

    // Clear inline field error live as user corrects field
    if (target.id && document.querySelector(`[data-field="${target.id}"]`)) {
      setFieldErrors({ [target.id]: '' });
    }
  });

  // Keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllCustomDropdowns();
      if (isOverlayOpen('confirm-modal-backdrop')) {
        closeOverlay('confirm-modal-backdrop');
        return;
      }
      document.querySelectorAll('.overlay-backdrop.is-open').forEach((el) => closeOverlay(el.id));
    }
    if (e.key === 'Enter' && e.target.id === 'chk-promo-input') {
      e.preventDefault();
      handleManualPromoApply();
      return;
    }
    if (e.key === 'Enter' && e.target.hasAttribute('data-open-quickview')) {
      e.target.click();
    }
  });

  // Keep category shelf row counts filled side-to-side across viewport breakpoints
  window.addEventListener('resize', () => {
    const nextCount = getShelfPreviewCount();
    if (nextCount !== lastShelfPreviewCount) {
      lastShelfPreviewCount = nextCount;
      if (appState.viewMode === 'grouped' && appState.filters.category === 'All Appliances') {
        renderCatalogSection();
      }
    }
  });
}

function resetAllFilters() {
  appState.visibleLimit = PAGE_BATCH_SIZE;
  appState.viewMode = 'grouped';
  appState.expandedCategories = {};
  appState.brandSearchQuery = '';
  closeAllCustomDropdowns();
  appState.filters = {
    category: 'All Appliances',
    search: '',
    inverterOnly: false,
    inStockOnly: false,
    flashOnly: false,
    wishlistOnly: false,
    brand: 'all',
    priceRange: 'all',
    sortBy: 'featured'
  };
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) searchInput.value = '';
  document.getElementById('search-clear-btn')?.classList.add('is-hidden');
  const invToggle = document.getElementById('inverter-only-toggle');
  if (invToggle) invToggle.checked = false;
  document.getElementById('inverter-toggle-label')?.classList.remove('is-checked');

  ['instock-filter-chip', 'flash-deals-chip', 'wishlist-filter-chip'].forEach((id) => {
    const el = document.getElementById(id);
    el?.classList.remove('is-active');
    el?.setAttribute('aria-pressed', 'false');
  });

  renderCatalogSection();
}

function startCarouselTimers() {
  syncLiveCountdownDom();
  // Live 1-second Christmas Gala countdown tick
  window.setInterval(() => {
    syncLiveCountdownDom();
  }, 1000);

  // Smooth auto-advance every 6s (pauses on hover/focus or while modal is open)
  carouselAutoTimer = window.setInterval(() => {
    if (carouselPaused || document.body.classList.contains('modal-open')) return;
    appState.carouselIndex = (appState.carouselIndex + 1) % HERO_CAROUSEL_SLIDES.length;
    renderHeroCarousel(appState.carouselIndex, getHolidayCountdownParts(), Boolean(appState.store.user));
  }, 6000);
}

function boot() {
  const authLogoSlot = document.getElementById('auth-ebulsa-logo');
  if (authLogoSlot) authLogoSlot.innerHTML = getEBulsaMarkSvg(32);

  bindEvents();
  startCarouselTimers();

  store.subscribe((nextStoreState) => {
    appState.store = nextStoreState;
    renderAll();
  });

  store.init();

  // Check if returning from the actual E-Bulsa website with an authenticated wallet handoff!
  const incomingAuth = consumeIncomingEBulsaAuth();
  const resumeAction = consumeResumeAction();
  if (incomingAuth && incomingAuth.uid) {
    const linkedUser = store.syncLinkedEBulsaProfile(incomingAuth);
    if (linkedUser) {
      showToast(
        `Linked with E-Bulsa (${linkedUser.firstName})`,
        `Balance ${formatPHP(linkedUser.balance, true)} · ${formatNumber(linkedUser.availablePoints)} pts synced`,
        'success'
      );
      if (incomingAuth.isNewSignup) {
        renderWelcomeGiftModal(linkedUser);
        openOverlay('welcome-gift-modal-backdrop');
      }
    }
  }
  if (resumeAction === 'checkout' && appState.cart.length > 0) {
    window.setTimeout(() => openCheckoutModal(), 160);
  }
}

boot();
