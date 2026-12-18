/**
 * E-Pliances — Bespoke Studio Appliance SVG Artwork & E-Bulsa Brand Icons
 * Zero external image dependencies; sharp vector showroom presentation.
 */

export function getEPliancesMarkSvg(size = 28) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="epInlineBg" x1="12" y1="8" x2="116" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="55%" stop-color="#0B2A5B"/>
          <stop offset="100%" stop-color="#005BB5"/>
        </linearGradient>
        <linearGradient id="epInlineBar" x1="47" y1="64" x2="91" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#21B1FF"/>
          <stop offset="100%" stop-color="#FFD800"/>
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#epInlineBg)" stroke="#21B1FF" stroke-width="4"/>
      <path d="M34 31C34 27.7 36.7 25 40 25H92C95.3 25 98 27.7 98 31V35.5C98 38.8 95.3 41.5 92 41.5H52V86.5H92C95.3 86.5 98 89.2 98 92.5V97C98 100.3 95.3 103 92 103H40C36.7 103 34 100.3 34 97V31Z" fill="#FFFFFF"/>
      <circle cx="88.5" cy="33.25" r="2.8" fill="#0B2A5B"/>
      <circle cx="88.5" cy="94.75" r="2.8" fill="#0B2A5B"/>
      <rect x="47" y="55.5" width="44" height="17" rx="8.5" fill="url(#epInlineBar)"/>
      <path d="M56 64H73" stroke="#0F172A" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="82.5" cy="64" r="3.5" fill="#0F172A"/>
      <rect x="27" y="57" width="7" height="14" rx="3.5" fill="#21B1FF"/>
    </svg>
  `;
}

export function getEBulsaMarkSvg(size = 24) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="1" width="34" height="34" rx="9" fill="#0F172A" stroke="#21B1FF" stroke-width="2"/>
      <path d="M12.5 9.5H25L23.1 13.8H15.2L14.3 16.5H21.2L19.6 20.4H13L12.1 23.2H21.4L18.2 26.8H10.5C8.9 26.8 8 25.4 8.5 23.4L10.7 12.1C11 10.6 11.7 9.5 12.5 9.5Z" fill="#FFFFFF"/>
      <rect x="21.5" y="15.2" width="5.5" height="4.4" rx="1.2" fill="#FFD800"/>
      <path d="M8.5 24.5C11.5 28.5 20.5 28.2 28.2 21.8" stroke="#21B1FF" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
  `;
}

