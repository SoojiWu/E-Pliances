/**
 * E-Pliances — Smart Appliance Search & Relevance Engine
 * Supports word-boundary precision (prevents "tv"/"ac"/"ref" substring false hits),
 * Philippine appliance synonyms (ref, pridyider, aircon, ac, efan, plantsa, kalan, tv, etc.),
 * multi-token AND matching, relevance ranking, and light typo tolerance.
 */

const SINGULAR_MAP = {
  tvs: 'tv',
  televisions: 'television',
  aircons: 'aircon',
  airconditioners: 'aircon',
  acs: 'ac',
  refs: 'ref',
  fridges: 'fridge',
  refrigerators: 'refrigerator',
  freezers: 'freezer',
  washers: 'washer',
  dryers: 'dryer',
  fans: 'fan',
  efans: 'efan',
  coolers: 'cooler',
  dehumidifiers: 'dehumidifier',
  stoves: 'stove',
  burners: 'burner',
  ranges: 'range',
  hoods: 'hood',
  hobs: 'hob',
  ovens: 'oven',
  microwaves: 'microwave',
  toasters: 'toaster',
  fryers: 'fryer',
  airfryers: 'airfryer',
  kettles: 'kettle',
  cookers: 'cooker',
  blenders: 'blender',
  processors: 'processor',
  grills: 'grill',
  grillers: 'grill',
  dispensers: 'dispenser',
  irons: 'iron',
  steamers: 'steamer',
  vacuums: 'vacuum',
  soundbars: 'soundbar',
  speakers: 'speaker',
  subwoofers: 'subwoofer',
  cords: 'cord',
  extensions: 'extension',
  protectors: 'protector',
  outlets: 'outlet',
  regulators: 'regulator',
  avrs: 'avr',
  upses: 'ups',
  appliances: 'appliance'
};

// Multi-word phrase normalizations applied before tokenizing
const PHRASE_SYNONYMS = [
  [/\bsmart\s+tvs?\b/g, 'tv'],
  [/\bgoogle\s+tvs?\b/g, 'tv'],
  [/\b4k\s+tvs?\b/g, '4k tv'],
  [/\bled\s+tvs?\b/g, 'tv'],
  [/\bair\s+conditioners?\b/g, 'aircon'],
  [/\bair\s+cons?\b/g, 'aircon'],
  [/\bsplit\s+type\b/g, 'split'],
  [/\bwindow\s+type\b/g, 'window'],
  [/\belectric\s+fans?\b/g, 'fan'],
  [/\bair\s+fryers?\b/g, 'airfryer'],
  [/\brice\s+cookers?\b/g, 'ricecooker'],
  [/\bwashing\s+machines?\b/g, 'washer'],
  [/\bflat\s+irons?\b/g, 'iron'],
  [/\bsteam\s+irons?\b/g, 'iron'],
  [/\bgarment\s+steamers?\b/g, 'steamer'],
  [/\bgas\s+stoves?\b/g, 'stove'],
  [/\bcooking\s+ranges?\b/g, 'range'],
  [/\bgas\s+ranges?\b/g, 'range'],
  [/\brange\s+hoods?\b/g, 'hood'],
  [/\boven\s+toasters?\b/g, 'toaster'],
  [/\bbread\s+toasters?\b/g, 'toaster'],
  [/\bmicrowave\s+ovens?\b/g, 'microwave'],
  [/\bcoffee\s+makers?\b/g, 'coffee'],
  [/\bwater\s+dispensers?\b/g, 'dispenser'],
  [/\belectric\s+kettles?\b/g, 'kettle'],
  [/\bvacuum\s+cleaners?\b/g, 'vacuum'],
  [/\bextension\s+cords?\b/g, 'extension'],
  [/\bsurge\s+protectors?\b/g, 'extension'],
  [/\bvoltage\s+regulators?\b/g, 'avr'],
  [/\bchest\s+freezers?\b/g, 'chest freezer'],
  [/\bupright\s+freezers?\b/g, 'upright freezer'],
  [/\bair\s+coolers?\b/g, 'cooler'],
  [/\bhome\s+theater\b/g, 'soundbar']
];

