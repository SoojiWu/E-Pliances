/**
 * E-Pliances — Modular UI Renderers
 * Scannable product hierarchy, live stock badges, cart numeric inputs & stock guards,
 * delivery methods, Order Confirmation receipt, 5-state order lifecycle, and strict contrast.
 */

import {
  CATEGORIES,
  CATEGORY_META,
  DELIVERY_METHODS,
  HERO_CAROUSEL_SLIDES,
  PICKUP_BRANCHES,
  SHIPPING_REGIONS,
  STORE_VOUCHERS,
  WELCOME_BONUS_POINTS
} from './data.js';
import { getEBulsaMarkSvg, getEPliancesMarkSvg } from './product-art.js';
import {
  FREE_SHIPPING_THRESHOLD,
  MIN_POINTS_TO_REDEEM,
  MIN_SUBTOTAL_FOR_POINTS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  TIER_LIST,
  calculateDeliveryFee,
  calculateShippingFee,
  calculateVoucherSavings,
  computeCheckoutTotals,
  escapeHtml,
  evaluateVoucherEligibility,
  formatCompactSold,
  formatDeliveryMethodLabel,
  formatNumber,
  formatPHP,
  formatPaymentMethodLabel,
  formatTimestamp,
  getOrderStatusMeta,
  getProductPointsBadge,
  getThresholdProgress,
  getTierMeta,
  getTierProgress,
  maskCardNumber,
  meetsTierRequirement
} from './loyalty.js';
import {
  computeInclusiveVatCentavos,
  fromCentavos,
  getStockStatus,
  toCentavos
} from './validators.js';
import { DEMO_PERSONAS } from './store.js';

export function renderWalletNavSlot(storeState) {
  const slot = document.getElementById('wallet-nav-slot');
  const ordersBtn = document.getElementById('open-orders-btn');
  const pendingOrdersBadge = document.getElementById('nav-pending-orders-badge');

  if (!slot) return;

  if (!storeState.user) {
    slot.innerHTML = `
      <button type="button" class="btn-ebulsa-signin" id="nav-signin-btn" title="Open E-Bulsa website to sign in and link your wallet">
        ${getEBulsaMarkSvg(20)}
        <span class="ebulsa-signin-full">Sign in with E-Bulsa</span>
        <span class="ebulsa-signin-short">E-Bulsa</span>
      </button>
    `;
    const mobWalletLabel = document.getElementById('mob-nav-wallet-label');
    if (mobWalletLabel) mobWalletLabel.textContent = 'Sign In';
    const guestActiveOrders = (storeState.orders || []).filter(
      (o) => o.status !== ORDER_STATUSES.DELIVERED && o.status !== ORDER_STATUSES.CANCELLED
    ).length;
    if (ordersBtn) ordersBtn.classList.toggle('is-hidden', (storeState.orders || []).length === 0);
    if (pendingOrdersBadge) {
      pendingOrdersBadge.textContent = String(guestActiveOrders);
      pendingOrdersBadge.classList.toggle('is-hidden', guestActiveOrders === 0);
    }
    return;
  }

  const u = storeState.user;
  const activeOrdersCount = storeState.orders.filter(
    (o) => o.status !== ORDER_STATUSES.DELIVERED && o.status !== ORDER_STATUSES.CANCELLED
  ).length;

  slot.innerHTML = `
    <button type="button" class="wallet-pill" id="wallet-pill-btn" title="Open E-Bulsa Wallet, Orders & Loyalty">
      <span class="wallet-pill-icon" aria-hidden="true">${getEBulsaMarkSvg(22)}</span>
      <span class="wallet-pill-meta">
        <span class="wallet-pill-top">
          <span class="wallet-pill-balance">${formatPHP(u.balance, true)}</span>
          <span class="tier-chip">${escapeHtml(u.loyaltyTier)}</span>
          ${storeState.isDemoMode ? '<span class="demo-chip">Demo</span>' : ''}
        </span>
        <span class="wallet-pill-sub">
          <span class="num">${formatNumber(u.availablePoints)} pts</span>
          <span>&middot;</span>
          <span class="mono">${escapeHtml(maskCardNumber(u.ebulsaCardNumber).slice(-7))}</span>
        </span>
      </span>
    </button>
  `;

  const mobWalletLabel = document.getElementById('mob-nav-wallet-label');
  if (mobWalletLabel) mobWalletLabel.textContent = 'E-Bulsa';

  if (ordersBtn) ordersBtn.classList.remove('is-hidden');
  if (pendingOrdersBadge) {
    pendingOrdersBadge.textContent = String(activeOrdersCount);
    pendingOrdersBadge.classList.toggle('is-hidden', activeOrdersCount === 0);
  }
}

export const PRICE_OPTIONS = [
  { value: 'all', label: 'All Prices' },
  { value: 'under-1000', label: 'Under ₱1,000' },
  { value: '1000-10000', label: '₱1,000 – ₱10,000' },
  { value: '10000-25000', label: '₱10,000 – ₱25,000' },
  { value: 'over-25000', label: '₱25,000+' }
];

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'top-sales', label: 'Top Sales' },
  { value: 'top-rated', label: 'Top Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest Savings' },
  { value: 'points', label: 'Most Points Earned' }
];

export function renderNetworkErrorBanner(storeState) {
  const banner = document.getElementById('network-error-banner');
  const msgEl = document.getElementById('network-error-message');
  if (!banner) return;
  if (!storeState.syncError) {
    banner.classList.add('is-hidden');
    return;
  }
  if (msgEl) msgEl.textContent = storeState.syncError;
  banner.classList.remove('is-hidden');
}