export function getApplianceArt(artKey) {
  const map = {
    'twodoor-ref': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two-Door Inverter Refrigerator">
        <defs>
          <linearGradient id="refMetal" x1="48" y1="16" x2="136" y2="164" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#E2E8F0"/>
            <stop offset="45%" stop-color="#CBD5E1"/>
            <stop offset="100%" stop-color="#94A3B8"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="166" rx="48" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="48" y="16" width="84" height="146" rx="9" fill="url(#refMetal)" stroke="#475569" stroke-width="2"/>
        <rect x="52" y="20" width="76" height="48" rx="5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
        <rect x="52" y="72" width="76" height="86" rx="5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
        <line x1="48" y1="70" x2="132" y2="70" stroke="#475569" stroke-width="2"/>
        <!-- Handles -->
        <rect x="118" y="34" width="4" height="24" rx="2" fill="#0F172A"/>
        <rect x="118" y="84" width="4" height="36" rx="2" fill="#0F172A"/>
        <!-- Digital Temp Panel -->
        <rect x="64" y="32" width="24" height="16" rx="3" fill="#0F172A"/>
        <text x="76" y="43" text-anchor="middle" fill="#21B1FF" font-size="8" font-weight="700" font-family="monospace">3°C</text>
        <!-- Energy Saver Badge -->
        <rect x="62" y="88" width="22" height="10" rx="2" fill="#16A34A"/>
        <text x="73" y="95.5" text-anchor="middle" fill="#FFFFFF" font-size="5.5" font-weight="700" font-family="sans-serif">5-STAR</text>
      </svg>
    `,
    'bottom-freezer-ref': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bottom Freezer Inverter Refrigerator">
        <defs>
          <linearGradient id="bfMetal" x1="50" y1="18" x2="132" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#DCE4EE"/>
            <stop offset="55%" stop-color="#B8C7D9"/>
            <stop offset="100%" stop-color="#8FA2B8"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="166" rx="46" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="50" y="18" width="80" height="144" rx="9" fill="url(#bfMetal)" stroke="#475569" stroke-width="2"/>
        <line x1="50" y1="108" x2="130" y2="108" stroke="#475569" stroke-width="2"/>
        <rect x="55" y="113" width="70" height="44" rx="4" fill="#E2E8F0" stroke="#64748B" stroke-width="1"/>
        <rect x="74" y="121" width="32" height="4" rx="2" fill="#0F172A"/>
        <rect x="118" y="42" width="4" height="48" rx="2" fill="#0F172A"/>
        <rect x="62" y="34" width="22" height="14" rx="3" fill="#0F172A"/>
        <circle cx="68" cy="41" r="2.2" fill="#21B1FF"/>
        <rect x="73" y="39.5" width="8" height="3" rx="1" fill="#FFD800"/>
      </svg>
    `,
    'split-aircon': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Split-Type Inverter Aircon">
        <ellipse cx="90" cy="158" rx="60" ry="6" fill="#CBD5E1" opacity="0.55"/>
        <!-- Indoor Wall Unit -->
        <rect x="16" y="40" width="148" height="54" rx="12" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <path d="M18 76H162" stroke="#CBD5E1" stroke-width="1.5"/>
        <rect x="28" y="79" width="124" height="9" rx="3" fill="#0F172A"/>
        <rect x="34" y="82" width="112" height="3" rx="1.5" fill="#334155"/>
        <!-- Cool Temp LED -->
        <rect x="126" y="52" width="24" height="14" rx="3" fill="#0F172A"/>
        <text x="138" y="62" text-anchor="middle" fill="#21B1FF" font-size="8.5" font-weight="700" font-family="monospace">24°</text>
        <rect x="28" y="54" width="36" height="8" rx="4" fill="#EBF7FF" stroke="#21B1FF" stroke-width="1"/>
        <!-- Cool Airflow Ribbons -->
        <path d="M52 102C52 118 42 126 34 136" stroke="#21B1FF" stroke-width="3" stroke-linecap="round"/>
        <path d="M90 102C90 120 90 128 90 140" stroke="#21B1FF" stroke-width="3" stroke-linecap="round"/>
        <path d="M128 102C128 118 138 126 146 136" stroke="#21B1FF" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
    'window-aircon': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Window Type Inverter Aircon">
        <ellipse cx="90" cy="154" rx="58" ry="6" fill="#CBD5E1" opacity="0.6"/>
        <rect x="22" y="44" width="136" height="92" rx="10" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <rect x="30" y="52" width="84" height="76" rx="5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="34" y1="64" x2="110" y2="64" stroke="#94A3B8" stroke-width="2"/>
        <line x1="34" y1="74" x2="110" y2="74" stroke="#94A3B8" stroke-width="2"/>
        <line x1="34" y1="84" x2="110" y2="84" stroke="#94A3B8" stroke-width="2"/>
        <line x1="34" y1="94" x2="110" y2="94" stroke="#94A3B8" stroke-width="2"/>
        <line x1="34" y1="104" x2="110" y2="104" stroke="#94A3B8" stroke-width="2"/>
        <line x1="34" y1="114" x2="110" y2="114" stroke="#94A3B8" stroke-width="2"/>
        <!-- Right Control Panel -->
        <rect x="122" y="52" width="28" height="76" rx="5" fill="#0F172A"/>
        <text x="136" y="72" text-anchor="middle" fill="#21B1FF" font-size="9.5" font-weight="700" font-family="monospace">23°</text>
        <circle cx="136" cy="92" r="5" fill="#21B1FF"/>
        <circle cx="136" cy="110" r="4" fill="#FFD800"/>
      </svg>
    `,
    'frontload-washer': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Front-Load Inverter Washing Machine">
        <ellipse cx="90" cy="164" rx="52" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="34" y="22" width="112" height="136" rx="10" fill="#F8FAFC" stroke="#475569" stroke-width="2"/>
        <rect x="34" y="22" width="112" height="28" rx="9" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>
        <rect x="44" y="30" width="28" height="12" rx="3" fill="#FFFFFF" stroke="#94A3B8"/>
        <circle cx="90" cy="36" r="8" fill="#0F172A" stroke="#21B1FF" stroke-width="2"/>
        <rect x="110" y="30" width="26" height="12" rx="3" fill="#0F172A"/>
        <text x="123" y="38.5" text-anchor="middle" fill="#21B1FF" font-size="7" font-family="monospace">45m</text>
        <!-- Drum Porthole -->
        <circle cx="90" cy="102" r="38" fill="#0F172A" stroke="#94A3B8" stroke-width="4"/>
        <circle cx="90" cy="102" r="27" fill="#1E293B" stroke="#21B1FF" stroke-width="1.5"/>
        <path d="M72 92C78 82 96 80 106 88" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
        <circle cx="90" cy="102" r="10" fill="#334155"/>
      </svg>
    `,
    'topload-washer': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Top-Load Inverter Washing Machine">
        <ellipse cx="90" cy="164" rx="50" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="40" y="28" width="100" height="130" rx="9" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <path d="M40 46H140" stroke="#475569" stroke-width="2"/>
        <!-- Angled Top Glass Lid -->
        <rect x="46" y="20" width="88" height="22" rx="6" fill="#0F172A" stroke="#475569" stroke-width="1.5"/>
        <rect x="54" y="25" width="72" height="12" rx="3" fill="#1E293B" stroke="#21B1FF" stroke-width="1"/>
        <!-- Rear Control Deck -->
        <rect x="48" y="54" width="84" height="16" rx="4" fill="#F1F5F9" stroke="#CBD5E1"/>
        <circle cx="62" cy="62" r="4" fill="#21B1FF"/>
        <circle cx="76" cy="62" r="4" fill="#FFD800"/>
        <rect x="96" y="58" width="28" height="8" rx="2" fill="#0F172A"/>
        <rect x="54" y="84" width="72" height="58" rx="6" fill="#F8FAFC" stroke="#E2E8F0"/>
        <text x="90" y="116" text-anchor="middle" fill="#475569" font-size="9" font-weight="700" font-family="sans-serif">TD INVERTER</text>
      </svg>
    `,
    'smart-tv': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="55-inch 4K UHD Smart TV">
        <defs>
          <linearGradient id="tvScreen" x1="20" y1="36" x2="160" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="50%" stop-color="#005BB5"/>
            <stop offset="100%" stop-color="#21B1FF"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="154" rx="52" ry="5" fill="#CBD5E1" opacity="0.65"/>
        <rect x="14" y="36" width="152" height="94" rx="6" fill="#0F172A" stroke="#334155" stroke-width="2"/>
        <rect x="19" y="41" width="142" height="84" rx="3" fill="url(#tvScreen)"/>
        <!-- Screen Graphic -->
        <text x="90" y="82" text-anchor="middle" fill="#FFFFFF" font-size="18" font-weight="800" font-family="sans-serif">4K UHD</text>
        <rect x="64" y="92" width="52" height="14" rx="7" fill="#FFD800"/>
        <text x="90" y="102" text-anchor="middle" fill="#0F172A" font-size="8" font-weight="800" font-family="sans-serif">HDR10+</text>
        <!-- Stand Legs -->
        <path d="M52 130L40 150M128 130L140 150" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    'cooking-range': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="60cm Gas and Electric Cooking Range">
        <ellipse cx="90" cy="164" rx="54" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="34" y="34" width="112" height="124" rx="7" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
        <!-- Burners top -->
        <rect x="34" y="34" width="112" height="14" rx="4" fill="#0F172A"/>
        <rect x="44" y="28" width="22" height="6" rx="2" fill="#334155"/>
        <rect x="78" y="28" width="24" height="6" rx="2" fill="#334155"/>
        <rect x="114" y="28" width="22" height="6" rx="2" fill="#334155"/>
        <!-- Knobs -->
        <rect x="38" y="52" width="104" height="16" rx="3" fill="#F8FAFC" stroke="#CBD5E1"/>
        <circle cx="52" cy="60" r="4.5" fill="#0F172A"/>
        <circle cx="71" cy="60" r="4.5" fill="#0F172A"/>
        <circle cx="90" cy="60" r="4.5" fill="#0F172A"/>
        <circle cx="109" cy="60" r="4.5" fill="#0F172A"/>
        <circle cx="128" cy="60" r="4.5" fill="#0F172A"/>
        <!-- Oven Door -->
        <rect x="44" y="76" width="92" height="72" rx="5" fill="#0F172A" stroke="#64748B" stroke-width="1.5"/>
        <rect x="54" y="84" width="72" height="5" rx="2.5" fill="#CBD5E1"/>
        <rect x="54" y="96" width="72" height="42" rx="3" fill="#1E293B"/>
        <line x1="58" y1="117" x2="122" y2="117" stroke="#64748B" stroke-width="2"/>
      </svg>
    `,
    'induction-hob': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Built-In Dual-Zone Induction Hob">
        <ellipse cx="90" cy="148" rx="66" ry="7" fill="#CBD5E1" opacity="0.6"/>
        <rect x="18" y="48" width="144" height="86" rx="10" fill="#0F172A" stroke="#475569" stroke-width="2.5"/>
        <circle cx="62" cy="86" r="24" stroke="#21B1FF" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="62" cy="86" r="11" stroke="#94A3B8" stroke-width="1.5"/>
        <circle cx="118" cy="86" r="24" stroke="#FF218C" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="118" cy="86" r="11" stroke="#94A3B8" stroke-width="1.5"/>
        <!-- Touch Slider Strip -->
        <rect x="52" y="118" width="76" height="9" rx="4.5" fill="#1E293B" stroke="#334155"/>
        <circle cx="64" cy="122.5" r="2.2" fill="#FFD800"/>
        <rect x="74" y="121" width="32" height="3" rx="1.5" fill="#21B1FF"/>
        <circle cx="116" cy="122.5" r="2.2" fill="#16A34A"/>
      </svg>
    `,
    'microwave': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Smart Inverter Microwave Oven">
        <ellipse cx="90" cy="148" rx="62" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <rect x="20" y="48" width="140" height="88" rx="10" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
        <rect x="28" y="56" width="90" height="72" rx="6" fill="#0F172A" stroke="#475569" stroke-width="1.5"/>
        <rect x="35" y="64" width="76" height="56" rx="4" fill="#334155"/>
        <line x1="40" y1="112" x2="106" y2="112" stroke="#94A3B8" stroke-width="2.5"/>
        <!-- Control Panel -->
        <rect x="125" y="56" width="27" height="72" rx="5" fill="#0F172A"/>
        <rect x="129" y="62" width="19" height="12" rx="2" fill="#020617"/>
        <text x="138.5" y="70.5" text-anchor="middle" fill="#21B1FF" font-size="7" font-family="monospace">1:30</text>
        <circle cx="134" cy="86" r="2.5" fill="#94A3B8"/>
        <circle cx="143" cy="86" r="2.5" fill="#94A3B8"/>
        <circle cx="134" cy="96" r="2.5" fill="#94A3B8"/>
        <circle cx="143" cy="96" r="2.5" fill="#94A3B8"/>
        <rect x="130" y="110" width="17" height="11" rx="3" fill="#FFD800"/>
      </svg>
    `,
    'air-fryer': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Digital Touchscreen Air Fryer">
        <ellipse cx="90" cy="158" rx="44" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <path d="M52 46C52 34 64 26 90 26C116 26 128 34 128 46L134 136C134 148 122 154 90 154C58 154 46 148 46 136L52 46Z" fill="#0F172A" stroke="#334155" stroke-width="2"/>
        <!-- Digital Top Panel -->
        <rect x="64" y="38" width="52" height="26" rx="8" fill="#1E293B" stroke="#21B1FF" stroke-width="1.5"/>
        <text x="90" y="53" text-anchor="middle" fill="#21B1FF" font-size="9.5" font-weight="700" font-family="monospace">180°C</text>
        <text x="90" y="61" text-anchor="middle" fill="#FFD800" font-size="6.5" font-weight="700" font-family="monospace">15 MIN</text>
        <!-- Basket Line & Handle -->
        <path d="M48 96H132" stroke="#94A3B8" stroke-width="2"/>
        <rect x="82" y="104" width="16" height="36" rx="8" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
        <rect x="86" y="112" width="8" height="20" rx="4" fill="#0F172A"/>
      </svg>
    `,
    'stand-fan': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="16-inch Stand Fan">
        <ellipse cx="90" cy="162" rx="38" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <!-- Base & Pole -->
        <ellipse cx="90" cy="156" rx="34" ry="8" fill="#0F172A"/>
        <rect x="86" y="98" width="8" height="58" rx="3" fill="#475569"/>
        <!-- Cage -->
        <circle cx="90" cy="64" r="42" fill="#EBF7FF" stroke="#475569" stroke-width="2.5"/>
        <!-- Blades -->
        <ellipse cx="90" cy="44" rx="9" ry="18" fill="#21B1FF" opacity="0.8"/>
        <ellipse cx="109" cy="74" rx="9" ry="18" transform="rotate(120 109 74)" fill="#21B1FF" opacity="0.8"/>
        <ellipse cx="71" cy="74" rx="9" ry="18" transform="rotate(240 71 74)" fill="#21B1FF" opacity="0.8"/>
        <circle cx="90" cy="64" r="10" fill="#0F172A"/>
        <circle cx="90" cy="64" r="4" fill="#FFD800"/>
        <!-- Speed Buttons -->
        <rect x="82" y="122" width="16" height="18" rx="4" fill="#FFFFFF" stroke="#475569"/>
        <circle cx="90" cy="127" r="2" fill="#0077E6"/>
        <circle cx="90" cy="134" r="2" fill="#475569"/>
      </svg>
    `,
    'electric-kettle': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="1.7L Stainless Electric Kettle">
        <defs>
          <linearGradient id="kettleSteel" x1="52" y1="42" x2="122" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F1F5F9"/>
            <stop offset="50%" stop-color="#CBD5E1"/>
            <stop offset="100%" stop-color="#94A3B8"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="156" rx="46" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <!-- Handle -->
        <path d="M122 58H136C143 58 148 64 148 72V118C148 126 143 132 136 132H122" stroke="#0F172A" stroke-width="9" stroke-linecap="round"/>
        <!-- Spout & Body -->
        <path d="M58 54L40 58L52 78L52 142H124L120 48H60L58 54Z" fill="url(#kettleSteel)" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>
        <!-- Lid -->
        <rect x="58" y="40" width="64" height="10" rx="5" fill="#0F172A"/>
        <!-- Water Gauge -->
        <rect x="84" y="66" width="10" height="56" rx="5" fill="#FFFFFF" stroke="#64748B"/>
        <rect x="86" y="88" width="6" height="32" rx="3" fill="#21B1FF"/>
        <!-- Power Base -->
        <rect x="48" y="142" width="80" height="12" rx="5" fill="#0F172A"/>
        <circle cx="114" cy="148" r="2.5" fill="#FFD800"/>
      </svg>
    `,
    'surge-protector': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="6-Gang Surge Protector Extension Cord">
        <ellipse cx="90" cy="146" rx="64" ry="7" fill="#CBD5E1" opacity="0.6"/>
        <!-- Cord -->
        <path d="M150 94C166 94 166 122 146 126C132 128 122 136 122 142" stroke="#0F172A" stroke-width="5" stroke-linecap="round"/>
        <!-- Strip Body -->
        <rect x="18" y="66" width="134" height="54" rx="10" fill="#FFFFFF" stroke="#475569" stroke-width="2.5"/>
        <!-- Master Breaker Switch -->
        <rect x="28" y="82" width="14" height="22" rx="3" fill="#16A34A"/>
        <!-- 5 Visual Sockets with Switches -->
        <g fill="#0F172A">
          <rect x="50" y="86" width="14" height="18" rx="3" fill="#F1F5F9" stroke="#64748B"/>
          <rect x="54" y="92" width="2" height="6"/><rect x="58" y="92" width="2" height="6"/>
          <rect x="53" y="76" width="8" height="5" rx="1" fill="#FF218C"/>

          <rect x="70" y="86" width="14" height="18" rx="3" fill="#F1F5F9" stroke="#64748B"/>
          <rect x="74" y="92" width="2" height="6"/><rect x="78" y="92" width="2" height="6"/>
          <rect x="73" y="76" width="8" height="5" rx="1" fill="#FF218C"/>

          <rect x="90" y="86" width="14" height="18" rx="3" fill="#F1F5F9" stroke="#64748B"/>
          <rect x="94" y="92" width="2" height="6"/><rect x="98" y="92" width="2" height="6"/>
          <rect x="93" y="76" width="8" height="5" rx="1" fill="#FF218C"/>

          <rect x="110" y="86" width="14" height="18" rx="3" fill="#F1F5F9" stroke="#64748B"/>
          <rect x="114" y="92" width="2" height="6"/><rect x="118" y="92" width="2" height="6"/>
          <rect x="113" y="76" width="8" height="5" rx="1" fill="#FF218C"/>

          <rect x="130" y="86" width="14" height="18" rx="3" fill="#F1F5F9" stroke="#64748B"/>
          <rect x="134" y="92" width="2" height="6"/><rect x="138" y="92" width="2" height="6"/>
          <rect x="133" y="76" width="8" height="5" rx="1" fill="#FF218C"/>
        </g>
      </svg>
    `,
    'stick-vacuum': `
      <svg class="appliance-art" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cordless HEPA Stick Vacuum">
        <ellipse cx="90" cy="160" rx="44" ry="6" fill="#CBD5E1" opacity="0.65"/>
        <!-- Stick Tube -->
        <path d="M112 46L78 144" stroke="#0077E6" stroke-width="8" stroke-linecap="round"/>
        <!-- Motor Head & Dust Bin -->
        <rect x="94" y="24" width="38" height="22" rx="10" transform="rotate(20 94 24)" fill="#0F172A"/>
        <rect x="92" y="42" width="20" height="30" rx="6" transform="rotate(20 92 42)" fill="#EBF7FF" stroke="#21B1FF" stroke-width="2"/>
        <!-- Handle -->
        <path d="M126 30L140 36C144 38 144 46 138 49L124 45" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <!-- Floor Nozzle -->
        <rect x="52" y="140" width="54" height="15" rx="7" fill="#0F172A"/>
        <rect x="60" y="145" width="38" height="5" rx="2.5" fill="#21B1FF"/>
      </svg>
    `
  };

  return map[artKey] || map['twodoor-ref'];
}
