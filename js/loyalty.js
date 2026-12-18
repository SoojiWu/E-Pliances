/**
 * E-Pliances x E-Bulsa — Pure Loyalty, Tier, Delivery, VAT & Exact Centavos Engine
 *
 * Rules:
 * - 1 Point = ₱1.00 (100 centavos)
 * - Points ONLY apply when paying with E-Bulsa Card AND product subtotal
 *   (excluding delivery/shipping/installation) is >= ₱1,000.
 * - Tiers (based on Annual E-Pliances spend via E-Bulsa Card):
 *     Starter (₱0 – ₱24,999)     : Math.floor(subtotal / 200) -> 1 pt / ₱200
 *     Plus    (₱25,000 – ₱74,999): Math.floor(subtotal / 150) -> 1 pt / ₱150
 *     Volt    (₱75,000+)         : Math.floor(subtotal / 100) -> 1 pt / ₱100
 * - Redemption: Allowed once availablePoints >= 100, capped at 50% of product subtotal.
 */

import {
  toCentavos,
  fromCentavos,
  addCentavos,
  subCentavos,
  computeInclusiveVatCentavos
} from './validators.js';

export const POINT_VALUE_PHP = 1;
export const MIN_SUBTOTAL_FOR_POINTS = 1000;
export const MIN_POINTS_TO_REDEEM = 100;
export const MAX_REDEEM_SUBTOTAL_RATIO = 0.5;
export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 150;
export const EXPRESS_DELIVERY_FEE = 350;

export const PAYMENT_METHODS = {
  EBULSA_CARD: 'EBULSA_CARD',
  COD: 'COD',
  BANK_TRANSFER: 'BANK_TRANSFER'
};

export const ORDER_STATUSES = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED'
};

export const TIER_LIST = [
  {
    name: 'Starter',
    minSpend: 0,
    maxSpend: 24999,
    divisor: 200,
    rateLabel: '1 pt / ₱200',
    spendRangeLabel: '₱0 – ₱24,999',
    nextTier: 'Plus',
    nextThreshold: 25000
  },
  {
    name: 'Plus',
    minSpend: 25000,
    maxSpend: 74999,
    divisor: 150,
    rateLabel: '1 pt / ₱150',
    spendRangeLabel: '₱25,000 – ₱74,999',
    nextTier: 'Volt',
    nextThreshold: 75000
  },
  {
    name: 'Volt',
    minSpend: 75000,
    maxSpend: Infinity,
    divisor: 100,
    rateLabel: '1 pt / ₱100',
    spendRangeLabel: '₱75,000+',
    nextTier: null,
    nextThreshold: null
  }
];

export function round2(value) {
  return fromCentavos(toCentavos(value));
}

export function formatNumber(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-PH');
}