export function renderHeroCarousel(activeIndex, cdParts, isSignedIn) {
  const root = document.getElementById('hero-carousel');
  if (!root) return;

  const safeIdx = ((activeIndex % HERO_CAROUSEL_SLIDES.length) + HERO_CAROUSEL_SLIDES.length) % HERO_CAROUSEL_SLIDES.length;
  const cd = cdParts || { days: '00', hours: '11', mins: '45', secs: '00' };

  root.innerHTML = `
    <div class="carousel-track">
      ${HERO_CAROUSEL_SLIDES.map((slide, idx) => {
        const isCurrent = idx === safeIdx;
        const isDiscountBadge = slide.badge.includes('%');
        const primaryAction = slide.primaryCta.action === 'signup' && isSignedIn ? 'membership' : slide.primaryCta.action;
        const primaryLabel = slide.primaryCta.action === 'signup' && isSignedIn ? 'Open My Vouchers & Perks' : slide.primaryCta.label;
        const primaryTarget = slide.primaryCta.action === 'signup' && isSignedIn ? 'vouchers' : slide.primaryCta.target;

        return `
          <div class="carousel-slide carousel-slide--${escapeHtml(slide.theme)} ${isCurrent ? 'is-active' : ''}" data-slide-idx="${idx}" aria-hidden="${!isCurrent}">
            <div class="carousel-slide-copy">
              <div class="carousel-top-badges">
                ${isDiscountBadge
                  ? `<span class="badge-discount">${escapeHtml(slide.badge)}</span>`
                  : `<span class="tier-chip">${escapeHtml(slide.badge)}</span>`}
              </div>

              <h1 class="carousel-headline">${escapeHtml(slide.headline)}</h1>
              <p class="carousel-desc">${escapeHtml(slide.copy)}</p>

              <div class="holiday-countdown-strip" aria-label="Flash promo countdown">
                <span class="holiday-cd-label">Ends in</span>
                <div class="holiday-cd-grid num">
                  <div class="holiday-cd-tile"><strong data-cd-hours>${escapeHtml(cd.hours)}</strong><span>Hrs</span></div>
                  <span class="holiday-cd-colon" aria-hidden="true">:</span>
                  <div class="holiday-cd-tile"><strong data-cd-mins>${escapeHtml(cd.mins)}</strong><span>Mins</span></div>
                  <span class="holiday-cd-colon" aria-hidden="true">:</span>
                  <div class="holiday-cd-tile"><strong data-cd-secs>${escapeHtml(cd.secs)}</strong><span>Secs</span></div>
                </div>
              </div>

              <div class="hero-cta-group">
                <button
                  type="button"
                  class="btn btn-cyan btn-sheen"
                  data-carousel-action="${escapeHtml(primaryAction)}"
                  data-carousel-target="${escapeHtml(primaryTarget)}"
                >
                  ${escapeHtml(primaryLabel)}
                </button>
                <button
                  type="button"
                  class="btn btn-glass"
                  data-carousel-action="${escapeHtml(slide.secondaryCta.action)}"
                  data-carousel-target="${escapeHtml(slide.secondaryCta.target)}"
                >
                  ${escapeHtml(slide.secondaryCta.label)}
                </button>
              </div>
            </div>

            <div class="carousel-ad-stage">
              <div class="carousel-stage-glow" aria-hidden="true"></div>
              ${slide.featuredProducts.map((fp, pIdx) => `
                <button
                  type="button"
                  class="carousel-ad-product ${pIdx === 1 ? 'carousel-ad-product--delayed' : ''}"
                  data-open-quickview="${escapeHtml(fp.id)}"
                  aria-label="Inspect ${escapeHtml(fp.label)} (${formatPHP(fp.price)})"
                >
                  ${fp.tag ? `<span class="carousel-ad-tag">${escapeHtml(fp.tag)}</span>` : ''}
                  <div class="carousel-ad-img-wrap">
                    <img src="${escapeHtml(fp.image)}" alt="${escapeHtml(fp.label)}">
                  </div>
                  <strong>${escapeHtml(fp.label)}</strong>
                  <span class="carousel-ad-price num">${formatPHP(fp.price)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="carousel-controls-bar">
      <div class="carousel-dots" role="tablist" aria-label="Select promotional slide">
        ${HERO_CAROUSEL_SLIDES.map((s, idx) => `
          <button
            type="button"
            class="carousel-dot ${idx === safeIdx ? 'is-active' : ''}"
            data-carousel-goto="${idx}"
            aria-label="Go to slide ${idx + 1}: ${escapeHtml(s.headline)}"
            aria-selected="${idx === safeIdx}"
          ></button>
        `).join('')}
      </div>

      <div class="carousel-nav-btns">
        <span class="carousel-counter num">${String(safeIdx + 1).padStart(2, '0')} / ${String(HERO_CAROUSEL_SLIDES.length).padStart(2, '0')}</span>
        <button type="button" class="carousel-nav-btn" id="carousel-prev-btn" aria-label="Previous slide">&lsaquo;</button>
        <button type="button" class="carousel-nav-btn" id="carousel-next-btn" aria-label="Next slide">&rsaquo;</button>
      </div>
    </div>
  `;
}

export function renderHeroLoyaltyPanel(storeState, activeClaimedVouchers = []) {
  const panel = document.getElementById('hero-loyalty-panel');
  if (!panel) return;

  const user = storeState.user;
  const activeTier = user ? user.loyaltyTier : 'Starter';
  const annualSpend = user ? user.annualSpend : 0;
  const progress = getTierProgress(annualSpend);

  const progressText = progress.nextTier
    ? `${formatPHP(progress.remainingToNext)} Card spend to ${progress.nextTier}`
    : 'Top Volt Tier unlocked (1 pt / ₱100)';

  const usedList = user?.usedVouchers || [];
  const activeClaimedCount = activeClaimedVouchers.filter((c) => !usedList.includes(c)).length;

  panel.innerHTML = `
    <div class="hero-loyalty-top">
      <div>
        <h2 class="hero-loyalty-heading">
          ${user ? `Hi, ${escapeHtml(user.firstName)}` : 'E-Bulsa Rewards'}
        </h2>
        <p style="font-size:0.78rem; color:#CBD5E1; margin-top:2px;">
          ${user ? `${activeClaimedCount} vouchers ready · 1 pt = ₱1.00` : '1 pt = ₱1.00 · 3 free vouchers on sign-up'}
        </p>
      </div>
      <span class="tier-chip tier-chip--lg">${escapeHtml(activeTier)}</span>
    </div>

    ${user ? `
      <div class="vault-balance-strip">
        <div class="vault-stat">
          <span class="vault-stat-label">E-Bulsa Balance</span>
          <strong class="vault-stat-value num">${formatPHP(user.balance, true)}</strong>
        </div>
        <div class="vault-stat vault-stat--right">
          <span class="vault-stat-label">Available Points</span>
          <strong class="vault-stat-pts num">&#9733; ${formatNumber(user.availablePoints)} pts</strong>
        </div>
      </div>
    ` : ''}

    <div class="hero-tier-rates">
      ${TIER_LIST.map((t) => `
        <div class="rate-box ${t.name === activeTier ? 'is-current' : ''}">
          <div class="rate-box-tier">${escapeHtml(t.name)}</div>
          <div class="rate-box-rate num">${escapeHtml(t.rateLabel)}</div>
          <div class="rate-box-spend num">${escapeHtml(t.spendRangeLabel)}</div>
        </div>
      `).join('')}
    </div>

    ${user ? `
      <div class="progress-block progress-block--dark">
        <div class="progress-header">
          <span class="num">Annual Spend: ${formatPHP(annualSpend)}</span>
          <span class="num" style="color:var(--ebulsa-yellow);">${progress.percent}%</span>
        </div>
        <div class="progress-track progress-track--dark" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${progress.percent}%;"></div>
        </div>
        <div class="hero-loyalty-foot">
          <span>${escapeHtml(progressText)}</span>
        </div>
      </div>
    ` : ''}

    <div class="vault-cta-row">
      ${user ? `
        <button type="button" class="btn btn-cyan btn-sm" style="flex:1;" id="hero-open-vouchers-btn">
          My Vouchers (${activeClaimedCount})
        </button>
        <button type="button" class="btn btn-glass btn-sm" id="hero-loyalty-btn">
          Card &amp; Orders
        </button>
      ` : `
        <button type="button" class="btn btn-yellow btn-sm" style="flex:1;" id="hero-signup-gift-btn">
          Create Free Account
        </button>
        <button type="button" class="btn btn-glass btn-sm" id="hero-loyalty-btn">
          Sign In
        </button>
      `}
    </div>
  `;
}

export function renderVoucherStrip(claimedVouchers, storeState) {
  const strip = document.getElementById('voucher-strip');
  if (!strip) return;

  const user = storeState.user;
  const userTier = user ? user.loyaltyTier : 'Starter';
  const usedVouchers = user ? (user.usedVouchers || []) : [];

  const allVisible = STORE_VOUCHERS.filter((v) => {
    if (v.isWelcomeGift) {
      return Boolean(user && claimedVouchers.includes(v.code));
    }
    return true;
  });

  // Always show exactly 4 fixed side-to-side vouchers so the row is balanced, whole, and never clipped
  const primaryRow = allVisible.slice(0, 4);
  const extraCount = Math.max(0, allVisible.length - primaryRow.length);

  const activeClaimedCount = allVisible.filter(
    (v) => claimedVouchers.includes(v.code) && !usedVouchers.includes(v.code)
  ).length;

  strip.innerHTML = `
    <div class="voucher-strip-head">
      <div class="voucher-strip-title">
        <span class="mall-pill"><span aria-hidden="true">&#9889;</span> Store Vouchers</span>
      </div>
      <div class="voucher-strip-actions">
        <span class="voucher-active-badge num">
          ${activeClaimedCount} ready
        </span>
        ${user ? `
          <button type="button" class="btn btn-ghost btn-sm" id="strip-open-vouchers-btn">
            ${extraCount > 0 ? `All Vouchers (+${extraCount})` : 'My Vouchers'} &rarr;
          </button>
        ` : `
          <button type="button" class="btn btn-yellow btn-sm" id="strip-create-acc-btn">
            Claim 3 Free Vouchers
          </button>
        `}
      </div>
    </div>

    <div class="voucher-tickets-grid" id="voucher-scroll-rail">
      ${primaryRow.map((v) => {
        const isUsed = v.oneTimeUse && usedVouchers.includes(v.code);
        const isClaimed = claimedVouchers.includes(v.code);
        const isLocked = Boolean(v.minTier && (!user || !meetsTierRequirement(userTier, v.minTier)));

        let cardClass = 'voucher-ticket';
        if (v.isWelcomeGift) cardClass += ' voucher-ticket--welcome';
        if (isUsed) cardClass += ' is-used';
        else if (isLocked) cardClass += ' is-locked';
        else if (isClaimed) cardClass += ' is-claimed';

        let btnHtml;
        if (isUsed) {
          btnHtml = `<button type="button" class="btn btn-sm btn-ghost" disabled>Used</button>`;
        } else if (isLocked) {
          btnHtml = `<button type="button" class="btn btn-sm btn-secondary" data-locked-voucher="${escapeHtml(v.code)}">${escapeHtml(v.minTier)}</button>`;
        } else if (isClaimed) {
          btnHtml = `<button type="button" class="btn btn-sm btn-eco" disabled>&#10003; Ready</button>`;
        } else {
          btnHtml = `<button type="button" class="btn btn-sm btn-navy" data-claim-voucher="${escapeHtml(v.code)}">Claim</button>`;
        }

        const shortSub = v.subtitle
          .replace(/Cart w\/ Inverter Unit/i, 'Inverter units')
          .replace(/Plus & Volt Members Only/i, 'Plus & Volt');

        return `
          <div class="${cardClass}">
            <div class="voucher-ticket-meta">
              <div class="voucher-ticket-top">
                <span class="voucher-ticket-amount num">${escapeHtml(v.title)}</span>
                <span class="voucher-ticket-tag">${escapeHtml(v.tag)}</span>
              </div>
              <span class="voucher-ticket-sub">${escapeHtml(shortSub)}</span>
              <span class="voucher-code-pill">${escapeHtml(v.code)}</span>
            </div>
            ${btnHtml}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderWelcomeGiftModal(user) {
  const body = document.getElementById('welcome-gift-modal-body');
  if (!body) return;
  const welcomeVouchers = STORE_VOUCHERS.filter((v) => v.isWelcomeGift);

  body.innerHTML = `
    <div class="welcome-gift-hero">
      <div style="font-size:2rem; line-height:1;">🎉</div>
      <h3 style="margin-top:6px; font-size:1.18rem;">Welcome to E-Pliances, ${escapeHtml(user?.firstName || 'Member')}!</h3>
      <p class="text-slate" style="font-size:0.84rem; margin-top:4px;">
        We credited <strong>3 Free New-Member Vouchers</strong> and <strong>+${WELCOME_BONUS_POINTS} Bonus E-Bulsa Points (worth ₱${WELCOME_BONUS_POINTS}.00)</strong> straight to your wallet.
      </p>
    </div>

    <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
      ${welcomeVouchers.map((v) => `
        <div class="voucher-ticket voucher-ticket--welcome" style="flex:auto;">
          <div class="voucher-ticket-meta">
            <div class="voucher-ticket-top">
              <span class="voucher-ticket-amount num">${escapeHtml(v.title)}</span>
              <span class="voucher-ticket-tag">${escapeHtml(v.tag)}</span>
            </div>
            <span class="voucher-ticket-sub">${escapeHtml(v.subtitle)}</span>
            <span class="voucher-code-pill">Auto-Claimed · Code: ${escapeHtml(v.code)}</span>
          </div>
          <span class="badge-eco">&#10003; In Wallet</span>
        </div>
      `).join('')}
    </div>

    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <button type="button" class="btn btn-primary btn-lg" style="flex:1;" data-close-overlay="welcome-gift-modal-backdrop">
        Start Shopping Now
      </button>
      <button type="button" class="btn btn-secondary btn-lg" id="welcome-open-wallet-btn">
        Open My Vouchers
      </button>
    </div>
  `;
}

export function renderSearchSuggestions(rawQuery, items, totalCount, activeIndex = -1) {
  const box = document.getElementById('search-suggestions');
  if (!box) return;
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) {
    box.classList.add('is-hidden');
    box.innerHTML = '';
    return;
  }

  if (!items || items.length === 0) {
    box.innerHTML = `
      <div class="search-sug-empty">
        No appliances found for <strong>"${escapeHtml(trimmed)}"</strong>. Try TV, Aircon, Ref, Washer, Fan, or a brand name.
      </div>
    `;
    box.classList.remove('is-hidden');
    return;
  }

  box.innerHTML = `
    <div class="search-sug-header">
      <span>Best matches for "${escapeHtml(trimmed)}"</span>
      <span class="num">${totalCount} ${totalCount === 1 ? 'result' : 'results'}</span>
    </div>
    <div class="search-sug-list">
      ${items.map((p, idx) => `
        <button
          type="button"
          class="search-sug-item ${idx === activeIndex ? 'is-active' : ''}"
          role="option"
          aria-selected="${idx === activeIndex}"
          data-sug-product="${escapeHtml(p.id)}"
        >
          <span class="search-sug-thumb">
            <img src="${escapeHtml(p.image)}" alt="">
          </span>
          <span class="search-sug-meta">
            <span class="search-sug-title">${escapeHtml(p.name)}</span>
            <span class="search-sug-sub">
              ${idx === 0 ? '<span class="search-sug-top-tag">Best Match</span>' : ''}
              <span>${escapeHtml(p.brand)}</span>
              <span>&middot;</span>
              <span>${escapeHtml(p.category)}</span>
            </span>
          </span>
          <span class="search-sug-price num">${formatPHP(p.price)}</span>
        </button>
      `).join('')}
    </div>
    <button type="button" class="search-sug-footer" id="search-sug-view-all-btn">
      Press Enter to jump to all ${totalCount} ${totalCount === 1 ? 'result' : 'results'} &darr;
    </button>
  `;
  box.classList.remove('is-hidden');
}

export function renderFooterSyncStatus(storeState) {
  const el = document.getElementById('footer-sync-status');
  if (!el) return;
  if (storeState.firebaseReady) {
    el.innerHTML = `<span class="sync-dot"></span><span>Synced live with Firebase Firestore</span>`;
  } else {
    el.innerHTML = `<span class="sync-dot sync-dot--demo"></span><span>Demo Guest Mode (Configure js/firebase-config.js for live sync)</span>`;
  }
}

export function renderDemoFallbackSlot(firebaseReady) {
  const slot = document.getElementById('demo-fallback-slot');
  if (!slot) return;

  if (firebaseReady) {
    slot.innerHTML = '';
    return;
  }

  slot.innerHTML = `
    <div class="demo-fallback-box">
      <div class="demo-fallback-head">
        <strong style="font-size: 0.86rem; color: var(--navy);">Demo Guest Mode Fallback</strong>
        <span class="demo-chip">Firebase Keys Unset</span>
      </div>
      <p>
        Firebase keys in <code class="mono">js/firebase-config.js</code> are still placeholders. Choose a pre-funded demo E-Bulsa profile to test real-time wallet balance, stock deduction, checkout, and order lifecycle locally:
      </p>
      <div class="demo-persona-grid">
        ${DEMO_PERSONAS.map((p) => `
          <button type="button" class="demo-persona-btn" data-demo-persona="${escapeHtml(p.uid)}">
            <strong>${escapeHtml(p.label)}</strong>
            <span class="tier-chip" style="width:fit-content;">${escapeHtml(p.badge)}</span>
            <small>${escapeHtml(p.description)}</small>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderCustomFilterDropdowns(allProducts, filters, brandSearchQuery = '') {
  // 1. Custom Brands Dropdown with live search & 2-col count pills
  const brandCounts = {};
  allProducts.forEach((p) => {
    brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
  });
  const allBrands = Object.keys(brandCounts).sort();
  const bq = brandSearchQuery.trim().toLowerCase();
  const visibleBrands = bq ? allBrands.filter((b) => b.toLowerCase().includes(bq)) : allBrands;

  const brandRoot = document.getElementById('dd-brand');
  const brandLabel = document.getElementById('dd-brand-label');
  const brandMenu = document.getElementById('dd-brand-menu');
  if (brandRoot) brandRoot.classList.toggle('has-selection', filters.brand !== 'all');
  if (brandLabel) {
    brandLabel.textContent = filters.brand === 'all'
      ? `All Brands (${allBrands.length})`
      : `Brand: ${filters.brand}`;
  }
  if (brandMenu) {
    const activeSearch = document.getElementById('dd-brand-search');
    const keepFocus = activeSearch && document.activeElement === activeSearch;
    const brandGridHtml = `
      <button type="button" class="custom-dd-item ${filters.brand === 'all' ? 'is-selected' : ''}" data-select-brand="all" role="option" aria-selected="${filters.brand === 'all'}">
        <span>All Brands</span>
        <span class="custom-dd-item-count num">${allProducts.length}</span>
      </button>
      <div class="custom-dd-brand-grid" id="dd-brand-grid">
        ${visibleBrands.length > 0 ? visibleBrands.map((b) => `
          <button type="button" class="custom-dd-item ${filters.brand === b ? 'is-selected' : ''}" data-select-brand="${escapeHtml(b)}" role="option" aria-selected="${filters.brand === b}">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(b)}</span>
            <span class="custom-dd-item-count num">${brandCounts[b]}</span>
          </button>
        `).join('') : `<p class="text-slate" style="grid-column:1/-1; font-size:0.78rem; padding:8px; text-align:center;">No brand matching "${escapeHtml(brandSearchQuery)}"</p>`}
      </div>
    `;

    if (keepFocus) {
      const existingGrid = document.getElementById('dd-brand-grid');
      if (existingGrid) {
        existingGrid.innerHTML = visibleBrands.length > 0 ? visibleBrands.map((b) => `
          <button type="button" class="custom-dd-item ${filters.brand === b ? 'is-selected' : ''}" data-select-brand="${escapeHtml(b)}" role="option" aria-selected="${filters.brand === b}">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(b)}</span>
            <span class="custom-dd-item-count num">${brandCounts[b]}</span>
          </button>
        `).join('') : `<p class="text-slate" style="grid-column:1/-1; font-size:0.78rem; padding:8px; text-align:center;">No brand matching "${escapeHtml(brandSearchQuery)}"</p>`;
      }
    } else {
      brandMenu.innerHTML = `
        <div class="custom-dd-search-wrap">
          <label for="dd-brand-search" class="sr-only">Search appliance brands</label>
          <input type="search" id="dd-brand-search" class="custom-dd-search" value="${escapeHtml(brandSearchQuery)}" placeholder="Search ${allBrands.length} brands..." autocomplete="off">
        </div>
        ${brandGridHtml}
      `;
    }
  }

  // 2. Custom Price Range Dropdown
  const priceRoot = document.getElementById('dd-price');
  const priceLabel = document.getElementById('dd-price-label');
  const priceMenu = document.getElementById('dd-price-menu');
  const activePriceObj = PRICE_OPTIONS.find((o) => o.value === filters.priceRange) || PRICE_OPTIONS[0];
  if (priceRoot) priceRoot.classList.toggle('has-selection', filters.priceRange !== 'all');
  if (priceLabel) priceLabel.textContent = activePriceObj.label;
  if (priceMenu) {
    priceMenu.innerHTML = PRICE_OPTIONS.map((opt) => `
      <button type="button" class="custom-dd-item ${filters.priceRange === opt.value ? 'is-selected' : ''}" data-select-price="${escapeHtml(opt.value)}" role="option" aria-selected="${filters.priceRange === opt.value}">
        <span>${escapeHtml(opt.label)}</span>
        ${filters.priceRange === opt.value ? '<span>&#10003;</span>' : ''}
      </button>
    `).join('');
  }

  // 3. Custom Sort Dropdown
  const sortRoot = document.getElementById('dd-sort');
  const sortLabel = document.getElementById('dd-sort-label');
  const sortMenu = document.getElementById('dd-sort-menu');
  const activeSortObj = SORT_OPTIONS.find((o) => o.value === filters.sortBy) || SORT_OPTIONS[0];
  if (sortRoot) sortRoot.classList.toggle('has-selection', filters.sortBy !== 'featured');
  if (sortLabel) sortLabel.textContent = `Sort: ${activeSortObj.label}`;
  if (sortMenu) {
    sortMenu.innerHTML = SORT_OPTIONS.map((opt) => `
      <button type="button" class="custom-dd-item ${filters.sortBy === opt.value ? 'is-selected' : ''}" data-select-sort="${escapeHtml(opt.value)}" role="option" aria-selected="${filters.sortBy === opt.value}">
        <span>${escapeHtml(opt.label)}</span>
        ${filters.sortBy === opt.value ? '<span>&#10003;</span>' : ''}
      </button>
    `).join('');
  }
}

const CATEGORY_SHORT_LABELS = {
  'All Appliances': 'All',
  'Refrigeration': 'Refrigeration',
  'Laundry': 'Laundry',
  'Cooling & Air Quality': 'Cooling',
  'Large Cooking Appliances': 'Cooking',
  'Small Kitchen Electrics': 'Kitchen',
  'Home Entertainment & Care': 'Entertainment'
};

export function renderCategoryPills(allProducts, activeCategory) {
  const container = document.getElementById('category-pills');
  if (!container) return;

  container.innerHTML = CATEGORIES.map((cat) => {
    const count = cat === 'All Appliances'
      ? allProducts.length
      : allProducts.filter((p) => p.category === cat).length;
    const isActive = cat === activeCategory;
    const shortLabel = CATEGORY_SHORT_LABELS[cat] || cat;
    return `
      <button
        type="button"
        class="cat-pill ${isActive ? 'is-active' : ''}"
        data-category="${escapeHtml(cat)}"
        title="${escapeHtml(cat)}"
        role="tab"
        aria-selected="${isActive}"
      >
        <span>${escapeHtml(shortLabel)}</span>
        <span class="cat-pill-count num">${count}</span>
      </button>
    `;
  }).join('');
}

function renderSingleProductCard(product, activeTier, wishlistIds, compareIds, inventoryMap) {
  const liveStock = inventoryMap[product.id] ?? product.stockCount;
  const stock = getStockStatus(liveStock);
  const ptsBadge = getProductPointsBadge(product.price, activeTier);
  const isSaved = wishlistIds.includes(product.id);
  const isComparing = compareIds.includes(product.id);

  return `
    <article class="product-card ${!stock.available ? 'product-card--oos' : ''}" data-product-id="${escapeHtml(product.id)}">
      <div class="product-visual" data-open-quickview="${escapeHtml(product.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(product.name)}">
        <div class="card-badges-left">
          ${product.discountPercent > 0 ? `<span class="badge-discount num">-${product.discountPercent}%</span>` : ''}
          ${product.isInverter ? `<span class="badge-inverter">&#9889; Inverter</span>` : ''}
        </div>
        <div class="card-badges-right">
          <span class="${stock.badgeClass}">${escapeHtml(stock.label)}</span>
        </div>

        <img
          src="${escapeHtml(product.image)}"
          alt="${escapeHtml(product.brand)} ${escapeHtml(product.name)} (${escapeHtml(product.model)})"
          class="product-photo"
          loading="lazy"
        >

        <div class="card-quick-actions">
          <button
            type="button"
            class="card-icon-action ${isSaved ? 'is-saved' : ''}"
            data-toggle-wishlist="${escapeHtml(product.id)}"
            title="${isSaved ? 'Remove from Saved' : 'Save to Wishlist'}"
            aria-label="${isSaved ? 'Remove from wishlist' : 'Save to wishlist'}"
          >${isSaved ? '&#9829;' : '&#9825;'}</button>
          <button
            type="button"
            class="card-icon-action ${isComparing ? 'is-comparing' : ''}"
            data-toggle-compare="${escapeHtml(product.id)}"
            title="${isComparing ? 'Remove from Compare' : 'Compare Side-by-Side'}"
            aria-label="Compare ${escapeHtml(product.name)}"
          >&#8644;</button>
        </div>
      </div>

      <div class="product-body">
        <div class="product-meta-row">
          <span class="product-brand">${escapeHtml(product.brand)}</span>
          <span class="product-category-label">${escapeHtml(product.category)}</span>
        </div>

        <h3 class="product-title" data-open-quickview="${escapeHtml(product.id)}">${escapeHtml(product.name)}</h3>

        <div class="rating-sold-row">
          <span class="rating-group num">
            <span class="star-icon" aria-hidden="true">&#9733;</span>
            <span>${product.rating.toFixed(1)}</span>
            <span class="text-slate" style="font-weight:500;">(${formatNumber(product.reviewCount)})</span>
          </span>
          <span class="num">${escapeHtml(formatCompactSold(product.soldCount))}</span>
        </div>

        <div class="points-pill ${ptsBadge.qualifies ? '' : 'points-pill--sub'}">
          <span>${ptsBadge.qualifies ? '★' : '⚡'}</span>
          <span class="num">${escapeHtml(ptsBadge.label)}</span>
        </div>

        <div class="product-footer">
          <div class="price-row">
            <div class="price-group">
              <span class="price-current">${formatPHP(product.price)}</span>
              ${product.originalPrice ? `<span class="price-original">${formatPHP(product.originalPrice)}</span>` : ''}
            </div>
            ${product.price >= FREE_SHIPPING_THRESHOLD
              ? `<span class="free-ship-note">Free Ship</span>`
              : `<span class="mono text-slate" style="font-size:0.7rem;">${escapeHtml(product.sku)}</span>`}
          </div>

          ${stock.available ? `
            <div class="card-cta-row">
              <button type="button" class="btn btn-primary btn-sm" data-add-to-cart="${escapeHtml(product.id)}">Add to Cart</button>
              <button type="button" class="btn btn-navy btn-sm" data-buy-now="${escapeHtml(product.id)}">Buy Now</button>
            </div>
          ` : `
            <button type="button" class="btn btn-secondary btn-sm btn-block" disabled>Out of Stock</button>
          `}
        </div>
      </div>
    </article>
  `;
}

export function getShelfPreviewCount() {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
  if (w >= 1440) return 5;
  if (w >= 1024) return 4;
  if (w >= 768) return 3;
  if (w >= 375) return 4;
  return 3;
}

export function renderProductGrid(
  filteredProducts,
  totalCount,
  activeTier,
  activeFilters,
  wishlistIds,
  compareIds,
  inventoryMap,
  visibleLimit = 20,
  viewMode = 'grouped',
  expandedCategories = {},
  isLoading = false
) {
  const root = document.getElementById('product-grid');
  const summary = document.getElementById('results-summary');
  const paginationEl = document.getElementById('catalog-pagination');
  const wishlistCountLabel = document.getElementById('wishlist-count-label');
  if (wishlistCountLabel) wishlistCountLabel.textContent = String(wishlistIds.length);
  if (!root || !summary) return;

  // Loading Skeleton State (Module E)
  if (isLoading) {
    summary.innerHTML = 'Syncing live E-Pliances catalog &amp; inventory&hellip;';
    root.setAttribute('aria-busy', 'true');
    root.className = 'product-grid';
    root.innerHTML = Array.from({ length: 8 }).map(() => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-visual"></div>
        <div class="skeleton-body">
          <div class="skeleton-box skeleton-line skeleton-line--sm"></div>
          <div class="skeleton-box skeleton-line skeleton-line--lg"></div>
          <div class="skeleton-box skeleton-line skeleton-line--md"></div>
          <div class="skeleton-box skeleton-btn"></div>
        </div>
      </div>
    `).join('');
    if (paginationEl) {
      paginationEl.classList.add('is-hidden');
      paginationEl.innerHTML = '';
    }
    return;
  }

  root.removeAttribute('aria-busy');

  // Sync view mode buttons
  document.querySelectorAll('[data-view-mode]').forEach((btn) => {
    const active = btn.getAttribute('data-view-mode') === viewMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Empty Catalog State (distinct from zero filter matches — Module E)
  if (totalCount === 0) {
    summary.innerHTML = `Showing <strong class="num">0</strong> appliances`;
    root.className = 'product-grid';
    root.innerHTML = `
      <div class="empty-state">
        <h3>Catalog is currently empty</h3>
        <p>No appliances are published in the showroom catalog right now. Refresh the connection to check for updates.</p>
        <button type="button" class="btn btn-primary" id="retry-sync-catalog-btn">Refresh Catalog</button>
      </div>
    `;
    if (paginationEl) {
      paginationEl.classList.add('is-hidden');
      paginationEl.innerHTML = '';
    }
    return;
  }

  const filterNotes = [];
  if (activeFilters.category !== 'All Appliances') filterNotes.push(activeFilters.category);
  if (activeFilters.inverterOnly) filterNotes.push('Inverter');
  if (activeFilters.inStockOnly) filterNotes.push('In Stock');
  if (activeFilters.flashOnly) filterNotes.push('Flash Deals');
  if (activeFilters.wishlistOnly) filterNotes.push('Saved');
  if (activeFilters.brand !== 'all') filterNotes.push(activeFilters.brand);
  if (activeFilters.priceRange !== 'all') {
    const priceLbl = PRICE_OPTIONS.find((o) => o.value === activeFilters.priceRange)?.label || activeFilters.priceRange;
    filterNotes.push(priceLbl);
  }
  if (activeFilters.search) filterNotes.push(`"${activeFilters.search}"`);

  if (filteredProducts.length === 0) {
    summary.innerHTML = `Showing <strong class="num">0</strong> of <span class="num">${totalCount}</span> appliances${
      filterNotes.length ? ` &middot; ${escapeHtml(filterNotes.join(' · '))}` : ''
    }`;
    root.className = 'product-grid';
    root.innerHTML = `
      <div class="empty-state">
        <h3>No matching appliances found</h3>
        <p>Try adjusting your search keywords, category, price range, or stock filter.</p>
        <button type="button" class="btn btn-primary" id="reset-filters-btn">Reset All Filters</button>
      </div>
    `;
    if (paginationEl) {
      paginationEl.classList.add('is-hidden');
      paginationEl.innerHTML = '';
    }
    return;
  }

  // MODE 1: Organized Category Showcase Sections (Default on "All Appliances" when not actively searching)
  const hasSearchQuery = Boolean(activeFilters.search && activeFilters.search.trim());
  if (activeFilters.category === 'All Appliances' && viewMode === 'grouped' && !hasSearchQuery) {
    const orderedCats = CATEGORIES.slice(1);
    const groups = orderedCats
      .map((cat) => ({
        name: cat,
        meta: CATEGORY_META[cat] || { icon: '⚡', tagline: '' },
        items: filteredProducts.filter((p) => p.category === cat)
      }))
      .filter((g) => g.items.length > 0);

    summary.innerHTML = `Organized into <strong class="num">${groups.length}</strong> categories (<strong class="num">${filteredProducts.length}</strong> of <span class="num">${totalCount}</span> appliances)${
      filterNotes.length ? ` &middot; ${escapeHtml(filterNotes.join(' · '))}` : ''
    }`;

    const previewCount = getShelfPreviewCount();
    root.className = 'category-sections-stack';
    root.innerHTML = groups.map((group) => {
      const isExpanded = Boolean(expandedCategories[group.name]);
      const shownItems = isExpanded ? group.items : group.items.slice(0, previewCount);
      const hiddenCount = Math.max(0, group.items.length - shownItems.length);

      return `
        <section class="category-section" aria-label="${escapeHtml(group.name)}">
          <div class="category-section-header">
            <div class="category-section-title-group">
              <span class="category-icon-badge" aria-hidden="true">${group.meta.icon}</span>
              <div>
                <h2 class="category-section-heading">
                  <span>${escapeHtml(group.name)}</span>
                  <span class="category-count-pill num">${group.items.length} ${group.items.length === 1 ? 'item' : 'items'}</span>
                </h2>
                <p class="category-section-tagline">${escapeHtml(group.meta.tagline)}</p>
              </div>
            </div>

            <div class="category-section-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-focus-category="${escapeHtml(group.name)}">
                View All ${group.items.length} &rarr;
              </button>
            </div>
          </div>

          <div class="product-grid">
            ${shownItems.map((p) => renderSingleProductCard(p, activeTier, wishlistIds, compareIds, inventoryMap)).join('')}
          </div>

          ${group.items.length > previewCount ? `
            <div class="category-section-footer">
              <span class="text-slate num" style="font-size:0.82rem; font-weight:600;">
                Showing ${shownItems.length} of ${group.items.length} in ${escapeHtml(group.name)}
              </span>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                <button type="button" class="btn btn-ghost btn-sm" data-toggle-cat-expand="${escapeHtml(group.name)}">
                  ${isExpanded ? `Show Less (Top ${previewCount})` : `Expand +${hiddenCount} More Here`}
                </button>
                <button type="button" class="btn btn-primary btn-sm" data-focus-category="${escapeHtml(group.name)}">
                  Open ${escapeHtml(group.name)} &rarr;
                </button>
              </div>
            </div>
          ` : ''}
        </section>
      `;
    }).join('');

    if (paginationEl) {
      paginationEl.classList.add('is-hidden');
      paginationEl.innerHTML = '';
    }
    return;
  }

  // MODE 2: Single Dedicated Category View OR Flat "All Grid" View
  const isSingleCategory = activeFilters.category !== 'All Appliances';
  const visibleSlice = isSingleCategory ? filteredProducts : filteredProducts.slice(0, visibleLimit);
  const remaining = Math.max(0, filteredProducts.length - visibleSlice.length);

  summary.innerHTML = !isSingleCategory && remaining > 0
    ? `Showing <strong class="num">1&ndash;${visibleSlice.length}</strong> of <strong class="num">${filteredProducts.length}</strong> matching appliances (<span class="num">${totalCount}</span> total)${
        filterNotes.length ? ` &middot; ${escapeHtml(filterNotes.join(' · '))}` : ''
      }`
    : `Showing <strong class="num">${filteredProducts.length}</strong> of <span class="num">${totalCount}</span> appliances${
        filterNotes.length ? ` &middot; ${escapeHtml(filterNotes.join(' · '))}` : ''
      }`;

  const singleBannerHtml = isSingleCategory
    ? (() => {
        const meta = CATEGORY_META[activeFilters.category] || { icon: '⚡', tagline: '' };
        return `
          <div class="single-category-banner">
            <div class="category-section-title-group">
              <span class="category-icon-badge" aria-hidden="true">${meta.icon}</span>
              <div>
                <h2 class="category-section-heading">
                  <span>${escapeHtml(activeFilters.category)}</span>
                  <span class="category-count-pill num">${filteredProducts.length} ${filteredProducts.length === 1 ? 'item' : 'items'}</span>
                </h2>
                <p class="category-section-tagline">${escapeHtml(meta.tagline)}</p>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-category="All Appliances">
              &larr; All Categories
            </button>
          </div>
        `;
      })()
    : '';

  root.className = '';
  root.innerHTML = `
    ${singleBannerHtml}
    <div class="product-grid">
      ${visibleSlice.map((p) => renderSingleProductCard(p, activeTier, wishlistIds, compareIds, inventoryMap)).join('')}
    </div>
  `;

  if (paginationEl) {
    if (!isSingleCategory && remaining > 0) {
      const nextStep = Math.min(20, remaining);
      const pct = Math.round((visibleSlice.length / filteredProducts.length) * 100);
      paginationEl.classList.remove('is-hidden');
      paginationEl.innerHTML = `
        <div class="catalog-pagination-meta num">
          Viewed <strong>${visibleSlice.length}</strong> of <strong>${filteredProducts.length}</strong> appliances
        </div>
        <div class="progress-track" style="max-width:300px;">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
        <div class="catalog-pagination-actions">
          <button type="button" class="btn btn-primary" id="load-more-products-btn">
            Load ${nextStep} More Appliances
          </button>
          <button type="button" class="btn btn-secondary" id="show-all-products-btn">
            Show All ${filteredProducts.length}
          </button>
        </div>
      `;
    } else if (!isSingleCategory && filteredProducts.length > 20) {
      paginationEl.classList.remove('is-hidden');
      paginationEl.innerHTML = `
        <div class="catalog-pagination-meta num">
          Showing all <strong>${filteredProducts.length}</strong> appliances &middot;
          <button type="button" class="btn btn-ghost btn-sm" id="back-to-top-catalog-btn" style="margin-left:8px;">Back to Top &uarr;</button>
        </div>
      `;
    } else {
      paginationEl.classList.add('is-hidden');
      paginationEl.innerHTML = '';
    }
  }
}

export function renderCompareTray(compareProducts) {
  const tray = document.getElementById('compare-tray');
  if (!tray) return;
  if (compareProducts.length === 0) {
    tray.classList.add('is-hidden');
    tray.innerHTML = '';
    return;
  }

  tray.classList.remove('is-hidden');
  tray.innerHTML = `
    <div class="compare-tray-items">
      <strong style="font-size:0.82rem; white-space:nowrap;">Compare (${compareProducts.length}/3):</strong>
      ${compareProducts.map((p) => `
        <span class="compare-thumb-chip">
          <img src="${escapeHtml(p.image)}" alt="">
          <span>${escapeHtml(p.brand)} ${escapeHtml(p.model)}</span>
          <button type="button" class="compare-chip-remove" data-toggle-compare="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.name)}">&times;</button>
        </span>
      `).join('')}
    </div>
    <div style="display:flex; gap:8px; align-items:center;">
      <button type="button" class="btn btn-ghost btn-sm" style="color:#CBD5E1; border-color:rgba(255,255,255,0.2);" id="clear-compare-btn">Clear</button>
      <button type="button" class="btn btn-cyan btn-sm" id="open-compare-modal-btn" ${compareProducts.length < 2 ? 'disabled' : ''}>
        Compare Now
      </button>
    </div>
  `;
}

export function renderCompareModal(compareProducts, activeTier, inventoryMap) {
  const body = document.getElementById('compare-modal-body');
  if (!body) return;

  if (compareProducts.length < 2) {
    body.innerHTML = `<p class="text-slate">Select at least 2 appliances to compare side-by-side.</p>`;
    return;
  }

  body.innerHTML = `
    <div class="compare-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Appliance</th>
            ${compareProducts.map((p) => `
              <td>
                <div class="compare-col-head">
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">
                  <strong style="font-size:0.86rem; color:var(--navy);">${escapeHtml(p.name)}</strong>
                  <span class="mono text-slate" style="font-size:0.72rem;">${escapeHtml(p.brand)} &middot; ${escapeHtml(p.sku)}</span>
                </div>
              </td>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Stock Status</th>
            ${compareProducts.map((p) => {
              const st = getStockStatus(inventoryMap[p.id] ?? p.stockCount);
              return `<td><span class="${st.badgeClass}">${escapeHtml(st.label)}</span></td>`;
            }).join('')}
          </tr>
          <tr>
            <th>Price &amp; Savings</th>
            ${compareProducts.map((p) => `
              <td class="num">
                <strong style="font-size:1.02rem;">${formatPHP(p.price)}</strong>
                ${p.originalPrice ? `<div class="text-slate" style="font-size:0.76rem; text-decoration:line-through;">${formatPHP(p.originalPrice)}</div>` : ''}
                ${p.discountPercent > 0 ? `<span class="badge-discount" style="margin-top:4px;">-${p.discountPercent}%</span>` : ''}
              </td>
            `).join('')}
          </tr>
          <tr>
            <th>E-Bulsa Points (${escapeHtml(activeTier)})</th>
            ${compareProducts.map((p) => {
              const badge = getProductPointsBadge(p.price, activeTier);
              return `<td><span class="points-pill num">${escapeHtml(badge.label)}</span></td>`;
            }).join('')}
          </tr>
          <tr>
            <th>Rating &amp; Sold</th>
            ${compareProducts.map((p) => `
              <td class="num"><span class="star-icon">&#9733;</span> <strong>${p.rating.toFixed(1)}</strong> (${formatNumber(p.reviewCount)}) &middot; ${escapeHtml(formatCompactSold(p.soldCount))}</td>
            `).join('')}
          </tr>
          <tr>
            <th>Inverter &amp; DOE</th>
            ${compareProducts.map((p) => `
              <td>
                ${p.isInverter ? `<span class="badge-inverter">&#9889; Inverter</span>` : `<span class="spec-tag">Standard</span>`}
                <div style="margin-top:4px; font-size:0.78rem;">${escapeHtml(p.doeRating)}</div>
              </td>
            `).join('')}
          </tr>
          <tr>
            <th>Voltage / Power</th>
            ${compareProducts.map((p) => `<td class="mono" style="font-size:0.76rem;">${escapeHtml(p.voltageSpec)}</td>`).join('')}
          </tr>
          <tr>
            <th>Dimensions</th>
            ${compareProducts.map((p) => `<td>${escapeHtml(p.dimensions)}</td>`).join('')}
          </tr>
          <tr>
            <th>Warranty</th>
            ${compareProducts.map((p) => `<td>${escapeHtml(p.warranty)}</td>`).join('')}
          </tr>
          <tr>
            <th>Action</th>
            ${compareProducts.map((p) => {
              const st = getStockStatus(inventoryMap[p.id] ?? p.stockCount);
              return `
                <td>
                  <button type="button" class="btn btn-primary btn-sm btn-block" data-add-to-cart="${escapeHtml(p.id)}" ${st.available ? '' : 'disabled'}>
                    ${st.available ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </td>
              `;
            }).join('')}
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

export function renderCartDrawer(cartItems, activeTier, inventoryMap) {
  const countBadge = document.getElementById('cart-count-badge');
  const subtitle = document.getElementById('cart-drawer-subtitle');
  const clearBtn = document.getElementById('clear-cart-trigger-btn');
  const itemsEl = document.getElementById('cart-drawer-items');
  const footerEl = document.getElementById('cart-drawer-footer');

  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotalCentavos = cartItems.reduce((sum, item) => sum + toCentavos(item.price) * item.qty, 0);
  const subtotal = fromCentavos(subtotalCentavos);
  const shippingFee = calculateShippingFee(subtotal);
  const vatIncluded = fromCentavos(computeInclusiveVatCentavos(subtotalCentavos));
  const threshold = getThresholdProgress(subtotal);
  const totals = computeCheckoutTotals({
    subtotal,
    shippingFee,
    installationFee: 0,
    paymentMethod: PAYMENT_METHODS.EBULSA_CARD,
    tierName: activeTier
  });

  if (countBadge) {
    countBadge.textContent = String(totalQty);
    countBadge.dataset.count = String(totalQty);
  }
  const mobCartBadge = document.getElementById('mob-nav-cart-badge');
  if (mobCartBadge) {
    mobCartBadge.textContent = totalQty > 99 ? '99+' : String(totalQty);
    mobCartBadge.classList.toggle('is-hidden', totalQty === 0);
  }
  if (subtitle) {
    subtitle.textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'} selected`;
  }
  if (clearBtn) {
    clearBtn.classList.toggle('is-hidden', cartItems.length === 0);
  }
  if (!itemsEl || !footerEl) return;

  if (cartItems.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.6" aria-hidden="true">
          <circle cx="9" cy="20" r="1.5"/>
          <circle cx="18" cy="20" r="1.5"/>
          <path d="M3 4H5.5L7.6 15.2C7.8 16.2 8.7 17 9.8 17H17.8C18.8 17 19.7 16.3 19.9 15.3L21.5 8H6.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <strong>Your cart is currently empty</strong>
        <p style="font-size: 0.85rem;">Add appliances totaling ₱1,000+ to unlock E-Bulsa loyalty points at checkout.</p>
      </div>
    `;
    footerEl.innerHTML = `
      <button type="button" class="btn btn-secondary btn-block" data-close-overlay="cart-drawer-backdrop">Continue Shopping</button>
    `;
    return;
  }

  // Total qty per productId across variants for strict stock capping
  const qtyByProduct = {};
  cartItems.forEach((it) => {
    qtyByProduct[it.id] = (qtyByProduct[it.id] || 0) + it.qty;
  });

  itemsEl.innerHTML = cartItems.map((item) => {
    const liveStock = inventoryMap[item.id] ?? item.stockCount;
    const otherVariantsQty = Math.max(0, (qtyByProduct[item.id] || item.qty) - item.qty);
    const maxAllowedForLine = Math.max(1, liveStock - otherVariantsQty);
    const atStockCap = item.qty >= maxAllowedForLine || liveStock <= 0;

    return `
      <div class="cart-item">
        <div class="cart-item-thumb">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-title">${escapeHtml(item.name)}</div>
              <div class="mono text-slate" style="font-size: 0.71rem;">
                ${escapeHtml(item.sku || item.model)}${item.variantLabel ? ` &middot; ${escapeHtml(item.variantLabel)}` : ''} &middot; ${formatPHP(item.price)}
              </div>
            </div>
            <button type="button" class="cart-remove-btn" data-cart-remove="${escapeHtml(item.cartKey)}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
          </div>

          ${atStockCap ? `<div class="cart-stock-limit-note">Max available stock reached (${liveStock} in stock)</div>` : ''}

          <div class="cart-item-bottom">
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(item.cartKey)}" aria-label="Decrease quantity">&minus;</button>
              <label for="cart-qty-${escapeHtml(item.cartKey)}" class="sr-only">Quantity for ${escapeHtml(item.name)}</label>
              <input
                type="number"
                id="cart-qty-${escapeHtml(item.cartKey)}"
                class="qty-input num"
                data-cart-qty-input="${escapeHtml(item.cartKey)}"
                value="${item.qty}"
                min="1"
                max="${maxAllowedForLine}"
              >
              <button type="button" class="qty-btn" data-cart-inc="${escapeHtml(item.cartKey)}" aria-label="Increase quantity" ${atStockCap ? 'disabled' : ''}>+</button>
            </div>
            <span class="cart-line-price">${formatPHP(item.price * item.qty)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const pointsProgressHtml = threshold.qualified
    ? `
      <div class="checkout-points-preview">
        <span>★ Pay with E-Bulsa Card (${escapeHtml(activeTier)})</span>
        <span class="num">+${formatNumber(totals.pointsEarned)} pts</span>
      </div>
    `
    : `
      <div class="progress-block">
        <div class="progress-header">
          <span>Add ${formatPHP(threshold.remaining)} more to unlock points</span>
          <span class="num">${formatPHP(subtotal)} / ${formatPHP(MIN_SUBTOTAL_FOR_POINTS)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${threshold.percent}%;"></div>
        </div>
      </div>
    `;

  footerEl.innerHTML = `
    ${pointsProgressHtml}
    <div class="summary-row">
      <span>Product Subtotal</span>
      <strong>${formatPHP(subtotal, true)}</strong>
    </div>
    <div class="summary-row" style="font-size:0.78rem;">
      <span>12% VAT (Included in price)</span>
      <strong>${formatPHP(vatIncluded, true)}</strong>
    </div>
    <div class="summary-row">
      <span>Est. Standard Shipping</span>
      <strong>${shippingFee === 0 ? '<span class="text-green">FREE</span>' : formatPHP(shippingFee, true)}</strong>
    </div>
    <div class="summary-row summary-row--total">
      <span>Estimated Total</span>
      <span>${formatPHP(subtotal + shippingFee, true)}</span>
    </div>
    <button type="button" class="btn btn-primary btn-lg btn-block" id="proceed-checkout-btn">
      Proceed to Checkout
    </button>
  `;
}

export function renderCheckoutModal(cartItems, storeState, checkoutState, claimedVouchers) {
  const titleEl = document.getElementById('checkout-modal-title');
  const subEl = document.getElementById('checkout-modal-subtitle');
  const body = document.getElementById('checkout-modal-body');
  if (!body) return;

  // If a recent order just completed, render the dedicated Order Confirmation Screen
  if (checkoutState.lastConfirmedOrder) {
    renderOrderConfirmationScreen(checkoutState.lastConfirmedOrder, checkoutState.lastConfirmedTxId);
    return;
  }

  if (titleEl) titleEl.textContent = 'Checkout';
  if (subEl) subEl.textContent = 'Fast nationwide delivery & secure payment';

  if (cartItems.length === 0) {
    body.innerHTML = `<div class="empty-state"><h3>Your cart is empty</h3><p>Add an appliance before checking out.</p></div>`;
    return;
  }

  const user = storeState.user;
  const saved = user?.savedShipping || null;
  const activeTier = user ? user.loyaltyTier : 'Starter';
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const possibleInstallFee = cartItems.reduce((sum, i) => sum + (i.installationFee || 0) * i.qty, 0);
  const selectedRegion = SHIPPING_REGIONS.find((r) => r.id === checkoutState.regionId) || SHIPPING_REGIONS[0];
  const isPickup = checkoutState.deliveryMethod === 'PICKUP';

  const defaultFullName = checkoutState.delivery.fullName || saved?.fullName ||
    (user ? [user.firstName, user.middleName, user.lastName].filter(Boolean).join(' ') : '');
  const defaultPhone = checkoutState.delivery.phone || saved?.phone || (user ? user.phone : '');
  const defaultAddress = checkoutState.delivery.address || saved?.address || '';
  const defaultNote = checkoutState.delivery.note || saved?.note || '';

  body.innerHTML = `
    <div class="checkout-layout">
      <div class="checkout-left-col">
        <!-- Step 1: Delivery & Recipient -->
        <div class="checkout-section">
          <h3 class="checkout-section-title">1. Delivery &amp; Recipient</h3>

          <div class="delivery-method-grid" role="radiogroup" aria-label="Delivery method">
            ${DELIVERY_METHODS.map((dm) => {
              const selected = checkoutState.deliveryMethod === dm.id;
              return `
                <label class="delivery-option ${selected ? 'is-selected' : ''}" data-delivery-box="${escapeHtml(dm.id)}">
                  <span class="delivery-option-top">
                    <span style="display:inline-flex; align-items:center; gap:6px;">
                      <input type="radio" name="checkout-delivery-method" value="${escapeHtml(dm.id)}" ${selected ? 'checked' : ''}>
                      <strong>${escapeHtml(dm.label)}</strong>
                    </span>
                    <span class="tier-chip">${escapeHtml(dm.badge)}</span>
                  </span>
                  <small>${escapeHtml(dm.etaNote)}</small>
                </label>
              `;
            }).join('')}
          </div>

          <div class="form-grid">
            <div class="form-row-2">
              <div class="field" data-field="chk-fullname">
                <label for="chk-fullname">Full Name *</label>
                <input type="text" id="chk-fullname" value="${escapeHtml(defaultFullName)}" placeholder="Juan Dela Cruz" required aria-describedby="err-chk-fullname">
                <span class="field-error" id="err-chk-fullname" role="alert"></span>
              </div>
              <div class="field" data-field="chk-phone">
                <label for="chk-phone">Mobile Number *</label>
                <input type="tel" id="chk-phone" value="${escapeHtml(defaultPhone)}" placeholder="0917 123 4567" required aria-describedby="err-chk-phone">
                <span class="field-error" id="err-chk-phone" role="alert"></span>
              </div>
            </div>

            <div id="chk-shipping-fields" class="form-grid ${isPickup ? 'is-hidden' : ''}">
              <div class="field">
                <label for="chk-region">Region</label>
                <select id="chk-region">
                  ${SHIPPING_REGIONS.map((r) => `
                    <option value="${escapeHtml(r.id)}" ${r.id === selectedRegion.id ? 'selected' : ''}>
                      ${escapeHtml(r.label)} &mdash; ${escapeHtml(r.eta)} (${subtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatPHP(r.baseFee)})
                    </option>
                  `).join('')}
                </select>
              </div>
              <div class="field" data-field="chk-address">
                <label for="chk-address">Delivery Address *</label>
                <input type="text" id="chk-address" value="${escapeHtml(defaultAddress)}" placeholder="Unit / House No., Street, Barangay, City" aria-describedby="err-chk-address">
                <span class="field-error" id="err-chk-address" role="alert"></span>
              </div>
            </div>

            <div id="chk-pickup-fields" class="field ${isPickup ? '' : 'is-hidden'}" data-field="chk-pickup-branch">
              <label for="chk-pickup-branch">Pickup Showroom *</label>
              <select id="chk-pickup-branch" aria-describedby="err-chk-pickup-branch">
                ${PICKUP_BRANCHES.map((b) => `<option value="${escapeHtml(b)}" ${checkoutState.pickupBranch === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
              </select>
              <span class="field-error" id="err-chk-pickup-branch" role="alert"></span>
            </div>

            <div class="field">
              <label for="chk-note">Delivery Note (Optional)</label>
              <input type="text" id="chk-note" value="${escapeHtml(defaultNote)}" placeholder="Gate pass or arrival instructions">
            </div>

            ${user ? `
              <label class="addon-check" for="chk-save-shipping">
                <input type="checkbox" id="chk-save-shipping" ${checkoutState.saveShipping ? 'checked' : ''}>
                <span>Save shipping details for next order</span>
              </label>
            ` : ''}

            ${possibleInstallFee > 0 ? `
              <label class="addon-check ${isPickup ? 'is-hidden' : ''}" id="chk-install-wrap" for="chk-install-toggle">
                <input type="checkbox" id="chk-install-toggle" ${checkoutState.includeInstallation ? 'checked' : ''}>
                <span>
                  <strong>Add Technician Installation (+${formatPHP(possibleInstallFee)})</strong><br>
                  <span class="text-slate">Authorized setup with official warranty stamp.</span>
                </span>
              </label>
            ` : ''}
          </div>
        </div>

        <!-- Step 2: Store Vouchers -->
        <div class="checkout-section">
          <div class="checkout-section-title">
            <span>2. Store Vouchers</span>
            <span class="text-slate" style="font-size:0.76rem; font-weight:600;">Optional</span>
          </div>
          <div id="chk-vouchers-slot"></div>
        </div>

        <!-- Step 3: Payment Method -->
        <div class="checkout-section">
          <div class="checkout-section-title">
            <span>3. Payment Method</span>
            <span class="tier-chip">${escapeHtml(activeTier)} · ${escapeHtml(getTierMeta(activeTier).rateLabel)}</span>
          </div>

          <div class="payment-options">
            <label class="payment-option payment-option--ebulsa ${checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD ? 'is-selected' : ''}" data-payment-box="${PAYMENT_METHODS.EBULSA_CARD}">
              <input type="radio" name="checkout-payment" value="${PAYMENT_METHODS.EBULSA_CARD}" ${checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD ? 'checked' : ''}>
              <div class="payment-option-body">
                <div class="payment-option-head">
                  <span class="payment-option-title">
                    ${getEBulsaMarkSvg(22)}
                    <span>E-Bulsa Card</span>
                  </span>
                  <span class="points-pill num" id="chk-ebulsa-pill"></span>
                </div>
                <span class="payment-option-desc">Instant wallet payment &amp; loyalty points on &#8369;1,000+ orders.</span>

                ${user ? `
                  <div class="ebulsa-card-meta-strip">
                    <span class="mono" style="font-weight:700;">${escapeHtml(maskCardNumber(user.ebulsaCardNumber))}</span>
                    <span class="num">Balance: <strong>${formatPHP(user.balance, true)}</strong></span>
                  </div>
                  <div id="chk-balance-warning"></div>
                ` : `
                  <div class="ebulsa-card-meta-strip">
                    <span>Connect your E-Bulsa wallet to pay &amp; earn points</span>
                    <button type="button" class="btn btn-cyan btn-sm" id="chk-inline-signin-btn">Sign in with E-Bulsa &rarr;</button>
                  </div>
                `}
              </div>
            </label>

            <label class="payment-option payment-option--standard ${checkoutState.paymentMethod === PAYMENT_METHODS.COD ? 'is-selected' : ''}" data-payment-box="${PAYMENT_METHODS.COD}">
              <input type="radio" name="checkout-payment" value="${PAYMENT_METHODS.COD}" ${checkoutState.paymentMethod === PAYMENT_METHODS.COD ? 'checked' : ''}>
              <div class="payment-option-body">
                <div class="payment-option-head">
                  <span class="payment-option-title">Cash on Delivery (COD)</span>
                  <span class="spec-tag">No sign-in needed</span>
                </div>
                <span class="payment-option-desc">Pay in cash upon delivery or store pickup.</span>
              </div>
            </label>

            <label class="payment-option payment-option--standard ${checkoutState.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER ? 'is-selected' : ''}" data-payment-box="${PAYMENT_METHODS.BANK_TRANSFER}">
              <input type="radio" name="checkout-payment" value="${PAYMENT_METHODS.BANK_TRANSFER}" ${checkoutState.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER ? 'checked' : ''}>
              <div class="payment-option-body">
                <div class="payment-option-head">
                  <span class="payment-option-title">Bank Transfer (InstaPay / PESONet)</span>
                  <span class="spec-tag">No sign-in needed</span>
                </div>
                <span class="payment-option-desc">Direct transfer to E-Pliances PH corporate account.</span>
                <div id="chk-bank-panel" class="bank-sim-panel ${checkoutState.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER ? '' : 'is-hidden'}">
                  <div class="form-row-2">
                    <div class="field">
                      <label for="chk-bank-channel">Bank Account</label>
                      <select id="chk-bank-channel">
                        <option value="BDO Unibank — Acct #0048-2910-5541 (E-Pliances PH Corp.)" ${checkoutState.bankChannel?.startsWith('BDO') ? 'selected' : ''}>BDO Unibank · 0048-2910-5541</option>
                        <option value="BPI — Acct #3191-0482-77 (E-Pliances PH Corp.)" ${checkoutState.bankChannel?.startsWith('BPI') ? 'selected' : ''}>BPI · 3191-0482-77</option>
                        <option value="UnionBank — Acct #1094-5520-8831 (E-Pliances PH Corp.)" ${checkoutState.bankChannel?.startsWith('UnionBank') ? 'selected' : ''}>UnionBank · 1094-5520-8831</option>
                      </select>
                    </div>
                    <div class="field">
                      <label for="chk-bank-ref">Reference No. (Optional)</label>
                      <input type="text" id="chk-bank-ref" value="${escapeHtml(checkoutState.bankRef || '')}" placeholder="e.g. IP-94820174">
                    </div>
                  </div>
                </div>
              </div>
            </label>
          </div>

          <div id="chk-nudge-slot"></div>
        </div>

        <!-- Step 4: Redeem E-Bulsa Points (Shown cleanly only when signed in) -->
        <div class="checkout-section ${user ? '' : 'is-hidden'}" id="chk-redeem-section">
          <div class="checkout-section-title">
            <span>4. Redeem E-Bulsa Points</span>
            <span class="text-slate" style="font-size: 0.76rem; font-weight: 600;">1 pt = &#8369;1.00 &middot; Max 50%</span>
          </div>
          <div id="chk-redeem-slot"></div>
        </div>
      </div>

      <!-- Full-Height Right Receipt-Style Order Summary Panel -->
      <aside class="checkout-summary-card" aria-label="Order Receipt Summary">
        <div class="checkout-summary-sticky">
          <div class="pos-receipt">
            <div class="pos-receipt-head">
              <div class="pos-receipt-brand">
                ${getEPliancesMarkSvg(24)}
                <span>E-PLIANCES PH</span>
              </div>
              <div class="pos-receipt-sub mono">SALES RECEIPT &middot; VAT REGISTERED</div>
              <div class="pos-receipt-meta mono">
                <span>${escapeHtml(new Date().toLocaleDateString('en-PH', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase())}</span>
                <span id="chk-receipt-pay-tag">E-BULSA CARD</span>
              </div>
            </div>

            <div class="pos-receipt-divider" aria-hidden="true"></div>

            <div class="pos-receipt-cols mono">
              <span>QTY &nbsp;DESCRIPTION</span>
              <span>AMOUNT</span>
            </div>

            <div class="checkout-mini-list pos-receipt-items">
              ${cartItems.map((i) => `
                <div class="checkout-mini-item pos-receipt-item">
                  <span class="pos-receipt-item-name">
                    <strong class="mono num">${i.qty}x</strong> ${escapeHtml(i.name)}
                    <small class="mono num">${formatPHP(i.price)} ea${i.variantLabel ? ` · ${escapeHtml(i.variantLabel)}` : ''}</small>
                  </span>
                  <strong class="mono num pos-receipt-item-amt">${formatPHP(i.price * i.qty, true)}</strong>
                </div>
              `).join('')}
            </div>

            <div class="pos-receipt-divider" aria-hidden="true"></div>

            <div id="chk-totals-slot" class="pos-receipt-totals"></div>

            <div id="chk-error-box" class="form-alert is-hidden" role="alert"></div>

            <div class="pos-receipt-cta-wrap">
              <button type="button" class="btn btn-primary btn-lg btn-block" id="place-order-submit-btn">
                Buy Now
              </button>
            </div>

            <div class="pos-receipt-divider pos-receipt-divider--tight" aria-hidden="true"></div>

            <div class="pos-receipt-footer">
              <div class="pos-receipt-barcode" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span><span></span>
                <span></span><span></span><span></span><span></span><span></span><span></span>
                <span></span><span></span><span></span><span></span><span></span><span></span>
                <span></span><span></span><span></span><span></span><span></span><span></span>
                <span></span><span></span><span></span><span></span>
              </div>
              <span class="pos-receipt-foot-note mono">12% VAT INCL. &middot; POINTS CREDIT ON DELIVERY</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  `;

  syncCheckoutDynamicAreas(cartItems, storeState, checkoutState, claimedVouchers);
}

export function syncCheckoutDynamicAreas(cartItems, storeState, checkoutState, claimedVouchers = []) {
  if (checkoutState.lastConfirmedOrder) return;

  const user = storeState.user;
  const activeTier = user ? user.loyaltyTier : 'Starter';
  const usedVouchers = user ? (user.usedVouchers || []) : [];
  const availablePoints = user ? user.availablePoints : 0;
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const hasInverterItem = cartItems.some((i) => i.isInverter);
  const selectedRegion = SHIPPING_REGIONS.find((r) => r.id === checkoutState.regionId) || SHIPPING_REGIONS[0];
  const isPickup = checkoutState.deliveryMethod === 'PICKUP';

  const shippingFee = calculateDeliveryFee(subtotal, checkoutState.deliveryMethod, selectedRegion.baseFee);
  const possibleInstallFee = cartItems.reduce((sum, i) => sum + (i.installationFee || 0) * i.qty, 0);
  const installationFee = checkoutState.includeInstallation && !isPickup ? possibleInstallFee : 0;

  let activeVoucherObj = null;
  if (checkoutState.appliedVoucherCode) {
    const candidate = STORE_VOUCHERS.find((v) => v.code === checkoutState.appliedVoucherCode);
    if (candidate) {
      const check = evaluateVoucherEligibility(candidate, {
        subtotal,
        hasInverterItem,
        userTier: activeTier,
        usedVouchers,
        isSignedIn: Boolean(user),
        shippingFee
      });
      if (check.eligible) activeVoucherObj = candidate;
    }
  }
  const voucherSavings = calculateVoucherSavings(activeVoucherObj, subtotal, shippingFee);

  const totals = computeCheckoutTotals({
    subtotal,
    shippingFee,
    installationFee,
    voucherDiscount: voucherSavings.productDiscount,
    shippingVoucherDiscount: voucherSavings.shippingDiscount,
    paymentMethod: checkoutState.paymentMethod,
    tierName: activeTier,
    availablePoints,
    requestedPoints: checkoutState.requestedPoints
  });

  // Delivery method selection highlight + address/pickup field visibility
  document.querySelectorAll('[data-delivery-box]').forEach((box) => {
    const id = box.getAttribute('data-delivery-box');
    const selected = id === checkoutState.deliveryMethod;
    box.classList.toggle('is-selected', selected);
    const r = box.querySelector('input[type="radio"]');
    if (r) r.checked = selected;
  });
  document.getElementById('chk-shipping-fields')?.classList.toggle('is-hidden', isPickup);
  document.getElementById('chk-pickup-fields')?.classList.toggle('is-hidden', !isPickup);
  document.getElementById('chk-install-wrap')?.classList.toggle('is-hidden', isPickup);

  // Update E-Bulsa points badge inside payment box
  const ebulsaPill = document.getElementById('chk-ebulsa-pill');
  if (ebulsaPill) {
    ebulsaPill.textContent = totals.threshold.qualified
      ? `★ Earns ${formatNumber(totals.potentialEbulsaPoints)} pts`
      : `Add ${formatPHP(totals.threshold.remaining)} to earn pts`;
  }

  // Render Manual Promo Code Entry + Claimed Vouchers Selector
  const voucherSlot = document.getElementById('chk-vouchers-slot');
  if (voucherSlot) {
    const claimedList = STORE_VOUCHERS.filter(
      (v) => claimedVouchers.includes(v.code) && !(v.oneTimeUse && usedVouchers.includes(v.code))
    );
    const existingInputVal = document.getElementById('chk-promo-input')?.value || '';
    const promoMsg = checkoutState.promoFeedback || '';

    voucherSlot.innerHTML = `
      <div class="promo-entry-row">
        <label for="chk-promo-input" class="sr-only">Enter voucher or promo code</label>
        <input type="text" id="chk-promo-input" value="${escapeHtml(existingInputVal)}" placeholder="Enter voucher code (e.g. WELCOME300, FREESHIPNEW)">
        <button type="button" class="btn btn-navy btn-sm" id="chk-promo-apply-btn">Apply Code</button>
      </div>
      ${promoMsg ? `<div style="font-size:0.78rem; font-weight:700; margin-bottom:10px; color:${checkoutState.promoFeedbackOk ? 'var(--eco-green)' : 'var(--danger)'};">${escapeHtml(promoMsg)}</div>` : ''}
      ${claimedList.length === 0 ? `
        <div class="summary-row" style="font-size:0.82rem;">
          <span>No vouchers in wallet yet.</span>
          <button type="button" class="btn btn-cyan btn-sm" id="chk-claim-all-vouchers-btn">Claim Mall Vouchers</button>
        </div>
      ` : `
        <div class="checkout-voucher-list">
          ${claimedList.map((v) => {
            const check = evaluateVoucherEligibility(v, {
              subtotal,
              hasInverterItem,
              userTier: activeTier,
              usedVouchers,
              isSignedIn: Boolean(user),
              shippingFee
            });
            const applied = activeVoucherObj && activeVoucherObj.code === v.code;
            return `
              <button
                type="button"
                class="checkout-voucher-option ${applied ? 'is-active' : ''} ${check.eligible ? '' : 'is-disabled'}"
                data-apply-voucher="${escapeHtml(v.code)}"
                ${check.eligible ? '' : 'disabled'}
              >
                <div style="text-align:left;">
                  <strong>${escapeHtml(v.title)} <span class="mono">(${escapeHtml(v.code)})</span></strong>
                  <div class="text-slate" style="font-size:0.73rem;">${escapeHtml(check.eligible ? v.subtitle : check.reason)}</div>
                </div>
                <span class="${applied ? 'badge-eco' : 'spec-tag'}">${applied ? '&#10003; Applied' : (check.eligible ? 'Apply' : 'Locked')}</span>
              </button>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // Payment option highlight classes + bank transfer simulation panel visibility
  document.querySelectorAll('[data-payment-box]').forEach((box) => {
    const method = box.getAttribute('data-payment-box');
    const selected = method === checkoutState.paymentMethod;
    box.classList.toggle('is-selected', selected);
    const radio = box.querySelector('input[type="radio"]');
    if (radio) radio.checked = selected;
  });
  document.getElementById('chk-bank-panel')?.classList.toggle(
    'is-hidden',
    checkoutState.paymentMethod !== PAYMENT_METHODS.BANK_TRANSFER
  );

  // Balance warning
  const warnSlot = document.getElementById('chk-balance-warning');
  const insufficientBalance = Boolean(
    user &&
    checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD &&
    user.balance < totals.totalPaid
  );
  if (warnSlot) {
    warnSlot.innerHTML = insufficientBalance
      ? `<div class="balance-warning">Insufficient E-Bulsa balance. Short by ${formatPHP(totals.totalPaid - user.balance, true)}. Top up or switch payment method.</div>`
      : '';
  }

  // Live Nudge or ₱1,000 Threshold Progress Bar
  const nudgeSlot = document.getElementById('chk-nudge-slot');
  if (nudgeSlot) {
    if (!totals.threshold.qualified) {
      nudgeSlot.innerHTML = `
        <div class="nudge-banner nudge-banner--progress">
          <div class="progress-header">
            <span>Add ${formatPHP(totals.threshold.remaining)} more to earn E-Bulsa points</span>
            <span class="num">${formatPHP(subtotal)} / ${formatPHP(MIN_SUBTOTAL_FOR_POINTS)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${totals.threshold.percent}%;"></div>
          </div>
        </div>
      `;
    } else if (checkoutState.paymentMethod !== PAYMENT_METHODS.EBULSA_CARD) {
      nudgeSlot.innerHTML = `
        <div class="nudge-banner">
          <span>&#9889; Switch to E-Bulsa Card to earn <strong>${formatNumber(totals.potentialEbulsaPoints)} pts</strong> (${formatPHP(totals.potentialEbulsaPoints, true)})</span>
          <button type="button" class="btn btn-secondary btn-sm" id="nudge-switch-ebulsa-btn">Use E-Bulsa</button>
        </div>
      `;
    } else {
      nudgeSlot.innerHTML = '';
    }
  }

  // Points Redemption Slot
  const redeemSlot = document.getElementById('chk-redeem-slot');
  if (redeemSlot) {
    const limits = totals.redemptionLimits;
    if (!user) {
      redeemSlot.innerHTML = `
        <div class="redeem-box">
          <span class="text-slate" style="font-size: 0.83rem;">Sign in with E-Bulsa to redeem available points (minimum ${MIN_POINTS_TO_REDEEM} pts).</span>
        </div>
      `;
    } else if (!limits.meetsMinBalance) {
      redeemSlot.innerHTML = `
        <div class="redeem-box">
          <div class="summary-row">
            <span>Available Balance</span>
            <strong class="num">${formatNumber(user.availablePoints)} pts</strong>
          </div>
          <span class="text-slate" style="font-size: 0.81rem;">
            You need <strong class="num">${formatNumber(limits.pointsNeededToUnlock)} more pts</strong> to reach the ${MIN_POINTS_TO_REDEEM}-point redemption threshold.
          </span>
        </div>
      `;
    } else {
      const activeRange = document.getElementById('chk-redeem-range');
      if (!activeRange) {
        redeemSlot.innerHTML = `
          <div class="redeem-box">
            <div class="summary-row">
              <span>Available: <strong class="num">${formatNumber(user.availablePoints)} pts</strong></span>
              <span>50% Cap: <strong class="num">${formatNumber(limits.maxRedeemable)} pts</strong></span>
            </div>
            <div class="redeem-controls">
              <input type="range" id="chk-redeem-range" class="redeem-range" min="0" max="${limits.maxRedeemable}" step="1" value="${totals.discountFromPoints}" aria-label="Slide points to redeem">
              <input type="number" id="chk-redeem-input" class="redeem-number num" min="0" max="${limits.maxRedeemable}" value="${totals.discountFromPoints}" aria-label="Points to redeem">
              <button type="button" class="btn btn-yellow btn-sm" id="chk-redeem-max-btn">Max</button>
              <button type="button" class="btn btn-ghost btn-sm" id="chk-redeem-clear-btn">Clear</button>
            </div>
            <span class="text-green" id="chk-redeem-caption" style="font-size: 0.79rem; font-weight: 600;">
              ${totals.discountFromPoints > 0 ? `Redeeming ${formatNumber(totals.discountFromPoints)} pts for -${formatPHP(totals.discountFromPoints, true)} off` : 'Slide or enter points to apply an instant ₱ discount'}
            </span>
          </div>
        `;
      } else {
        activeRange.max = String(limits.maxRedeemable);
        activeRange.value = String(totals.discountFromPoints);
        const numInput = document.getElementById('chk-redeem-input');
        if (numInput && document.activeElement !== numInput) {
          numInput.max = String(limits.maxRedeemable);
          numInput.value = String(totals.discountFromPoints);
        }
        const caption = document.getElementById('chk-redeem-caption');
        if (caption) {
          caption.textContent = totals.discountFromPoints > 0
            ? `Redeeming ${formatNumber(totals.discountFromPoints)} pts for -${formatPHP(totals.discountFromPoints, true)} off`
            : 'Slide or enter points to apply an instant ₱ discount';
        }
      }
    }
  }

  // Update live payment method stamp on the thermal receipt header
  const receiptPayTag = document.getElementById('chk-receipt-pay-tag');
  if (receiptPayTag) {
    receiptPayTag.textContent = checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD
      ? 'E-BULSA CARD'
      : checkoutState.paymentMethod === PAYMENT_METHODS.COD
        ? 'CASH ON DELIVERY'
        : 'BANK TRANSFER';
  }

  // Right-side Receipt Totals
  const totalsSlot = document.getElementById('chk-totals-slot');
  if (totalsSlot) {
    const shippingLabel = checkoutState.deliveryMethod === 'PICKUP'
      ? 'Showroom Pickup (2 hrs)'
      : checkoutState.deliveryMethod === 'EXPRESS'
        ? 'Express Priority (Next Day)'
        : `Standard (${selectedRegion.eta})`;

    totalsSlot.innerHTML = `
      <div class="summary-row pos-receipt-line">
        <span>Subtotal</span>
        <strong class="mono">${formatPHP(totals.subtotal, true)}</strong>
      </div>
      <div class="summary-row pos-receipt-line pos-receipt-line--muted">
        <span>12% VAT (Included)</span>
        <strong class="mono">${formatPHP(totals.vatIncluded, true)}</strong>
      </div>
      <div class="summary-row pos-receipt-line">
        <span>${escapeHtml(shippingLabel)}</span>
        <strong class="mono">${totals.shippingFee === 0 ? '<span class="text-green">FREE</span>' : formatPHP(totals.shippingFee, true)}</strong>
      </div>
      ${totals.installationFee > 0 ? `
        <div class="summary-row pos-receipt-line">
          <span>Technician Install</span>
          <strong class="mono">${formatPHP(totals.installationFee, true)}</strong>
        </div>
      ` : ''}
      ${totals.voucherDiscount > 0 ? `
        <div class="summary-row summary-row--discount pos-receipt-line">
          <span>Voucher (${escapeHtml(activeVoucherObj.code)})</span>
          <strong class="mono">-${formatPHP(totals.voucherDiscount, true)}</strong>
        </div>
      ` : ''}
      ${totals.discountFromPoints > 0 ? `
        <div class="summary-row summary-row--discount pos-receipt-line">
          <span>Points (${formatNumber(totals.discountFromPoints)} pts)</span>
          <strong class="mono">-${formatPHP(totals.discountFromPoints, true)}</strong>
        </div>
      ` : ''}
      <div class="pos-receipt-total-band">
        <span class="pos-receipt-total-label">TOTAL DUE</span>
        <span class="pos-receipt-total-amt mono num">${formatPHP(totals.totalPaid, true)}</span>
      </div>
      ${totals.pointsEarned > 0 ? `
        <div class="checkout-points-preview pos-receipt-pts-stamp">
          <span>&#9733; E-BULSA REWARDS</span>
          <span class="mono num">+${formatNumber(totals.pointsEarned)} PTS</span>
        </div>
      ` : `
        <div class="summary-row pos-receipt-line pos-receipt-line--muted">
          <span>E-Bulsa Points</span>
          <strong class="mono">0 pts</strong>
        </div>
      `}
    `;
  }

  const submitBtn = document.getElementById('place-order-submit-btn');
  if (submitBtn && !checkoutState.submitting) {
    if (checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD && !user) {
      submitBtn.disabled = false;
      submitBtn.className = 'btn btn-cyan btn-lg btn-block';
      submitBtn.textContent = 'Sign in with E-Bulsa to Pay →';
    } else if (insufficientBalance) {
      submitBtn.disabled = true;
      submitBtn.className = 'btn btn-primary btn-lg btn-block';
      submitBtn.textContent = 'Insufficient E-Bulsa Balance';
    } else if (checkoutState.paymentMethod === PAYMENT_METHODS.EBULSA_CARD) {
      submitBtn.disabled = false;
      submitBtn.className = 'btn btn-primary btn-lg btn-block';
      submitBtn.textContent = `Buy Now · Pay ${formatPHP(totals.totalPaid, true)} with E-Bulsa`;
    } else if (checkoutState.paymentMethod === PAYMENT_METHODS.COD) {
      submitBtn.disabled = false;
      submitBtn.className = 'btn btn-primary btn-lg btn-block';
      submitBtn.textContent = `Buy Now · Cash on Delivery (${formatPHP(totals.totalPaid, true)})`;
    } else {
      submitBtn.disabled = false;
      submitBtn.className = 'btn btn-primary btn-lg btn-block';
      submitBtn.textContent = `Buy Now · Bank Transfer (${formatPHP(totals.totalPaid, true)})`;
    }
  }
}

export function renderOrderConfirmationScreen(order, txId) {
  const titleEl = document.getElementById('checkout-modal-title');
  const subEl = document.getElementById('checkout-modal-subtitle');
  const body = document.getElementById('checkout-modal-body');
  if (!body || !order) return;

  const statusMeta = getOrderStatusMeta(order.status);
  if (titleEl) titleEl.textContent = 'Order Confirmed';
  if (subEl) subEl.textContent = `Reference ${order.id} · Stock deducted & receipt saved`;

  body.innerHTML = `
    <div class="order-confirmation-card">
      <div class="receipt-brand-header">
        <div class="receipt-brand-left">
          ${getEPliancesMarkSvg(38)}
          <div>
            <strong class="receipt-brand-title">E-Pliances Philippines Corp.</strong>
            <span class="receipt-brand-sub">Official Appliance Order Receipt &middot; VAT-Registered Showroom</span>
          </div>
        </div>
        <span class="mono receipt-brand-id">${escapeHtml(order.id)}</span>
      </div>

      <div class="confirm-hero">
        <span class="confirm-check-circle" aria-hidden="true">&#10003;</span>
        <h3 style="font-size:1.3rem;">Thank you for your order!</h3>
        <p class="text-slate" style="font-size:0.88rem;">
          Your appliance order <strong class="mono text-navy">${escapeHtml(order.id)}</strong> has been recorded and inventory has been reserved atomically.
        </p>
        <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:4px;">
          <span class="status-badge ${statusMeta.badgeClass}">${escapeHtml(statusMeta.label)}</span>
          ${txId ? `<span class="spec-tag mono">E-Bulsa Ref: ${escapeHtml(txId)}</span>` : ''}
          ${order.trackingCode ? `<span class="spec-tag mono">Tracking: ${escapeHtml(order.trackingCode)}</span>` : ''}
        </div>
      </div>

      <div class="confirm-receipt-box">
        <h4 style="font-size:0.92rem;">Fulfillment &amp; Recipient</h4>
        <div class="summary-row">
          <span>Delivery Method</span>
          <strong>${escapeHtml(formatDeliveryMethodLabel(order.deliveryMethod))}</strong>
        </div>
        <div class="summary-row">
          <span>Payment Method</span>
          <strong>${escapeHtml(formatPaymentMethodLabel(order.paymentMethod))}</strong>
        </div>
        ${order.paymentMeta?.channel ? `
          <div class="summary-row">
            <span>Transfer Channel</span>
            <strong style="text-align:right; white-space:normal;">${escapeHtml(order.paymentMeta.channel)}${order.paymentMeta.reference ? ` (Ref: ${escapeHtml(order.paymentMeta.reference)})` : ''}</strong>
          </div>
        ` : ''}
        ${order.deliveryInfo ? `
          <div class="summary-row">
            <span>Recipient</span>
            <strong>${escapeHtml(order.deliveryInfo.fullName)} (${escapeHtml(order.deliveryInfo.phone)})</strong>
          </div>
          <div class="summary-row" style="align-items:flex-start;">
            <span>Destination</span>
            <strong style="text-align:right; white-space:normal;">${escapeHtml(order.deliveryInfo.address)}</strong>
          </div>
        ` : ''}
      </div>

      <div class="confirm-receipt-box">
        <h4 style="font-size:0.92rem;">Snapshot Order Items</h4>
        ${(order.items || []).map((item) => `
          <div class="summary-row">
            <span>
              <strong class="num">${item.qty}&times;</strong> ${escapeHtml(item.name)}
              <small style="display:block; color:var(--slate-muted);" class="num">${escapeHtml(item.sku || item.model)}${item.variantLabel ? ` · ${escapeHtml(item.variantLabel)}` : ''} · ${formatPHP(item.price)} each</small>
            </span>
            <strong>${formatPHP(item.lineTotal || item.price * item.qty, true)}</strong>
          </div>
        `).join('')}

        <div style="border-top:1px solid var(--border-subtle); padding-top:10px; display:flex; flex-direction:column; gap:7px;">
          <div class="summary-row"><span>Subtotal</span><strong>${formatPHP(order.subtotal, true)}</strong></div>
          ${order.vatIncluded ? `<div class="summary-row" style="font-size:0.78rem;"><span>12% VAT (Included)</span><strong>${formatPHP(order.vatIncluded, true)}</strong></div>` : ''}
          <div class="summary-row"><span>Delivery / Shipping</span><strong>${order.shippingFee === 0 ? '<span class="text-green">FREE</span>' : formatPHP(order.shippingFee, true)}</strong></div>
          ${order.installationFee > 0 ? `<div class="summary-row"><span>Installation</span><strong>${formatPHP(order.installationFee, true)}</strong></div>` : ''}
          ${order.voucherDiscount > 0 ? `<div class="summary-row summary-row--discount"><span>Voucher (${escapeHtml(order.voucherCode)})</span><strong>-${formatPHP(order.voucherDiscount, true)}</strong></div>` : ''}
          ${order.discountFromPoints > 0 ? `<div class="summary-row summary-row--discount"><span>E-Bulsa Points Redeemed</span><strong>-${formatPHP(order.discountFromPoints, true)}</strong></div>` : ''}
          <div class="summary-row summary-row--total"><span>Grand Total Paid</span><span>${formatPHP(order.totalPaid, true)}</span></div>
        </div>

        ${order.pointsEarned > 0 ? `
          <div class="checkout-points-preview">
            <span>★ Pending E-Bulsa Points (Releases on Confirm Delivery)</span>
            <span class="num">+${formatNumber(order.pointsEarned)} pts</span>
          </div>
        ` : ''}
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:10px;" class="no-print">
        <button type="button" class="btn btn-primary btn-lg" style="flex:1;" id="confirm-view-orders-btn">
          Track Order &amp; Confirm Delivery
        </button>
        <button type="button" class="btn btn-navy btn-lg" data-print-receipt>
          Print Receipt
        </button>
        <button type="button" class="btn btn-secondary btn-lg" data-close-overlay="checkout-modal-backdrop">
          Continue Shopping
        </button>
      </div>
    </div>
  `;
}

export function renderOrdersLoyaltyModal(
  storeState,
  activeTab = 'loyalty',
  expandedOrderId = null,
  mergedClaimedVouchers = [],
  options = {}
) {
  const { editingShipping = false, orderStatusFilter = 'ALL' } = options;
  const body = document.getElementById('orders-modal-body');
  const ordersTabBadge = document.getElementById('orders-tab-badge');
  const vouchersTabBadge = document.getElementById('vouchers-tab-badge');
  if (!body) return;

  document.querySelectorAll('[data-orders-tab]').forEach((btn) => {
    const isCurrent = btn.getAttribute('data-orders-tab') === activeTab;
    btn.classList.toggle('is-active', isCurrent);
    btn.setAttribute('aria-selected', String(isCurrent));
  });

  const u = storeState.user;
  const usedVouchers = u ? (u.usedVouchers || []) : [];
  const activeVouchersCount = mergedClaimedVouchers.filter((c) => !usedVouchers.includes(c)).length;

  if (ordersTabBadge) {
    ordersTabBadge.textContent = String(storeState.orders.length);
  }
  if (vouchersTabBadge) {
    vouchersTabBadge.textContent = String(activeVouchersCount);
  }

  if (!u && activeTab !== 'orders') {
    body.innerHTML = `
      <div class="empty-state">
        <h3>Link Your E-Bulsa Wallet</h3>
        <p>Sign in on the E-Bulsa website to sync your live balance, card, points, and member vouchers.</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-cyan" id="orders-signin-prompt-btn">Sign in with E-Bulsa &rarr;</button>
          <button type="button" class="btn btn-navy" id="orders-signup-prompt-btn">Create E-Bulsa Account &rarr;</button>
        </div>
      </div>
    `;
    return;
  }

  if (activeTab === 'vouchers') {
    const userTier = u.loyaltyTier || 'Starter';
    const walletVouchers = STORE_VOUCHERS.filter((v) => {
      if (v.isWelcomeGift) return mergedClaimedVouchers.includes(v.code) || usedVouchers.includes(v.code);
      return true;
    });

    body.innerHTML = `
      <div style="margin-bottom:14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <div>
          <h3 style="font-size:1rem;">${escapeHtml(u.firstName)}'s Membership Voucher Wallet</h3>
          <p class="text-slate" style="font-size:0.8rem;">Current Membership: <strong>${escapeHtml(userTier)} Tier</strong> &middot; Stackable with E-Bulsa Points at checkout</p>
        </div>
        <span class="tier-chip tier-chip--lg">${escapeHtml(userTier)} Member</span>
      </div>

      <div class="voucher-wallet-grid">
        ${walletVouchers.map((v) => {
          const isUsed = v.oneTimeUse && usedVouchers.includes(v.code);
          const isClaimed = mergedClaimedVouchers.includes(v.code);
          const isLocked = Boolean(v.minTier && !meetsTierRequirement(userTier, v.minTier));

          let cls = 'voucher-ticket';
          if (v.isWelcomeGift) cls += ' voucher-ticket--welcome';
          if (isUsed) cls += ' is-used';
          else if (isLocked) cls += ' is-locked';
          else if (isClaimed) cls += ' is-claimed';

          return `
            <div class="${cls}" style="flex:auto;">
              <div class="voucher-ticket-meta">
                <div class="voucher-ticket-top">
                  <span class="voucher-ticket-amount num">${escapeHtml(v.title)}</span>
                  <span class="voucher-ticket-tag">${escapeHtml(v.tag)}</span>
                </div>
                <span class="voucher-ticket-sub">${escapeHtml(v.subtitle)}</span>
                <span class="voucher-code-pill">Code: ${escapeHtml(v.code)}</span>
              </div>
              ${isUsed
                ? `<span class="spec-tag">Redeemed</span>`
                : isLocked
                  ? `<span class="spec-tag">&#128274; ${escapeHtml(v.minTier)} Only</span>`
                  : isClaimed
                    ? `<span class="badge-eco">&#10003; Ready</span>`
                    : `<button type="button" class="btn btn-navy btn-sm" data-claim-voucher="${escapeHtml(v.code)}">Claim</button>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  if (activeTab === 'loyalty') {
    const fullName = [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' ');
    const progress = getTierProgress(u.annualSpend);
    const tierMeta = getTierMeta(u.loyaltyTier);

    body.innerHTML = `
      <div class="loyalty-dashboard-grid">
        <div class="ebulsa-virtual-card">
          <div class="vcard-top">
            <div style="display:flex; align-items:center; gap:8px;">
              ${getEBulsaMarkSvg(26)}
              <strong style="font-size: 0.94rem;">E-Bulsa Card</strong>
            </div>
            ${u.kycVerified
              ? `<span class="badge-eco">&#10003; KYC Verified</span>`
              : `<span class="tier-chip">Basic Account</span>`}
          </div>

          <div style="margin-top: 12px;">
            <div class="vcard-balance-label">Live Synced Balance</div>
            <div class="vcard-balance">${formatPHP(u.balance, true)}</div>
          </div>

          <div class="vcard-number">${escapeHtml(maskCardNumber(u.ebulsaCardNumber))}</div>

          <div class="vcard-bottom">
            <div>
              <div style="font-size:0.66rem; color:#94A3B8; text-transform:uppercase;">Cardholder</div>
              <div class="vcard-holder">${escapeHtml(fullName)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.68rem; color:#94A3B8;">${escapeHtml(u.phone || 'Verified Member')}</div>
              <span class="tier-chip">${escapeHtml(u.loyaltyTier)} Tier</span>
            </div>
          </div>
        </div>

        <div class="loyalty-stats-card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div>
              <div class="hero-loyalty-kicker">Current Earn Rate</div>
              <strong style="font-size:1.02rem;" class="num">${escapeHtml(tierMeta.name)} &middot; ${escapeHtml(tierMeta.rateLabel)}</strong>
            </div>
            <span class="tier-chip tier-chip--lg">${escapeHtml(u.loyaltyTier)}</span>
          </div>

          <div class="points-kpi-grid">
            <div class="points-kpi">
              <small>Available Points</small>
              <strong>${formatNumber(u.availablePoints)} pts</strong>
              <span class="num">Worth ${formatPHP(u.availablePoints, true)}</span>
            </div>
            <div class="points-kpi">
              <small>Pending Points</small>
              <strong>${formatNumber(u.pendingPoints)} pts</strong>
              <span>Releases on delivery</span>
            </div>
          </div>

          <div class="progress-block">
            <div class="progress-header">
              <span class="num">Annual E-Bulsa Spend: ${formatPHP(u.annualSpend)}</span>
              <span class="num">${progress.percent}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${progress.percent}%;"></div>
            </div>
            <small class="text-slate">
              ${progress.nextTier
                ? `Spend <span class="num">${formatPHP(progress.remainingToNext)}</span> more via E-Bulsa Card to reach <strong>${progress.nextTier}</strong>.`
                : 'You have reached the highest Volt Tier rate (1 pt per ₱100)!'}
            </small>
          </div>
        </div>
      </div>

      <div class="saved-shipping-card">
        <div class="saved-shipping-head">
          <div>
            <strong style="color:var(--navy); font-size:0.9rem;">Saved Shipping Profile</strong>
            <p class="text-slate" style="font-size:0.76rem;">Auto-fills your recipient details and address at checkout</p>
          </div>
          ${!editingShipping ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="open-edit-shipping-btn">
                ${u.savedShipping ? 'Edit Address' : '+ Add Address'}
              </button>
              ${u.savedShipping ? `
                <button type="button" class="btn btn-ghost btn-sm text-danger" id="delete-saved-shipping-btn">Remove</button>
              ` : ''}
            </div>
          ` : ''}
        </div>

        ${editingShipping ? `
          <form id="saved-shipping-form" class="form-grid" style="margin-top:12px;" novalidate>
            <div class="form-row-2">
              <div class="field" data-field="prof-ship-name">
                <label for="prof-ship-name">Recipient Full Name *</label>
                <input type="text" id="prof-ship-name" value="${escapeHtml(u.savedShipping?.fullName || fullName)}" placeholder="Juan Dela Cruz" required aria-describedby="err-prof-ship-name">
                <span class="field-error" id="err-prof-ship-name" role="alert"></span>
              </div>
              <div class="field" data-field="prof-ship-phone">
                <label for="prof-ship-phone">PH Mobile Number *</label>
                <input type="tel" id="prof-ship-phone" value="${escapeHtml(u.savedShipping?.phone || u.phone || '')}" placeholder="09171234567" required aria-describedby="err-prof-ship-phone">
                <span class="field-error" id="err-prof-ship-phone" role="alert"></span>
              </div>
            </div>
            <div class="field">
              <label for="prof-ship-region">Default Shipping Region</label>
              <select id="prof-ship-region">
                ${SHIPPING_REGIONS.map((r) => `
                  <option value="${escapeHtml(r.id)}" ${(u.savedShipping?.regionId || 'ncr') === r.id ? 'selected' : ''}>
                    ${escapeHtml(r.label)} (${escapeHtml(r.eta)})
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="field" data-field="prof-ship-address">
              <label for="prof-ship-address">Complete Street / Barangay / City Address *</label>
              <input type="text" id="prof-ship-address" value="${escapeHtml(u.savedShipping?.address || '')}" placeholder="Unit / House No., Street, Barangay, City" required aria-describedby="err-prof-ship-address">
              <span class="field-error" id="err-prof-ship-address" role="alert"></span>
            </div>
            <div class="field">
              <label for="prof-ship-note">Default Delivery Instructions (Optional)</label>
              <input type="text" id="prof-ship-note" value="${escapeHtml(u.savedShipping?.note || '')}" placeholder="e.g., Call 30 mins before arrival">
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="cancel-edit-shipping-btn">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm" id="save-shipping-submit-btn">Save Shipping Details</button>
            </div>
          </form>
        ` : (u.savedShipping ? `
          <div class="order-detail-meta" style="margin-top:10px;">
            <span><strong>${escapeHtml(u.savedShipping.fullName)}</strong> &middot; <span class="mono">${escapeHtml(u.savedShipping.phone)}</span></span>
            <span>${escapeHtml(u.savedShipping.address)}</span>
            ${u.savedShipping.note ? `<span>Note: ${escapeHtml(u.savedShipping.note)}</span>` : ''}
          </div>
        ` : `
          <p class="text-slate" style="font-size:0.8rem; margin-top:8px;">No default delivery address saved yet. Add one now for faster one-tap checkout.</p>
        `)}
      </div>

      <div class="loyalty-modal-footer-bar" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; border-top:1px solid var(--border-subtle);">
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-cyan btn-sm" id="open-ebulsa-site-btn">Open E-Bulsa Wallet &rarr;</button>
          ${storeState.isDemoMode ? `
            <button type="button" class="btn btn-yellow btn-sm" id="demo-topup-btn">+&#8369;25,000 Top-Up</button>
          ` : ''}
          <button type="button" class="btn btn-secondary btn-sm" data-switch-orders-tab="orders">My Orders (${storeState.orders.length})</button>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="logout-ebulsa-btn">Sign Out</button>
      </div>
    `;
    return;
  }

  if (activeTab === 'orders') {
    if (storeState.orders.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <h3>No orders placed yet</h3>
          <p>Your E-Pliances order history will appear here once you complete a checkout.</p>
        </div>
      `;
      return;
    }

    const timelineLabels = ['Pending', 'Paid / Processing', 'Shipped', 'Delivered'];
    const filterChoices = [
      { id: 'ALL', label: 'All Orders' },
      { id: ORDER_STATUSES.PENDING, label: 'Pending' },
      { id: ORDER_STATUSES.PROCESSING, label: 'Paid / Processing' },
      { id: ORDER_STATUSES.SHIPPED, label: 'Shipped' },
      { id: ORDER_STATUSES.DELIVERED, label: 'Delivered' },
      { id: ORDER_STATUSES.CANCELLED, label: 'Cancelled' }
    ];
    const filteredOrders = orderStatusFilter === 'ALL'
      ? storeState.orders
      : storeState.orders.filter((o) => String(o.status || '').toUpperCase() === orderStatusFilter);

    body.innerHTML = `
      <div class="order-status-filters" role="tablist" aria-label="Filter orders by status">
        ${filterChoices.map((fc) => {
          const cnt = fc.id === 'ALL'
            ? storeState.orders.length
            : storeState.orders.filter((o) => String(o.status || '').toUpperCase() === fc.id).length;
          const active = orderStatusFilter === fc.id;
          return `
            <button type="button" class="order-filter-pill ${active ? 'is-active' : ''}" data-order-status-filter="${escapeHtml(fc.id)}" role="tab" aria-selected="${active}">
              <span>${escapeHtml(fc.label)}</span>
              <span class="num">${cnt}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${filteredOrders.length === 0 ? `
        <div class="empty-state">
          <h3>No orders in this status</h3>
          <p>You currently have no orders marked as "${escapeHtml(filterChoices.find((f) => f.id === orderStatusFilter)?.label || orderStatusFilter)}".</p>
          <button type="button" class="btn btn-secondary btn-sm" data-order-status-filter="ALL">Show All Orders</button>
        </div>
      ` : `
      <div class="orders-list">
        ${filteredOrders.map((order) => {
          const st = getOrderStatusMeta(order.status);
          const isDelivered = st.code === ORDER_STATUSES.DELIVERED;
          const isCancelled = st.code === ORDER_STATUSES.CANCELLED;
          const canShip = st.code === ORDER_STATUSES.PENDING || st.code === ORDER_STATUSES.PROCESSING;
          const canAct = !isDelivered && !isCancelled;
          const isExpanded = expandedOrderId === order.id;

          return `
            <article class="order-card">
              <div class="order-card-head">
                <div>
                  <div class="order-id">${escapeHtml(order.id)}</div>
                  <div class="order-date">
                    ${escapeHtml(formatTimestamp(order.createdAt))} &middot; ${escapeHtml(formatPaymentMethodLabel(order.paymentMethod))} &middot; ${escapeHtml(formatDeliveryMethodLabel(order.deliveryMethod))}
                  </div>
                </div>
                <span class="status-badge ${st.badgeClass}">${escapeHtml(st.label)}</span>
              </div>

              ${!isCancelled ? `
                <div class="order-timeline" aria-label="Order progress">
                  ${timelineLabels.map((lbl, idx) => {
                    const cls = idx < st.step ? 'is-done' : (idx === st.step ? 'is-current' : '');
                    return `<div class="timeline-step ${cls}">${idx < st.step ? '&#10003; ' : ''}${lbl}</div>`;
                  }).join('')}
                </div>
              ` : `
                <div class="balance-warning" style="margin-top:0;">
                  Order Cancelled — Purchased stock has been restocked${order.paymentMethod === PAYMENT_METHODS.EBULSA_CARD ? ' and E-Bulsa Card payment refunded' : ''}.
                </div>
              `}

              <div class="order-items-mini">
                ${(order.items || []).map((item) => `
                  <div style="display:flex; justify-content:space-between; gap:10px;">
                    <span>
                      <strong class="num">${item.qty}&times;</strong> ${escapeHtml(item.name)}
                      <span class="mono" style="font-size:0.74rem;">(${escapeHtml(item.sku || item.model || '')}${item.variantLabel ? ` · ${escapeHtml(item.variantLabel)}` : ''})</span>
                    </span>
                    <strong class="num">${formatPHP(item.lineTotal || item.price * item.qty, true)}</strong>
                  </div>
                `).join('')}
              </div>

              ${isExpanded ? `
                <div class="order-detail-panel">
                  <div class="receipt-brand-header receipt-brand-header--compact">
                    <div class="receipt-brand-left">
                      ${getEPliancesMarkSvg(28)}
                      <div>
                        <strong class="receipt-brand-title" style="font-size:0.84rem;">E-Pliances Snapshot Invoice</strong>
                        <span class="receipt-brand-sub">Frozen purchase prices &amp; SKU snapshot</span>
                      </div>
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm no-print" data-print-receipt>Print Receipt</button>
                  </div>

                  <div class="order-detail-meta">
                    ${order.trackingCode ? `<span><strong>Tracking Ref:</strong> <span class="mono">${escapeHtml(order.trackingCode)}</span></span>` : ''}
                    ${order.paymentMeta?.channel ? `<span><strong>Bank Channel:</strong> ${escapeHtml(order.paymentMeta.channel)}${order.paymentMeta.reference ? ` · Ref: <span class="mono">${escapeHtml(order.paymentMeta.reference)}</span>` : ''}</span>` : ''}
                    ${order.deliveryInfo ? `
                      <span><strong>Recipient:</strong> ${escapeHtml(order.deliveryInfo.fullName)} (${escapeHtml(order.deliveryInfo.phone)})</span>
                      <span><strong>Address / Pickup:</strong> ${escapeHtml(order.deliveryInfo.address)}</span>
                      ${order.deliveryInfo.note ? `<span><strong>Note:</strong> ${escapeHtml(order.deliveryInfo.note)}</span>` : ''}
                    ` : ''}
                  </div>

                  <div class="order-snapshot-table-wrap">
                    <table class="order-snapshot-table">
                      <thead>
                        <tr>
                          <th>Appliance Snapshot</th>
                          <th class="num">Unit Price</th>
                          <th class="num">Qty</th>
                          <th class="num">Line Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${(order.items || []).map((item) => `
                          <tr>
                            <td>
                              <strong>${escapeHtml(item.name)}</strong>
                              <div class="mono text-slate" style="font-size:0.7rem;">${escapeHtml(item.sku || item.model || '')}${item.variantLabel ? ` · ${escapeHtml(item.variantLabel)}` : ''}</div>
                            </td>
                            <td class="num">${formatPHP(item.price, true)}</td>
                            <td class="num">${item.qty}</td>
                            <td class="num"><strong>${formatPHP(item.lineTotal || item.price * item.qty, true)}</strong></td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>

                  <div class="order-detail-totals num">
                    <div class="summary-row"><span>Subtotal</span><strong>${formatPHP(order.subtotal, true)}</strong></div>
                    ${order.vatIncluded ? `<div class="summary-row" style="font-size:0.76rem;"><span>12% BIR VAT (Included)</span><strong>${formatPHP(order.vatIncluded, true)}</strong></div>` : ''}
                    <div class="summary-row"><span>Delivery (${escapeHtml(formatDeliveryMethodLabel(order.deliveryMethod))})</span><strong>${order.shippingFee === 0 ? '<span class="text-green">FREE</span>' : formatPHP(order.shippingFee, true)}</strong></div>
                    ${order.installationFee > 0 ? `<div class="summary-row"><span>Authorized Installation</span><strong>${formatPHP(order.installationFee, true)}</strong></div>` : ''}
                    ${order.voucherDiscount > 0 ? `<div class="summary-row summary-row--discount"><span>Voucher (${escapeHtml(order.voucherCode)})</span><strong>-${formatPHP(order.voucherDiscount, true)}</strong></div>` : ''}
                    ${order.discountFromPoints > 0 ? `<div class="summary-row summary-row--discount"><span>E-Bulsa Points Redeemed</span><strong>-${formatPHP(order.discountFromPoints, true)}</strong></div>` : ''}
                    <div class="summary-row summary-row--total"><span>Grand Total</span><span>${formatPHP(order.totalPaid, true)}</span></div>
                  </div>
                </div>
              ` : ''}

              <div class="order-card-foot">
                <div class="order-totals num">
                  <span>Total: <strong>${formatPHP(order.totalPaid, true)}</strong></span>
                  ${order.voucherDiscount > 0 ? `<span class="text-green">Voucher: -${formatPHP(order.voucherDiscount)}</span>` : ''}
                  ${order.discountFromPoints > 0 ? `<span class="text-green">Points: -${formatPHP(order.discountFromPoints)}</span>` : ''}
                  ${order.pointsEarned > 0 && !isCancelled ? `
                    <span class="points-pill">
                      ${isDelivered ? `✓ +${formatNumber(order.pointsEarned)} pts Credited` : `⏳ +${formatNumber(order.pointsEarned)} pts Pending`}
                    </span>
                  ` : ''}
                </div>

                <div class="order-action-btns">
                  <button type="button" class="btn btn-ghost btn-sm" data-toggle-order-detail="${escapeHtml(order.id)}">
                    ${isExpanded ? 'Hide Details' : 'Order Details'}
                  </button>
                  ${canShip ? `
                    <button type="button" class="btn btn-secondary btn-sm" data-advance-shipped="${escapeHtml(order.id)}">
                      Mark Shipped
                    </button>
                  ` : ''}
                  ${canAct ? `
                    <button type="button" class="btn btn-eco btn-sm" data-confirm-delivery="${escapeHtml(order.id)}">
                      Confirm Delivery
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm text-danger" data-cancel-order="${escapeHtml(order.id)}">
                      Cancel
                    </button>
                  ` : ''}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
      `}
    `;
    return;
  }

  // E-Bulsa Ledger Tab
  if (storeState.transactions.length === 0) {
    body.innerHTML = `
      <div class="empty-state">
        <h3>No E-Bulsa Card transactions yet</h3>
        <p>When you pay with E-Bulsa Card (or receive a cancellation refund), an atomic entry appears here and in your E-Bulsa app simultaneously.</p>
      </div>
    `;
    return;
  }

  body.innerHTML = `
    <p class="text-slate" style="font-size:0.82rem; margin-bottom:12px;">
      Live mirror of your shared <code class="mono">transactions/{txId}</code> ledger written atomically during checkout and refunds.
    </p>
    <div class="ledger-list">
      ${storeState.transactions.map((tx) => {
        const isRefund = tx.type === 'REFUND';
        return `
          <div class="ledger-row">
            <div class="ledger-left">
              <strong>${escapeHtml(tx.merchantName || 'E-Pliances')} &middot; ${escapeHtml(tx.type || 'PURCHASE')}</strong>
              <small class="mono">${escapeHtml(tx.id)} &middot; ${escapeHtml(formatTimestamp(tx.createdAt))}</small>
            </div>
            <div class="ledger-right">
              <span class="ledger-amount ${isRefund ? 'ledger-amount--refund' : ''}">
                ${isRefund ? '+' : '-'}${formatPHP(tx.amount, true)}
              </span>
              <div style="display:flex; align-items:center; gap:6px;">
                ${tx.pointsEarned > 0 ? `<span class="tier-chip num">+${formatNumber(tx.pointsEarned)} pts</span>` : ''}
                <span class="badge-eco">${escapeHtml(tx.status || 'COMPLETED')}</span>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderQuickViewModal(product, activeTier, qvState, inventoryMap, alreadyInCartQty = 0) {
  const titleEl = document.getElementById('quickview-modal-title');
  const subEl = document.getElementById('quickview-modal-sub');
  const bodyEl = document.getElementById('quickview-modal-body');
  if (!bodyEl || !product) return;

  const liveStock = inventoryMap[product.id] ?? product.stockCount;
  const stock = getStockStatus(liveStock);
  const remainingAddable = Math.max(0, liveStock - alreadyInCartQty);

  const variants = product.variants && product.variants.length
    ? product.variants
    : [{ id: 'v-default', label: 'Standard PH Unit', priceDelta: 0 }];
  const selectedVariant = variants.find((v) => v.id === qvState.variantId) || variants[0];
  const unitPrice = product.price + (selectedVariant.priceDelta || 0);
  const maxSelectable = Math.max(1, remainingAddable || liveStock);
  const qty = stock.available ? Math.min(Math.max(1, qvState.qty || 1), maxSelectable) : 0;
  const linePrice = unitPrice * Math.max(1, qty);
  const ptsBadge = getProductPointsBadge(linePrice, activeTier);
  const region = SHIPPING_REGIONS.find((r) => r.id === qvState.regionId) || SHIPPING_REGIONS[0];
  const estShipping = calculateShippingFee(linePrice, region.baseFee);

  if (titleEl) titleEl.textContent = product.name;
  if (subEl) subEl.textContent = `${product.brand} · SKU ${product.sku} · ${product.category}`;

  bodyEl.innerHTML = `
    <div class="quickview-grid">
      <div>
        <div class="quickview-stage ${qvState.zoomed ? 'is-zoomed' : ''}" id="qv-zoom-stage" title="Click to toggle photo zoom">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="quickview-photo">
          <span class="zoom-hint-badge">${qvState.zoomed ? 'Click to reset' : 'Tap to zoom'}</span>
        </div>

        <div class="assurance-strip">
          <div class="assurance-chip">&#10003; 100% Authentic</div>
          <div class="assurance-chip">&#8634; 7-Day Returns</div>
          <div class="assurance-chip">&#128737; PH Warranty</div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:11px;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
          <span class="mall-pill">E-Pliances Mall</span>
          <span class="${stock.badgeClass}">${escapeHtml(stock.label)}${stock.code === 'IN_STOCK' ? ` (${liveStock} units)` : ''}</span>
          ${product.discountPercent > 0 ? `<span class="badge-discount num">-${product.discountPercent}% OFF</span>` : ''}
          ${product.isInverter ? `<span class="badge-inverter">&#9889; Inverter</span>` : ''}
        </div>

        <div class="rating-sold-row" style="justify-content:flex-start; gap:12px;">
          <span class="rating-group num">
            <span class="star-icon">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
            <span>${product.rating.toFixed(1)}</span>
          </span>
          <span class="num">${formatNumber(product.reviewCount)} Ratings</span>
          <span>&middot;</span>
          <strong class="num">${escapeHtml(formatCompactSold(product.soldCount))}</strong>
        </div>

        <div class="price-group">
          <span class="price-current" style="font-size:1.7rem;">${formatPHP(unitPrice)}</span>
          ${product.originalPrice ? `<span class="price-original" style="font-size:0.98rem;">${formatPHP(product.originalPrice + (selectedVariant.priceDelta || 0))}</span>` : ''}
        </div>

        <div class="points-pill ${ptsBadge.qualifies ? '' : 'points-pill--sub'}">
          <span>${ptsBadge.qualifies ? '★' : '⚡'}</span>
          <span class="num">${escapeHtml(ptsBadge.label)} with E-Bulsa Card</span>
        </div>

        <p class="text-slate" style="font-size:0.87rem;">${escapeHtml(product.description)}</p>

        <!-- Variant Selector -->
        <div>
          <div style="font-size:0.78rem; font-weight:700; color:var(--navy); margin-bottom:6px;">Option / Variation:</div>
          <div class="variant-row">
            ${variants.map((v) => `
              <button
                type="button"
                class="variant-btn ${v.id === selectedVariant.id ? 'is-active' : ''}"
                data-qv-variant="${escapeHtml(v.id)}"
              >
                ${escapeHtml(v.label)}${v.priceDelta !== 0 ? ` (${v.priceDelta > 0 ? '+' : ''}${formatPHP(v.priceDelta)})` : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Regional PH Shipping Estimator -->
        <div class="shipping-estimator-box">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
            <label for="qv-region-select" style="font-weight:700; color:var(--navy);">Shipping Estimate:</label>
            <select id="qv-region-select" class="sort-select" style="width:auto; min-height:34px; font-size:0.78rem;">
              ${SHIPPING_REGIONS.map((r) => `<option value="${escapeHtml(r.id)}" ${r.id === region.id ? 'selected' : ''}>${escapeHtml(r.label)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; color:var(--slate);">
            <span>Standard ETA: <strong class="text-navy">${escapeHtml(region.eta)}</strong></span>
            <span>Fee: <strong class="${estShipping === 0 ? 'text-green' : 'text-navy'} num">${estShipping === 0 ? 'FREE SHIPPING' : formatPHP(estShipping)}</strong> &middot; Pickup FREE</span>
          </div>
        </div>

        <!-- Quantity + Dual CTAs (Disabled cleanly if Out of Stock or Cart Limit Reached) -->
        ${stock.available ? (remainingAddable > 0 ? `
          ${alreadyInCartQty > 0 ? `<div class="cart-stock-limit-note num">You have ${alreadyInCartQty} in cart &middot; up to ${remainingAddable} more available</div>` : ''}
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-top:4px;">
            <div class="qty-stepper" style="height:44px;">
              <button type="button" class="qty-btn" style="width:36px; height:42px;" id="qv-qty-dec" aria-label="Decrease quantity">&minus;</button>
              <label for="qv-qty-input" class="sr-only">Quantity to add</label>
              <input type="number" id="qv-qty-input" class="qty-input num" style="height:42px; width:48px;" value="${qty}" min="1" max="${remainingAddable}">
              <button type="button" class="qty-btn" style="width:36px; height:42px;" id="qv-qty-inc" aria-label="Increase quantity" ${qty >= remainingAddable ? 'disabled' : ''}>+</button>
            </div>
            <button type="button" class="btn btn-primary btn-lg" style="flex:1;" id="qv-add-cart-btn">
              Add to Cart &mdash; ${formatPHP(linePrice)}
            </button>
            <button type="button" class="btn btn-navy btn-lg" id="qv-buy-now-btn">
              Buy Now
            </button>
          </div>
        ` : `
          <div class="balance-warning" style="margin-top:4px;">
            Maximum available stock (${liveStock} unit${liveStock === 1 ? '' : 's'}) is already in your shopping cart.
          </div>
        `) : `
          <div class="balance-warning" style="margin-top:4px;">
            Currently Out of Stock. Save this item to your Wishlist to check back when inventory replenishes.
          </div>
        `}
      </div>
    </div>

    <div class="qv-tabs" role="tablist">
      <button type="button" class="qv-tab-btn ${qvState.tab === 'specs' ? 'is-active' : ''}" data-qv-tab="specs">Specifications &amp; What's in the Box</button>
      <button type="button" class="qv-tab-btn ${qvState.tab === 'reviews' ? 'is-active' : ''}" data-qv-tab="reviews">Verified Buyer Reviews (${product.reviews.length})</button>
    </div>

    <div class="qv-tab-panel">
      ${qvState.tab === 'specs' ? `
        <table class="quickview-specs-table">
          <tbody>
            <tr><td>SKU / Model Code</td><td class="mono">${escapeHtml(product.sku)}</td></tr>
            <tr><td>Remaining Stock</td><td class="num">${liveStock} unit(s) (${escapeHtml(stock.label)})</td></tr>
            <tr><td>Voltage / Power</td><td class="mono">${escapeHtml(product.voltageSpec)}</td></tr>
            <tr><td>Dimensions &amp; Weight</td><td>${escapeHtml(product.dimensions)}</td></tr>
            <tr><td>DOE / Efficiency</td><td>${escapeHtml(product.doeRating)}</td></tr>
            ${Object.entries(product.fullSpecs || {}).map(([k, v]) => `
              <tr><td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>
            `).join('')}
            <tr><td>Warranty Coverage</td><td>${escapeHtml(product.warranty)}</td></tr>
            ${product.installationFee > 0 ? `
              <tr><td>Authorized Installation</td><td class="num">Optional +${formatPHP(product.installationFee)} (at checkout)</td></tr>
            ` : ''}
          </tbody>
        </table>

        <div style="margin-top:14px;">
          <strong style="font-size:0.86rem; color:var(--navy);">What's in the Box:</strong>
          <ul class="box-list">
            ${(product.inTheBox || []).map((item) => `<li>&#10003; ${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      ` : `
        <div class="reviews-list">
          ${(product.reviews || []).map((rev) => `
            <article class="review-card">
              <div class="review-head">
                <div>
                  <strong>${escapeHtml(rev.buyer)}</strong>
                  <span class="text-slate"> &middot; ${escapeHtml(rev.location)}</span>
                  <span class="badge-eco" style="margin-left:6px;">&#10003; Verified Buyer</span>
                </div>
                <span class="text-slate num"><span class="star-icon">&#9733;</span> ${rev.rating.toFixed(1)} &middot; ${escapeHtml(rev.date)}</span>
              </div>
              <p class="review-comment">${escapeHtml(rev.comment)}</p>
            </article>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

export function setFieldErrors(fieldErrorMap) {
  Object.entries(fieldErrorMap).forEach(([inputId, message]) => {
    const input = document.getElementById(inputId);
    const wrap = document.querySelector(`[data-field="${inputId}"]`);
    const errEl = document.getElementById(`err-${inputId}`);
    if (wrap) wrap.classList.toggle('has-error', Boolean(message));
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errEl) errEl.textContent = message || '';
  });
}

export function showToast(title, subtitle = '', variant = 'default') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${variant !== 'default' ? `toast--${variant}` : ''}`;
  toast.innerHTML = `
    <div>
      <strong>${escapeHtml(title)}</strong>
      ${subtitle ? `<small>${escapeHtml(subtitle)}</small>` : ''}
    </div>
  `;

  container.appendChild(toast);
  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-6px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    window.setTimeout(() => toast.remove(), 200);
  }, 4000);
}