// Concept synonym expansion: maps a shopper token -> canonical title words to look for
// `titleOnly: true` prevents short terms like "tv" or "ac" from falsely matching specs of unrelated products
const TOKEN_CONCEPTS = {
  tv: { words: ['tv'], titleOnly: true },
  television: { words: ['tv'], titleOnly: true },
  telebisyon: { words: ['tv'], titleOnly: true },
  qled: { words: ['qled', 'tv'], titleOnly: true },
  uhd: { words: ['uhd', 'tv'], titleOnly: true },

  ref: { words: ['refrigerator', 'ref', 'freezer'], primary: ['refrigerator', 'ref'], titleOnly: true },
  fridge: { words: ['refrigerator', 'ref', 'freezer'], primary: ['refrigerator', 'ref'], titleOnly: true },
  refrigerator: { words: ['refrigerator', 'ref'], titleOnly: true },
  pridyider: { words: ['refrigerator', 'ref'], titleOnly: true },
  freezer: { words: ['freezer'], titleOnly: true },

  ac: { words: ['aircon'], titleOnly: true },
  aircon: { words: ['aircon'], titleOnly: true },
  airconditioner: { words: ['aircon'], titleOnly: true },

  fan: { words: ['fan'], titleOnly: true },
  efan: { words: ['fan'], titleOnly: true },
  bentilador: { words: ['fan'], titleOnly: true },
  cooler: { words: ['cooler'], titleOnly: true },
  dehumidifier: { words: ['dehumidifier'], titleOnly: true },

  washer: { words: ['washer', 'washing'], titleOnly: true },
  washing: { words: ['washer', 'washing'], titleOnly: true },
  labada: { words: ['washer', 'washing', 'dryer'], titleOnly: true },
  laundry: { words: ['washer', 'washing', 'dryer', 'iron', 'steamer'], categoryMatch: 'laundry' },
  dryer: { words: ['dryer'], titleOnly: true },

  iron: { words: ['iron', 'steamer'], primary: ['iron'], titleOnly: true },
  flatiron: { words: ['iron'], titleOnly: true },
  plantsa: { words: ['iron', 'steamer'], primary: ['iron'], titleOnly: true },
  steamer: { words: ['steamer', 'iron'], primary: ['garment'], titleOnly: true },

  stove: { words: ['stove', 'range', 'induction', 'hob'], primary: ['stove'], excludeIfAlso: ['hood'], titleOnly: true },
  kalan: { words: ['stove', 'range', 'induction', 'hob'], primary: ['stove'], excludeIfAlso: ['hood'], titleOnly: true },
  induction: { words: ['induction', 'hob'], titleOnly: true },
  hob: { words: ['hob', 'induction'], titleOnly: true },
  range: { words: ['range'], excludeIfAlso: ['hood'], titleOnly: true },
  hood: { words: ['hood'], titleOnly: true },
  exhaust: { words: ['hood'], titleOnly: true },

  microwave: { words: ['microwave'], titleOnly: true },
  oven: { words: ['oven', 'microwave', 'toaster', 'range'], primary: ['oven', 'microwave'], titleOnly: true },
  toaster: { words: ['toaster'], titleOnly: true },
  airfryer: { words: ['fryer'], titleOnly: true },
  fryer: { words: ['fryer'], titleOnly: true },
  ricecooker: { words: ['rice'], titleOnly: true },
  saingan: { words: ['rice'], titleOnly: true },
  kettle: { words: ['kettle'], titleOnly: true },
  blender: { words: ['blender'], titleOnly: true },
  coffee: { words: ['coffee'], titleOnly: true },
  coffeemaker: { words: ['coffee'], titleOnly: true },
  dispenser: { words: ['dispenser'], titleOnly: true },
  grill: { words: ['grill', 'plancha'], titleOnly: true },
  plancha: { words: ['plancha', 'grill'], titleOnly: true },

  vacuum: { words: ['vacuum'], titleOnly: true },
  soundbar: { words: ['soundbar'], titleOnly: true },
  speaker: { words: ['soundbar', 'subwoofer'], titleOnly: true },
  audio: { words: ['soundbar', 'subwoofer', 'atmos'], titleOnly: true },
  subwoofer: { words: ['subwoofer', 'soundbar'], titleOnly: true },

  extension: { words: ['extension', 'surge', 'outlet'], titleOnly: true },
  surge: { words: ['surge', 'extension'], titleOnly: true },
  outlet: { words: ['outlet', 'extension'], titleOnly: true },
  avr: { words: ['avr', 'regulator'], titleOnly: true },
  regulator: { words: ['regulator', 'avr'], titleOnly: true },
  ups: { words: ['ups'], titleOnly: true }
};

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[™®©]/g, '')
    .replace(/["'“”‘’]/g, ' ')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitWords(str) {
  const norm = normalizeText(str);
  if (!norm) return [];
  return norm.split(' ').filter(Boolean);
}

function singularizeToken(tok) {
  if (SINGULAR_MAP[tok]) return SINGULAR_MAP[tok];
  if (tok.length > 4 && tok.endsWith('s') && !tok.endsWith('ss')) {
    return tok.slice(0, -1);
  }
  return tok;
}

function tokenizeQuery(rawQuery) {
  let clean = normalizeText(rawQuery);
  if (!clean) return [];
  for (const [pattern, replacement] of PHRASE_SYNONYMS) {
    clean = clean.replace(pattern, replacement);
  }
  return clean
    .split(/\s+/)
    .filter(Boolean)
    .map(singularizeToken);
}

function levenshtein1(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return 2;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits;
}

// Cache pre-tokenized product search index for fast live keystrokes
const indexCache = new WeakMap();

function getProductIndex(product) {
  let cached = indexCache.get(product);
  if (cached) return cached;

  const titleNorm = normalizeText(product.name);
  const titleWords = splitWords(product.name);
  const titleWordSet = new Set(titleWords);
  const brandNorm = normalizeText(product.brand);
  const brandWords = splitWords(product.brand);
  const brandWordSet = new Set(brandWords);
  const skuNorm = normalizeText(product.sku);
  const skuCompact = skuNorm.replace(/\s+/g, '');
  const catNorm = normalizeText(product.category);
  const catWords = splitWords(product.category);
  const specWords = splitWords((product.shortSpecs || []).join(' ') + ' ' + (product.doeRating || ''));
  const specWordSet = new Set(specWords);

  cached = {
    titleNorm,
    titleWords,
    titleWordSet,
    brandNorm,
    brandWords,
    brandWordSet,
    skuNorm,
    skuCompact,
    catNorm,
    catWords,
    specWords,
    specWordSet
  };
  indexCache.set(product, cached);
  return cached;
}

function scoreTokenAgainstProduct(token, idx, allowFuzzy = false) {
  const concept = TOKEN_CONCEPTS[token];

  // 1. Exact SKU match
  if (token.length >= 3 && (idx.skuCompact === token || idx.skuCompact.includes(token))) {
    return idx.skuCompact === token ? 220 : 140;
  }

  // 2. Exact Brand match (e.g., "samsung", "lg", "tcl", "fujidenzo", "3d")
  if (idx.brandNorm === token || idx.brandWordSet.has(token)) {
    return 180;
  }
  if (token.length >= 3 && idx.brandWords.some((w) => w.startsWith(token))) {
    return 135;
  }

  // 3. Concept / Synonym match (word-boundary strict on title)
  if (concept) {
    const excludeBlocked =
      concept.excludeIfAlso &&
      concept.excludeIfAlso.some((ex) => idx.titleWordSet.has(ex)) &&
      !concept.words.some((w) => idx.titleWordSet.has(w) && w !== 'range');

    if (!excludeBlocked) {
      if (concept.primary && concept.primary.some((w) => idx.titleWordSet.has(w))) {
        return 175;
      }
      if (concept.words.some((w) => idx.titleWordSet.has(w))) {
        return 145;
      }
      // Handle compact capacity/model tokens attached in title like "airfryer" or "washing"
      if (concept.words.some((w) => w.length >= 4 && idx.titleWords.some((tw) => tw.startsWith(w)))) {
        return 125;
      }
    }
    if (concept.categoryMatch && idx.catNorm.includes(concept.categoryMatch)) {
      return 70;
    }
    if (concept.titleOnly) {
      return 0;
    }
  }

  // 4. Exact whole-word title match (e.g., "55", "inverter", "cordless", "1.5hp", "4k")
  if (idx.titleWordSet.has(token)) {
    return 160;
  }

  // 5. Title word prefix match (e.g., "inver" -> "inverter", "refrig" -> "refrigerator", "sam" -> "samsung")
  if (token.length >= 2 && idx.titleWords.some((w) => w.startsWith(token))) {
    // Guard 2-char non-numeric prefixes from noisy unrelated matches
    if (token.length >= 3 || /^\d+$/.test(token)) {
      return 115;
    }
  }

  // 6. Numeric size / capacity match inside compound tokens (e.g. "55" -> "55p79l", "1.5" -> "1.5hp", "10" -> "10kg")
  if (/^\d+(\.\d+)?$/.test(token)) {
    if (idx.titleWords.some((w) => w === token || w.startsWith(token + 'hp') || w.startsWith(token + 'kg') || w.startsWith(token + 'l') || w.startsWith(token + 'cm') || w.startsWith(token + 'cuft'))) {
      return 110;
    }
  }

  // 7. Category whole-word / prefix match (only for tokens >= 3 chars)
  if (token.length >= 3) {
    if (idx.catWords.some((w) => w === token || w.startsWith(token))) {
      return 65;
    }
  }

  // 8. Short specs whole-word match (only for tokens >= 3 chars to avoid "ac"/"tv" false positives)
  if (token.length >= 3) {
    if (idx.specWordSet.has(token)) {
      return 48;
    }
    if (token.length >= 4 && idx.specWords.some((w) => w.startsWith(token))) {
      return 34;
    }
  }

  // 9. Optional light typo tolerance (Levenshtein distance <= 1 for tokens >= 4 chars)
  if (allowFuzzy && token.length >= 4) {
    if (idx.brandWords.some((w) => w.length >= 4 && levenshtein1(token, w) <= 1)) {
      return 90;
    }
    if (idx.titleWords.some((w) => w.length >= 4 && levenshtein1(token, w) <= 1)) {
      return 80;
    }
  }

  return 0;
}

/**
 * Scores and filters products for a raw user query.
 * Returns an array of `{ product, score }` sorted from most relevant to least relevant.
 */
export function searchProducts(products, rawQuery) {
  const cleanRaw = normalizeText(rawQuery);
  const tokens = tokenizeQuery(rawQuery);
  if (!cleanRaw || tokens.length === 0) {
    return products.map((product) => ({ product, score: 0 }));
  }

  const runPass = (allowFuzzy) => {
    const hits = [];
    for (const product of products) {
      const idx = getProductIndex(product);
      let totalScore = 0;
      let allMatched = true;

      for (const tok of tokens) {
        const s = scoreTokenAgainstProduct(tok, idx, allowFuzzy);
        if (s <= 0) {
          allMatched = false;
          break;
        }
        totalScore += s;
      }

      if (!allMatched) continue;

      // Exact phrase bonus in title or brand+title
      if (idx.titleNorm.includes(cleanRaw)) {
        totalScore += 95;
      }
      if (idx.titleNorm.startsWith(cleanRaw)) {
        totalScore += 55;
      }
      if (idx.brandNorm === cleanRaw) {
        totalScore += 80;
      }

      hits.push({ product, score: totalScore });
    }

    hits.sort((a, b) =>
      b.score - a.score ||
      (b.product.soldCount || 0) - (a.product.soldCount || 0) ||
      (b.product.rating || 0) - (a.product.rating || 0) ||
      a.product.price - b.product.price
    );
    return hits;
  };

  let results = runPass(false);
  if (results.length === 0) {
    results = runPass(true);
  }
  return results;
}

export function getTopSearchSuggestions(products, rawQuery, limit = 6) {
  if (!String(rawQuery || '').trim()) return { total: 0, items: [] };
  const matches = searchProducts(products, rawQuery);
  return {
    total: matches.length,
    items: matches.slice(0, limit).map((m) => m.product)
  };
}