export function formatCompactSold(count) {
  const num = Number(count) || 0;
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k sold`;
  }
  return `${num} sold`;
}

export function formatPHP(amount, showDecimals = false) {
  const num = Number(amount) || 0;
  return '₱' + num.toLocaleString('en-PH', {
    minimumFractionDigits: showDecimals ? 2 : (num % 1 !== 0 ? 2 : 0),
    maximumFractionDigits: 2
  });
}

export function maskCardNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  const last4 = digits.length >= 4 ? digits.slice(-4) : '0000';
  return `•••• •••• •••• ${last4}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getTierFromSpend(annualSpend) {
  const spend = Math.max(0, Number(annualSpend) || 0);
  if (spend >= 75000) return 'Volt';
  if (spend >= 25000) return 'Plus';
  return 'Starter';
}

export function getTierMeta(tierNameOrSpend) {
  if (typeof tierNameOrSpend === 'number') {
    const resolved = getTierFromSpend(tierNameOrSpend);
    return TIER_LIST.find((t) => t.name === resolved) || TIER_LIST[0];
  }
  const normalized = String(tierNameOrSpend || 'Starter').trim().toLowerCase();
  return TIER_LIST.find((t) => t.name.toLowerCase() === normalized) || TIER_LIST[0];
}

export function getTierProgress(annualSpend) {
  const spend = Math.max(0, Number(annualSpend) || 0);
  const current = getTierMeta(spend);
  if (!current.nextThreshold) {
    return {
      currentTier: current.name,
      nextTier: null,
      currentSpend: spend,
      nextThreshold: current.minSpend,
      remainingToNext: 0,
      percent: 100
    };
  }
  const span = current.nextThreshold - current.minSpend;
  const progressed = Math.max(0, spend - current.minSpend);
  const percent = Math.min(100, Math.round((progressed / span) * 100));
  return {
    currentTier: current.name,
    nextTier: current.nextTier,
    currentSpend: spend,
    nextThreshold: current.nextThreshold,
    remainingToNext: Math.max(0, round2(current.nextThreshold - spend)),
    percent
  };
}

export function calculatePointsEarned(productSubtotal, tierName = 'Starter', paymentMethod = PAYMENT_METHODS.EBULSA_CARD) {
  const subtotal = Math.max(0, Number(productSubtotal) || 0);
  if (paymentMethod !== PAYMENT_METHODS.EBULSA_CARD) return 0;
  if (subtotal < MIN_SUBTOTAL_FOR_POINTS) return 0;
  const tier = getTierMeta(tierName);
  return Math.floor(subtotal / tier.divisor);
}

export function getProductPointsBadge(price, tierName = 'Starter') {
  const amount = Math.max(0, Number(price) || 0);
  const tier = getTierMeta(tierName);
  if (amount < MIN_SUBTOTAL_FOR_POINTS) {
    const remaining = Math.ceil(MIN_SUBTOTAL_FOR_POINTS - amount);
    return {
      qualifies: false,
      points: 0,
      tier: tier.name,
      remaining,
      label: `Add ${formatPHP(remaining)} more to earn pts`
    };
  }
  const points = Math.floor(amount / tier.divisor);
  return {
    qualifies: true,
    points,
    tier: tier.name,
    remaining: 0,
    label: `Earn ${formatNumber(points)} pts · ${tier.name}`
  };
}

export function getThresholdProgress(productSubtotal) {
  const subtotal = Math.max(0, Number(productSubtotal) || 0);
  const remaining = Math.max(0, round2(MIN_SUBTOTAL_FOR_POINTS - subtotal));
  return {
    qualified: subtotal >= MIN_SUBTOTAL_FOR_POINTS,
    subtotal,
    remaining,
    percent: Math.min(100, Math.round((subtotal / MIN_SUBTOTAL_FOR_POINTS) * 100))
  };
}

export function getRedemptionLimits(availablePoints, productSubtotal) {
  const avail = Math.max(0, Math.floor(Number(availablePoints) || 0));
  const capBySubtotal = Math.max(0, Math.floor((Number(productSubtotal) || 0) * MAX_REDEEM_SUBTOTAL_RATIO));
  const meetsMinBalance = avail >= MIN_POINTS_TO_REDEEM;
  const maxRedeemable = meetsMinBalance ? Math.min(avail, capBySubtotal) : 0;
  return {
    eligible: meetsMinBalance && maxRedeemable > 0,
    meetsMinBalance,
    availablePoints: avail,
    capBySubtotal,
    maxRedeemable,
    pointsNeededToUnlock: Math.max(0, MIN_POINTS_TO_REDEEM - avail)
  };
}

export function calculateShippingFee(productSubtotal, regionBaseFee = STANDARD_SHIPPING_FEE) {
  const subtotal = Math.max(0, Number(productSubtotal) || 0);
  if (subtotal === 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : Math.max(0, Number(regionBaseFee) || STANDARD_SHIPPING_FEE);
}

export function calculateDeliveryFee(productSubtotal, deliveryMethod = 'STANDARD', regionBaseFee = STANDARD_SHIPPING_FEE) {
  const subtotal = Math.max(0, Number(productSubtotal) || 0);
  if (subtotal === 0) return 0;
  if (deliveryMethod === 'PICKUP') return 0;
  if (deliveryMethod === 'EXPRESS') return EXPRESS_DELIVERY_FEE;
  return calculateShippingFee(subtotal, regionBaseFee);
}

export const TIER_RANK = {
  Starter: 1,
  Plus: 2,
  Volt: 3
};

export function meetsTierRequirement(userTier, minTier) {
  if (!minTier) return true;
  const userRank = TIER_RANK[userTier] || 1;
  const reqRank = TIER_RANK[minTier] || 1;
  return userRank >= reqRank;
}

export function evaluateVoucherEligibility(voucher, { subtotal, hasInverterItem, userTier = 'Starter', usedVouchers = [], isSignedIn = false, shippingFee = null }) {
  if (!voucher) return { eligible: false, reason: 'Invalid voucher code.' };
  if (voucher.oneTimeUse && usedVouchers.includes(voucher.code)) {
    return { eligible: false, reason: 'Already redeemed on a previous order.' };
  }
  if (voucher.isWelcomeGift && !isSignedIn) {
    return { eligible: false, reason: 'Sign in or create a new account to use Welcome Vouchers.' };
  }
  if (voucher.minTier && (!isSignedIn || !meetsTierRequirement(userTier, voucher.minTier))) {
    return { eligible: false, reason: `Requires ${voucher.minTier} Tier membership.` };
  }
  if (voucher.inverterOnly && !hasInverterItem) {
    return { eligible: false, reason: 'Requires at least 1 Inverter appliance in cart.' };
  }
  if (subtotal < voucher.minSpend) {
    return { eligible: false, reason: `Add ${formatPHP(voucher.minSpend - subtotal)} more to meet ₱${formatNumber(voucher.minSpend)} min.` };
  }
  if (voucher.type === 'SHIPPING' && shippingFee !== null && Number(shippingFee) <= 0) {
    return { eligible: false, reason: 'Delivery is already FREE — switch to Express Delivery (+₱350) to use this voucher.' };
  }
  return { eligible: true, reason: '' };
}

export function isVoucherEligible(voucher, subtotal, hasInverterItem, opts = {}) {
  return evaluateVoucherEligibility(voucher, {
    subtotal,
    hasInverterItem,
    userTier: opts.userTier || 'Starter',
    usedVouchers: opts.usedVouchers || [],
    isSignedIn: opts.isSignedIn !== undefined ? opts.isSignedIn : true
  }).eligible;
}

export function calculateVoucherSavings(voucher, subtotal, shippingFee) {
  if (!voucher) return { productDiscount: 0, shippingDiscount: 0, totalDiscount: 0 };
  if (voucher.type === 'SHIPPING') {
    const shipOff = Math.min(Math.max(0, Number(shippingFee) || 0), voucher.discount || 0);
    return { productDiscount: 0, shippingDiscount: shipOff, totalDiscount: shipOff };
  }
  const prodOff = Math.min(Math.max(0, Number(subtotal) || 0), voucher.discount || 0);
  return { productDiscount: prodOff, shippingDiscount: 0, totalDiscount: prodOff };
}

/**
 * Authoritative checkout totals computed strictly in integer centavos.
 */
export function computeCheckoutTotals({
  subtotal,
  shippingFee,
  installationFee = 0,
  voucherDiscount = 0,
  shippingVoucherDiscount = 0,
  paymentMethod = PAYMENT_METHODS.EBULSA_CARD,
  tierName = 'Starter',
  availablePoints = 0,
  requestedPoints = 0
}) {
  const subtotalCentavos = toCentavos(subtotal);
  const shippingCentavos = toCentavos(shippingFee);
  const installationCentavos = toCentavos(installationFee);
  const voucherCentavos = Math.min(subtotalCentavos, toCentavos(voucherDiscount));
  const shippingVoucherCentavos = Math.min(shippingCentavos, toCentavos(shippingVoucherDiscount));

  const cleanSubtotal = fromCentavos(subtotalCentavos);
  const limits = getRedemptionLimits(availablePoints, cleanSubtotal);
  const maxAllowedAfterVoucherPhp = Math.floor(fromCentavos(subCentavos(subtotalCentavos, voucherCentavos)));
  const discountFromPoints = limits.eligible
    ? Math.min(Math.max(0, Math.floor(Number(requestedPoints) || 0)), limits.maxRedeemable, maxAllowedAfterVoucherPhp)
    : 0;
  const discountPointsCentavos = toCentavos(discountFromPoints);

  const grossCentavos = addCentavos(subtotalCentavos, shippingCentavos, installationCentavos);
  const totalDiscountCentavos = addCentavos(voucherCentavos, shippingVoucherCentavos, discountPointsCentavos);
  const totalPaidCentavos = subCentavos(grossCentavos, totalDiscountCentavos);

  const netProductCentavos = subCentavos(subtotalCentavos, addCentavos(voucherCentavos, discountPointsCentavos));
  const vatIncludedCentavos = computeInclusiveVatCentavos(netProductCentavos);

  const pointsEarned = calculatePointsEarned(cleanSubtotal, tierName, paymentMethod);
  const potentialEbulsaPoints = calculatePointsEarned(cleanSubtotal, tierName, PAYMENT_METHODS.EBULSA_CARD);
  const qualifyingSpendForTier = paymentMethod === PAYMENT_METHODS.EBULSA_CARD
    ? fromCentavos(netProductCentavos)
    : 0;

  return {
    subtotalCentavos,
    shippingCentavos,
    installationCentavos,
    voucherCentavos,
    shippingVoucherCentavos,
    discountPointsCentavos,
    vatIncludedCentavos,
    totalPaidCentavos,
    subtotal: cleanSubtotal,
    shippingFee: fromCentavos(shippingCentavos),
    installationFee: fromCentavos(installationCentavos),
    voucherDiscount: fromCentavos(addCentavos(voucherCentavos, shippingVoucherCentavos)),
    productVoucherDiscount: fromCentavos(voucherCentavos),
    shippingVoucherDiscount: fromCentavos(shippingVoucherCentavos),
    discountFromPoints,
    vatIncluded: fromCentavos(vatIncludedCentavos),
    totalPaid: fromCentavos(totalPaidCentavos),
    pointsEarned,
    potentialEbulsaPoints,
    qualifyingSpendForTier,
    redemptionLimits: limits,
    threshold: getThresholdProgress(cleanSubtotal)
  };
}

export function formatPaymentMethodLabel(method) {
  switch (method) {
    case PAYMENT_METHODS.EBULSA_CARD:
      return 'E-Bulsa Card';
    case PAYMENT_METHODS.COD:
      return 'Cash on Delivery (COD)';
    case PAYMENT_METHODS.BANK_TRANSFER:
      return 'Bank Transfer';
    default:
      return String(method || 'Unknown');
  }
}

export function formatDeliveryMethodLabel(method) {
  switch (method) {
    case 'EXPRESS':
      return 'Express Next-Day Delivery';
    case 'PICKUP':
      return 'Showroom Store Pickup';
    case 'STANDARD':
    default:
      return 'Standard Delivery';
  }
}

export function getOrderStatusMeta(status) {
  switch (String(status || '').toUpperCase()) {
    case ORDER_STATUSES.PENDING:
      return { code: 'PENDING', label: 'Pending', badgeClass: 'status-badge--pending', step: 0 };
    case ORDER_STATUSES.PROCESSING:
      return { code: 'PROCESSING', label: 'Paid / Processing', badgeClass: 'status-badge--processing', step: 1 };
    case ORDER_STATUSES.SHIPPED:
      return { code: 'SHIPPED', label: 'Shipped', badgeClass: 'status-badge--shipped', step: 2 };
    case ORDER_STATUSES.DELIVERED:
      return { code: 'DELIVERED', label: 'Delivered', badgeClass: 'status-badge--delivered', step: 3 };
    case ORDER_STATUSES.CANCELLED:
      return { code: 'CANCELLED', label: 'Cancelled', badgeClass: 'status-badge--cancelled', step: -1 };
    default:
      return { code: 'PROCESSING', label: String(status || 'Processing'), badgeClass: 'status-badge--processing', step: 1 };
  }
}

export function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  let date;
  if (typeof ts.toDate === 'function') {
    date = ts.toDate();
  } else if (ts instanceof Date) {
    date = ts;
  } else {
    date = new Date(ts);
  }
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}
