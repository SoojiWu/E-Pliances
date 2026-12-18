/**
 * E-Pliances — Validation, Input Sanitization & Exact Minor-Unit (Centavos) Engine
 * Separation of concerns: keeps money precision, security hygiene, and form
 * validation independent from DOM rendering and data persistence layers.
 */

export const MAX_ORDER_QTY_PER_LINE = 20;

/* ==================== EXACT INTEGER CENTAVOS ARITHMETIC ==================== */
export function toCentavos(phpAmount) {
  const num = Number(phpAmount);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round((num + Number.EPSILON) * 100);
}

export function fromCentavos(centavos) {
  const safe = Math.round(Number(centavos) || 0);
  return safe / 100;
}

export function addCentavos(...values) {
  return values.reduce((sum, v) => sum + Math.round(Number(v) || 0), 0);
}

export function subCentavos(a, b) {
  return Math.max(0, Math.round(Number(a) || 0) - Math.round(Number(b) || 0));
}

export function computeInclusiveVatCentavos(totalCentavos) {
  // Philippine 12% VAT inclusive formula: total * 12 / 112
  const safe = Math.max(0, Math.round(Number(totalCentavos) || 0));
  return Math.round((safe * 12) / 112);
}

/* ==================== INPUT SANITIZATION & SECURITY HYGIENE ==================== */
export function sanitizeText(raw, maxLen = 140) {
  return String(raw ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function normalizePHPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('63') && digits.length === 12) return '0' + digits.slice(2);
  if (digits.startsWith('9') && digits.length === 10) return '0' + digits;
  return digits;
}

export function isValidEmail(email) {
  const clean = String(email || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

export function isValidPHPhone(phone) {
  const norm = normalizePHPhone(phone);
  return /^09\d{9}$/.test(norm);
}

export function isValidAuthIdentifier(identifier) {
  const clean = String(identifier || '').trim();
  return isValidEmail(clean) || isValidPHPhone(clean);
}

export function clampQuantity(requestedQty, maxStock) {
  const stockCap = Math.max(0, Math.floor(Number(maxStock) || 0));
  if (stockCap === 0) return 0;
  const parsed = Math.floor(Number(requestedQty));
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, stockCap, MAX_ORDER_QTY_PER_LINE);
}

/**
 * Client-side SHA-256 digest used strictly for Demo Guest Mode local account
 * simulation so plaintext passwords are never stored in localStorage.
 * (In Firebase mode, Firebase Authentication hashes passwords server-side.)
 */
export async function hashPasswordForDemo(password) {
  const raw = String(password || '');
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`epliances_demo_salt_v1::${raw}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `fallback_${raw.length}`;
}

/* ==================== FORM VALIDATORS (INLINE FIELD ERRORS) ==================== */
export function validateSignInForm({ identifier, password }) {
  const errors = {};
  const cleanId = sanitizeText(identifier, 120);
  const cleanPw = String(password || '');

  if (!cleanId) {
    errors.identifier = 'Enter your registered email or 11-digit PH mobile number.';
  } else if (!isValidAuthIdentifier(cleanId)) {
    errors.identifier = 'Enter a valid email (name@domain.com) or PH mobile (09XXXXXXXXX).';
  }

  if (!cleanPw) {
    errors.password = 'Enter your E-Bulsa password.';
  } else if (cleanPw.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: { identifier: cleanId, password: cleanPw }
  };
}

export function validateSignUpForm({ firstName, middleName, lastName, age, phone, email, password }) {
  const errors = {};
  const cleanFirst = sanitizeText(firstName, 50);
  const cleanMiddle = sanitizeText(middleName, 50);
  const cleanLast = sanitizeText(lastName, 50);
  const cleanPhone = normalizePHPhone(phone);
  const cleanEmail = sanitizeText(email, 120).toLowerCase();
  const numericAge = Math.floor(Number(age));

  if (!cleanFirst || cleanFirst.length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  }
  if (!cleanLast || cleanLast.length < 2) {
    errors.lastName = 'Last name must be at least 2 characters.';
  }
  if (!Number.isFinite(numericAge) || numericAge < 18 || numericAge > 120) {
    errors.age = 'Age must be between 18 and 120.';
  }
  if (!isValidPHPhone(cleanPhone)) {
    errors.phone = 'Enter a valid 11-digit PH mobile number (e.g., 09171234567).';
  }
  if (!isValidEmail(cleanEmail)) {
    errors.email = 'Enter a valid email address.';
  }
  if (String(password || '').length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      firstName: cleanFirst,
      middleName: cleanMiddle,
      lastName: cleanLast,
      age: numericAge,
      phone: cleanPhone,
      email: cleanEmail,
      password: String(password || '')
    }
  };
}

export function validateCheckoutForm({ fullName, phone, address, note, deliveryMethod, pickupBranch }) {
  const errors = {};
  const cleanName = sanitizeText(fullName, 100);
  const cleanPhone = normalizePHPhone(phone);
  const cleanAddress = sanitizeText(address, 220);
  const cleanNote = sanitizeText(note, 180);
  const isPickup = deliveryMethod === 'PICKUP';

  if (!cleanName || cleanName.length < 3) {
    errors.fullName = 'Please enter the recipient’s full name (min. 3 characters).';
  }
  if (!isValidPHPhone(cleanPhone)) {
    errors.phone = 'Enter a valid PH mobile number (09XXXXXXXXX or +639XXXXXXXXX).';
  }
  if (!isPickup && (!cleanAddress || cleanAddress.length < 10)) {
    errors.address = 'Please enter a complete street, barangay, and city address.';
  }
  if (isPickup && !pickupBranch) {
    errors.pickupBranch = 'Please select an E-Pliances showroom pickup branch.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      fullName: cleanName,
      phone: cleanPhone,
      address: isPickup ? `Store Pickup: ${sanitizeText(pickupBranch, 120)}` : cleanAddress,
      note: cleanNote
    }
  };
}

export function getStockStatus(stockCount) {
  const count = Math.max(0, Math.floor(Number(stockCount) || 0));
  if (count <= 0) {
    return { code: 'OUT_OF_STOCK', label: 'Out of Stock', badgeClass: 'badge-stock--out', available: false, count: 0 };
  }
  if (count <= 4) {
    return { code: 'LOW_STOCK', label: `Low Stock · ${count} left`, badgeClass: 'badge-stock--low', available: true, count };
  }
  return { code: 'IN_STOCK', label: 'In Stock', badgeClass: 'badge-stock--in', available: true, count };
}
