// ==========================================================================
// KisanG — Crisp Illustrated Crop & UI Artwork + MSP Registry
// Instant offline-ready multi-color SVG illustrations with seamless override
// when Admin uploads custom photos in `ui_assets` or `crops.image_url`.
// ==========================================================================

const CROP_MSP_RATES = {
  wheat: { hi: "गेहूं MSP", en: "Wheat MSP", qtl: 2425 },
  paddy: { hi: "धान MSP", en: "Paddy MSP", qtl: 2300 },
  rice: { hi: "धान MSP", en: "Paddy MSP", qtl: 2300 },
  soybean: { hi: "सोयाबीन MSP", en: "Soybean MSP", qtl: 5328 },
  mustard: { hi: "सरसों MSP", en: "Mustard MSP", qtl: 5950 },
  gram: { hi: "चना MSP", en: "Gram (Chana) MSP", qtl: 5650 },
  arhar: { hi: "अरहर (तुअर) MSP", en: "Arhar (Tur) MSP", qtl: 7550 },
  moong: { hi: "मूंग MSP", en: "Moong MSP", qtl: 8682 },
  urad: { hi: "उड़द MSP", en: "Urad MSP", qtl: 7400 },
  masoor: { hi: "मसूर MSP", en: "Masoor MSP", qtl: 6700 },
  maize: { hi: "मक्का MSP", en: "Maize MSP", qtl: 2225 },
  cotton: { hi: "कपास MSP", en: "Cotton MSP", qtl: 7121 },
  groundnut: { hi: "मूंगफली MSP", en: "Groundnut MSP", qtl: 6783 },
  jowar: { hi: "ज्वार MSP", en: "Jowar MSP", qtl: 3371 },
  bajra: { hi: "बाजरा MSP", en: "Bajra MSP", qtl: 2625 },
  barley: { hi: "जौ MSP", en: "Barley MSP", qtl: 1980 },
  sesame: { hi: "तिल MSP", en: "Sesamum MSP", qtl: 9267 },
  sugarcane: { hi: "गन्ना FRP", en: "Sugarcane FRP", qtl: 340 }
};

function matchMspTerm(rawLower, term) {
  if (/^[a-z0-9\s]+$/.test(term)) {
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, "i").test(rawLower);
  }
  return rawLower.includes(term);
}

function getCropMspInfo(cropKeyOrName) {
  const raw = String(cropKeyOrName || "").toLowerCase().trim();
  if (!raw) return null;
  if (CROP_MSP_RATES[raw]) return CROP_MSP_RATES[raw];
  const aliasMap = [
    [["groundnut", "peanut", "मूंगफली"], "groundnut"],
    [["turmeric", "haldi", "हल्दी", "turnip", "turai"], null],
    [["green gram", "moong", "mung", "मूंग"], "moong"],
    [["black gram", "urad", "urd", "उड़द"], "urad"],
    [["soyabean", "soybean", "सोयाबीन"], "soybean"],
    [["wheat", "lokwan", "sharbati", "गेहूं", "गेहूँ"], "wheat"],
    [["paddy", "dhan", "rice", "धान"], "paddy"],
    [["mustard", "rapeseed", "sarson", "raya", "toria", "rai", "सरसों"], "mustard"],
    [["bengal gram", "kabuli chana", "chickpea", "chana", "gram", "चना"], "gram"],
    [["arhar", "red gram", "pigeon pea", "tur", "toor", "अरहर", "तुअर"], "arhar"],
    [["masoor", "masur", "lentil", "मसूर"], "masoor"],
    [["maize", "makka", "corn", "मक्का"], "maize"],
    [["cotton", "kapas", "कपास"], "cotton"],
    [["jowar", "sorghum", "ज्वार"], "jowar"],
    [["bajra", "pearl millet", "बाजरा"], "bajra"],
    [["barley", "jau", "जौ"], "barley"],
    [["sesamum", "sesame", "तिल"], "sesame"],
    [["sugarcane", "ganna", "गन्ना"], "sugarcane"]
  ];
  for (const [terms, key] of aliasMap) {
    if (terms.some((t) => matchMspTerm(raw, t))) {
      return key ? (CROP_MSP_RATES[key] || null) : null;
    }
  }
  return null;
}

function makeSvgDataUri(innerSvg, viewBox = "0 0 80 80") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${innerSvg}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg).replace(/'/g, "%27")}`;
}

const DEFAULT_OTP_HERO_SVG = makeSvgDataUri(`
  <ellipse cx="140" cy="108" rx="126" ry="11" fill="#5C3D24"/>
  <path d="M18 106 Q80 94 140 102 T262 106 L252 114 Q140 118 28 114 Z" fill="#462D19"/>
  <circle cx="62" cy="106" r="3" fill="#7A5636"/><circle cx="105" cy="109" r="2.5" fill="#7A5636"/>
  <circle cx="188" cy="107" r="3" fill="#7A5636"/><circle cx="215" cy="105" r="2" fill="#7A5636"/>
  <!-- Left small seedling -->
  <path d="M68 102 L68 78" stroke="#1E8E3E" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M68 82 Q55 72 48 79 Q58 90 68 85 Z" fill="#34A853"/>
  <path d="M68 80 Q80 68 87 76 Q78 88 68 83 Z" fill="#1E8E3E"/>
  <!-- Middle seedling -->
  <path d="M138 101 L138 72" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M138 77 Q122 65 114 73 Q125 87 138 80 Z" fill="#4ADE80"/>
  <path d="M138 74 Q153 62 161 70 Q150 85 138 78 Z" fill="#22C55E"/>
  <!-- Hand planting right seedling -->
  <path d="M225 18 Q210 38 196 44 Q188 47 187 56 Q194 60 205 55 L218 47 Q228 48 238 35 Z" fill="#F1C29B"/>
  <path d="M236 8 L260 24 L244 43 L222 25 Z" fill="#E5E7EB"/>
  <path d="M193 52 Q188 76 192 98" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>
  <path d="M192 64 Q173 50 165 60 Q177 75 192 68 Z" fill="#22C55E"/>
  <path d="M192 60 Q210 47 219 57 Q207 72 192 64 Z" fill="#16A34A"/>
  <ellipse cx="192" cy="100" rx="13" ry="6" fill="#4B2F1A"/>
`, "0 0 280 124");

const UI_DEFAULT_ART = {
  app_logo_url: "icon-192.png",
  otp_hero_url: DEFAULT_OTP_HERO_SVG,
  tile_schemes_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#EAF8EE"/>
    <rect x="20" y="34" width="40" height="22" rx="4" fill="#D92D20"/>
    <rect x="24" y="23" width="22" height="14" rx="3" fill="#B91C1C"/>
    <rect x="27" y="26" width="12" height="8" rx="1.5" fill="#DBEAFE"/>
    <circle cx="29" cy="57" r="9.5" fill="#1F2937"/><circle cx="29" cy="57" r="4.5" fill="#D1D5DB"/>
    <circle cx="52" cy="59" r="7" fill="#1F2937"/><circle cx="52" cy="59" r="3" fill="#D1D5DB"/>
    <path d="M54 34 L64 46 L58 46 L58 55 L50 55 L50 46 L44 46 Z" fill="#16A34A" transform="rotate(180 54 44.5)"/>
  `),
  tile_mandi_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#FEF3C7"/>
    <path d="M18 32 Q18 24 27 24 L37 24 Q46 24 46 32 L49 58 Q49 63 32 63 Q15 63 15 58 Z" fill="#D9A86C"/>
    <path d="M22 20 L42 20 L38 25 L26 25 Z" fill="#B88346"/>
    <ellipse cx="32" cy="28" rx="10" ry="4" fill="#F59E0B"/>
    <rect x="40" y="22" width="23" height="39" rx="5" fill="#1E293B"/>
    <rect x="43" y="26" width="17" height="29" rx="2.5" fill="#ECFDF5"/>
    <path d="M45 48 L50 42 L53 45 L58 34" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="38" cy="58" r="6" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>
  `),
  tile_eligibility_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#EBF4FF"/>
    <rect x="20" y="16" width="40" height="48" rx="7" fill="#FFFFFF" stroke="#2563EB" stroke-width="3"/>
    <rect x="29" y="12" width="22" height="8" rx="3" fill="#1D4ED8"/>
    <circle cx="40" cy="40" r="12" fill="#16A34A"/>
    <path d="M34 40 L38.5 44.5 L47 35" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  tile_weather_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#E0F2FE"/>
    <circle cx="30" cy="28" r="11" fill="#F59E0B"/>
    <path d="M24 50 H56 A10 10 0 0 0 54 30 A13 13 0 0 0 29 27 A9 9 0 0 0 24 50 Z" fill="#FFFFFF" stroke="#93C5FD" stroke-width="2"/>
    <path d="M32 54 L29 62 M42 54 L39 62 M52 54 L49 62" stroke="#0284C7" stroke-width="2.8" stroke-linecap="round"/>
  `),
  tile_videos_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#FEE2E2"/>
    <rect x="16" y="24" width="48" height="32" rx="9" fill="#DC2626"/>
    <polygon points="35,33 35,47 49,40" fill="#FFFFFF"/>
  `),
  tile_products_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#FFF7ED"/>
    <path d="M20 30 L40 20 L60 30 L60 52 L40 62 L20 52 Z" fill="#F59E0B"/>
    <path d="M20 30 L40 40 L60 30" fill="none" stroke="#FFFBEB" stroke-width="2.5"/>
    <path d="M40 40 L40 62" stroke="#B45309" stroke-width="2.5"/>
    <path d="M28 26 L48 36" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
  `),
  tile_crop_care_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#EAF8EE"/>
    <ellipse cx="36" cy="56" rx="18" ry="6" fill="#6B4423"/>
    <path d="M34 55 L34 32" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M34 38 Q20 26 16 35 Q24 46 34 41 Z" fill="#22C55E"/>
    <path d="M34 34 Q46 21 50 30 Q43 42 34 38 Z" fill="#16A34A"/>
    <rect x="44" y="34" width="20" height="27" rx="3.5" fill="#1E293B"/>
    <rect x="47" y="37" width="14" height="20" rx="2" fill="#DCFCE7"/>
    <path d="M51 47 L53.5 50 L58 43" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round"/>
  `),
  tile_seeds_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#F3FAE8"/>
    <ellipse cx="40" cy="57" rx="24" ry="7" fill="#6B4423"/>
    <path d="M36 53 L36 37" stroke="#16A34A" stroke-width="3"/>
    <path d="M36 42 Q25 34 22 41 Q29 48 36 45 Z" fill="#4ADE80"/>
    <path d="M44 20 Q36 27 42 34 Q52 29 58 21 Z" fill="#E6B89C"/>
    <ellipse cx="41" cy="39" rx="3" ry="2" fill="#D97706"/>
    <ellipse cx="46" cy="44" rx="2.5" ry="1.8" fill="#B45309"/>
  `),
  tile_pest_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#ECFDF5"/>
    <path d="M22 52 Q24 22 54 20 Q56 50 22 52 Z" fill="#22C55E"/>
    <path d="M22 52 L48 26" stroke="#166534" stroke-width="2"/>
    <circle cx="38" cy="36" r="12" fill="rgba(255,255,255,0.45)" stroke="#78350F" stroke-width="3.5"/>
    <circle cx="38" cy="36" r="4" fill="#DC2626"/>
    <path d="M47 45 L58 57" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
  `),
  tile_fertilizer_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#FEF9C3"/>
    <path d="M28 24 L52 24 L56 56 Q56 62 40 62 Q24 62 24 56 Z" fill="#D6A96E"/>
    <path d="M30 18 L50 18 L46 25 L34 25 Z" fill="#B5834B"/>
    <path d="M40 34 Q33 41 40 48 Q47 41 40 34 Z" fill="#16A34A"/>
    <circle cx="22" cy="58" r="2.2" fill="#FDE68A"/><circle cx="27" cy="61" r="2" fill="#FDE68A"/>
  `),
  tile_irrigation_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#EFF6FF"/>
    <ellipse cx="40" cy="57" rx="22" ry="6" fill="#6B4423"/>
    <path d="M40 55 L40 30" stroke="#15803D" stroke-width="3.5"/>
    <path d="M40 37 Q26 25 22 34 Q29 45 40 40 Z" fill="#22C55E"/>
    <path d="M40 33 Q54 22 58 31 Q51 42 40 37 Z" fill="#16A34A"/>
    <path d="M18 42 Q26 42 32 52" fill="none" stroke="#0284C7" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="33" cy="55" r="2.5" fill="#38BDF8"/>
  `),
  tile_ai_doctor_url: makeSvgDataUri(`
    <circle cx="40" cy="40" r="34" fill="#EEF2FF"/>
    <rect x="20" y="23" width="40" height="32" rx="12" fill="#0F56D9"/>
    <polygon points="30,53 24,62 38,54" fill="#0F56D9"/>
    <path d="M40 30 L42 37 L49 39 L42 41 L40 48 L38 41 L31 39 L38 37 Z" fill="#FDE047"/>
    <circle cx="53" cy="31" r="2.5" fill="#93C5FD"/>
  `)
};

const CROP_ART_MAP = {
  wheat: makeSvgDataUri(`<path d="M40 66 L40 22" stroke="#B45309" stroke-width="3" stroke-linecap="round"/><ellipse cx="34" cy="24" rx="4.5" ry="7" transform="rotate(-25 34 24)" fill="#F59E0B"/><ellipse cx="46" cy="24" rx="4.5" ry="7" transform="rotate(25 46 24)" fill="#D97706"/><ellipse cx="34" cy="35" rx="4.5" ry="7" transform="rotate(-25 34 35)" fill="#FBBF24"/><ellipse cx="46" cy="35" rx="4.5" ry="7" transform="rotate(25 46 35)" fill="#F59E0B"/><ellipse cx="34" cy="46" rx="4.5" ry="7" transform="rotate(-25 34 46)" fill="#F59E0B"/><ellipse cx="46" cy="46" rx="4.5" ry="7" transform="rotate(25 46 46)" fill="#D97706"/><ellipse cx="40" cy="16" rx="4" ry="6.5" fill="#FBBF24"/>`),
  rice: makeSvgDataUri(`<path d="M26 62 Q34 30 56 20" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round"/><path d="M24 62 Q24 38 38 22" fill="none" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="42" cy="25" rx="3.5" ry="5.5" transform="rotate(35 42 25)" fill="#EAB308"/><ellipse cx="49" cy="22" rx="3.5" ry="5.5" transform="rotate(50 49 22)" fill="#CA8A04"/><ellipse cx="56" cy="24" rx="3.5" ry="5.5" transform="rotate(65 56 24)" fill="#FACC15"/><ellipse cx="36" cy="33" rx="3.5" ry="5.5" transform="rotate(30 36 33)" fill="#FACC15"/>`),
  paddy: makeSvgDataUri(`<path d="M26 62 Q34 30 56 20" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round"/><ellipse cx="43" cy="25" rx="3.5" ry="5.5" transform="rotate(35 43 25)" fill="#EAB308"/><ellipse cx="50" cy="22" rx="3.5" ry="5.5" transform="rotate(50 50 22)" fill="#CA8A04"/><ellipse cx="57" cy="25" rx="3.5" ry="5.5" transform="rotate(65 57 25)" fill="#FACC15"/>`),
  maize: makeSvgDataUri(`<path d="M25 60 Q20 34 35 28 L38 58 Z" fill="#16A34A"/><path d="M55 60 Q60 34 45 28 L42 58 Z" fill="#22C55E"/><ellipse cx="40" cy="37" rx="10" ry="20" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5"/><path d="M33 27 H47 M32 34 H48 M32 41 H48 M34 48 H46" stroke="#D97706" stroke-width="1.5"/>`),
  corn: makeSvgDataUri(`<path d="M25 60 Q20 34 35 28 L38 58 Z" fill="#16A34A"/><path d="M55 60 Q60 34 45 28 L42 58 Z" fill="#22C55E"/><ellipse cx="40" cy="37" rx="10" ry="20" fill="#FACC15"/>`),
  jowar: makeSvgDataUri(`<path d="M40 64 L40 42" stroke="#16A34A" stroke-width="3.5"/><ellipse cx="40" cy="28" rx="11" ry="15" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/><circle cx="36" cy="23" r="3" fill="#F59E0B"/><circle cx="44" cy="25" r="3" fill="#D97706"/><circle cx="40" cy="32" r="3.5" fill="#F59E0B"/>`),
  bajra: makeSvgDataUri(`<path d="M40 64 L40 44" stroke="#16A34A" stroke-width="3.5"/><rect x="33" y="16" width="14" height="32" rx="7" fill="#A16207"/><path d="M34 22 H46 M34 29 H46 M34 36 H46" stroke="#FEF08A" stroke-width="1.8" stroke-dasharray="2 2"/>`),
  barley: makeSvgDataUri(`<path d="M40 64 L40 20" stroke="#A16207" stroke-width="2.5"/><ellipse cx="35" cy="26" rx="4" ry="7" transform="rotate(-20 35 26)" fill="#FDE047"/><ellipse cx="45" cy="26" rx="4" ry="7" transform="rotate(20 45 26)" fill="#EAB308"/><ellipse cx="35" cy="38" rx="4" ry="7" transform="rotate(-20 35 38)" fill="#EAB308"/><ellipse cx="45" cy="38" rx="4" ry="7" transform="rotate(20 45 38)" fill="#CA8A04"/>`),
  gram: makeSvgDataUri(`<path d="M26 24 Q40 16 54 24 Q50 40 28 38 Z" fill="#22C55E"/><circle cx="32" cy="48" r="8" fill="#D97706"/><circle cx="48" cy="48" r="8" fill="#F59E0B"/><circle cx="40" cy="56" r="8" fill="#B45309"/>`),
  arhar: makeSvgDataUri(`<path d="M20 30 Q40 20 60 32 Q50 44 26 42 Z" fill="#16A34A"/><circle cx="30" cy="52" r="7" fill="#F59E0B"/><circle cx="42" cy="54" r="7" fill="#EA580C"/><circle cx="53" cy="50" r="7" fill="#D97706"/>`),
  moong: makeSvgDataUri(`<path d="M22 36 Q40 26 60 34 Q48 44 24 42 Z" fill="#15803D"/><circle cx="31" cy="52" r="6.5" fill="#22C55E"/><circle cx="42" cy="55" r="6.5" fill="#16A34A"/><circle cx="52" cy="51" r="6.5" fill="#4ADE80"/>`),
  urad: makeSvgDataUri(`<path d="M22 35 Q40 25 58 34 Q48 43 24 42 Z" fill="#15803D"/><circle cx="31" cy="52" r="6.5" fill="#1F2937"/><circle cx="42" cy="55" r="6.5" fill="#374151"/><circle cx="52" cy="51" r="6.5" fill="#111827"/>`),
  masoor: makeSvgDataUri(`<circle cx="32" cy="36" r="9" fill="#EA580C"/><circle cx="49" cy="35" r="9" fill="#F97316"/><circle cx="40" cy="50" r="9.5" fill="#C2410C"/><circle cx="30" cy="34" r="2.5" fill="#FED7AA"/>`),
  soybean: makeSvgDataUri(`<path d="M20 32 Q38 18 58 30 Q50 44 26 42 Z" fill="#65A30D"/><circle cx="31" cy="33" r="4.5" fill="#FEF08A"/><circle cx="42" cy="32" r="4.5" fill="#FEF08A"/><circle cx="32" cy="53" r="8" fill="#FDE047" stroke="#CA8A04" stroke-width="1.5"/><circle cx="49" cy="52" r="8" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5"/>`),
  mustard: makeSvgDataUri(`<path d="M40 64 L40 34" stroke="#16A34A" stroke-width="3"/><circle cx="40" cy="24" r="6" fill="#FACC15"/><circle cx="31" cy="31" r="6" fill="#FDE047"/><circle cx="49" cy="31" r="6" fill="#EAB308"/><circle cx="40" cy="31" r="3" fill="#B45309"/><circle cx="32" cy="56" r="5" fill="#451A03"/><circle cx="46" cy="58" r="5" fill="#78350F"/>`),
  groundnut: makeSvgDataUri(`<ellipse cx="32" cy="40" rx="11" ry="18" transform="rotate(-25 32 40)" fill="#EAB308"/><ellipse cx="48" cy="44" rx="10" ry="16" transform="rotate(20 48 44)" fill="#CA8A04"/><path d="M27 33 H37 M29 44 H39 M44 37 H53" stroke="#92400E" stroke-width="1.5"/>`),
  sesame: makeSvgDataUri(`<ellipse cx="32" cy="36" rx="5.5" ry="9" transform="rotate(-15 32 36)" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/><ellipse cx="48" cy="38" rx="5.5" ry="9" transform="rotate(20 48 38)" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/><ellipse cx="40" cy="50" rx="5.5" ry="9" fill="#FFFBEB" stroke="#D97706" stroke-width="1.5"/>`),
  cotton: makeSvgDataUri(`<path d="M25 56 Q40 44 55 56 L40 64 Z" fill="#15803D"/><circle cx="32" cy="37" r="10.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="48" cy="37" r="10.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="40" cy="27" r="11" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="40" cy="42" r="9.5" fill="#F8FAFC"/>`),
  sugarcane: makeSvgDataUri(`<rect x="28" y="16" width="8.5" height="46" rx="3" fill="#4ADE80"/><rect x="43" y="20" width="8.5" height="42" rx="3" fill="#22C55E"/><path d="M28 30 H37 M28 45 H37 M43 34 H52 M43 49 H52" stroke="#166534" stroke-width="2"/>`),
  tomato: makeSvgDataUri(`<circle cx="35" cy="43" r="16" fill="#EF4444"/><path d="M35 27 L31 21 M35 27 L39 21 M35 27 L35 20" stroke="#16A34A" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="48" r="12" fill="#DC2626"/><circle cx="29" cy="37" r="3" fill="#FCA5A5"/>`),
  chilli: makeSvgDataUri(`<rect x="26" y="22" width="22" height="24" rx="7" fill="#16A34A"/><path d="M37 22 L37 15" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><path d="M32 52 Q46 58 60 44 Q48 48 32 52 Z" fill="#EF4444"/><path d="M22 57 Q38 64 52 54 Q38 56 22 57 Z" fill="#DC2626"/>`),
  brinjal: makeSvgDataUri(`<ellipse cx="44" cy="44" rx="12" ry="18" transform="rotate(28 44 44)" fill="#581C87"/><ellipse cx="32" cy="49" rx="9" ry="14" transform="rotate(-18 32 49)" fill="#7E22CE"/><path d="M46 27 Q52 22 56 29 L48 33 Z" fill="#16A34A"/>`),
  onion: makeSvgDataUri(`<ellipse cx="34" cy="44" rx="14" ry="16" fill="#991B1B"/><path d="M34 28 L34 20" stroke="#65A30D" stroke-width="3"/><ellipse cx="50" cy="46" rx="12" ry="13" fill="#FEF2F2" stroke="#991B1B" stroke-width="2"/><circle cx="50" cy="46" r="6" fill="none" stroke="#FCA5A5" stroke-width="1.5"/>`),
  garlic: makeSvgDataUri(`<ellipse cx="40" cy="45" rx="17" ry="15" fill="#F5F5F4" stroke="#D6D3D1" stroke-width="1.5"/><path d="M40 30 L40 20" stroke="#A8A29E" stroke-width="3" stroke-linecap="round"/><path d="M33 32 Q31 46 35 58 M47 32 Q49 46 45 58" fill="none" stroke="#D6D3D1" stroke-width="1.5"/>`),
  potato: makeSvgDataUri(`<ellipse cx="34" cy="44" rx="15" ry="11" transform="rotate(-15 34 44)" fill="#D4A373"/><ellipse cx="48" cy="48" rx="14" ry="10" transform="rotate(14 48 48)" fill="#BC8A5F"/><circle cx="30" cy="42" r="1.5" fill="#7F5539"/><circle cx="52" cy="48" r="1.5" fill="#7F5539"/>`),
  okra: makeSvgDataUri(`<path d="M22 52 Q38 42 54 22 Q45 45 25 56 Z" fill="#16A34A"/><path d="M30 56 Q46 46 60 32 Q50 52 33 59 Z" fill="#22C55E"/>`),
  cucumber: makeSvgDataUri(`<ellipse cx="38" cy="36" rx="18" ry="7" transform="rotate(-22 38 36)" fill="#15803D"/><circle cx="44" cy="52" r="8" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/><circle cx="56" cy="48" r="7.5" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>`),
  bitter_gourd: makeSvgDataUri(`<ellipse cx="40" cy="40" rx="19" ry="9" transform="rotate(-25 40 40)" fill="#4D7C0F"/><path d="M26 42 L32 38 L38 40 L44 34 L50 36" fill="none" stroke="#84CC16" stroke-width="2.5" stroke-linecap="round"/>`),
  pea: makeSvgDataUri(`<path d="M22 48 Q40 58 60 30 Q46 30 22 48 Z" fill="#22C55E"/><circle cx="33" cy="45" r="5" fill="#86EFAC"/><circle cx="43" cy="41" r="5" fill="#86EFAC"/><circle cx="52" cy="35" r="4.5" fill="#86EFAC"/>`),
  mango: makeSvgDataUri(`<path d="M28 30 Q44 18 56 32 Q62 50 42 58 Q22 56 28 30 Z" fill="#F59E0B"/><path d="M35 23 L38 17" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><ellipse cx="44" cy="22" rx="7" ry="3.5" transform="rotate(-20 44 22)" fill="#22C55E"/>`),
  banana: makeSvgDataUri(`<path d="M22 34 Q36 58 58 46 Q42 52 28 28 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5"/><path d="M26 28 Q42 50 60 38 Q46 42 32 22 Z" fill="#FDE047"/>`),
  coriander: makeSvgDataUri(`<path d="M40 62 L40 34" stroke="#15803D" stroke-width="2.5"/><circle cx="32" cy="31" r="8" fill="#22C55E"/><circle cx="48" cy="31" r="8" fill="#16A34A"/><circle cx="40" cy="22" r="9" fill="#4ADE80"/>`),
  cumin: makeSvgDataUri(`<ellipse cx="32" cy="38" rx="3" ry="8" transform="rotate(20 32 38)" fill="#92400E"/><ellipse cx="45" cy="34" rx="3" ry="8" transform="rotate(-25 45 34)" fill="#78350F"/><ellipse cx="41" cy="50" rx="3" ry="8" transform="rotate(40 41 50)" fill="#B45309"/>`),
  turmeric: makeSvgDataUri(`<rect x="24" y="34" width="32" height="14" rx="7" transform="rotate(-15 40 41)" fill="#D97706"/><circle cx="52" cy="48" r="8" fill="#F59E0B"/>`),
  default: makeSvgDataUri(`<circle cx="40" cy="40" r="24" fill="#ECFDF5"/><path d="M40 58 L40 30" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/><path d="M40 38 Q26 26 22 36 Q30 46 40 41 Z" fill="#22C55E"/><path d="M40 34 Q54 22 58 32 Q50 42 40 37 Z" fill="#16A34A"/>`)
};

function getCropIllustrationUrl(cropKeyOrName, customImageUrl = "") {
  const custom = typeof customImageUrl === "string" ? customImageUrl.trim() : "";
  if (custom && (/^https?:\/\//i.test(custom) || /^data:image\//i.test(custom))) {
    return custom;
  }
  const raw = String(cropKeyOrName || "").toLowerCase().trim();
  if (CROP_ART_MAP[raw]) return CROP_ART_MAP[raw];

  const matchers = [
    [["groundnut", "peanut", "मूंगफली"], "groundnut"],
    [["turmeric", "haldi", "हल्दी"], "turmeric"],
    [["green gram", "moong", "mung", "मूंग"], "moong"],
    [["black gram", "urad", "urd", "उड़द"], "urad"],
    [["soyabean", "soybean", "सोयाबीन"], "soybean"],
    [["wheat", "lokwan", "sharbati", "गेहूं", "गेहूँ"], "wheat"],
    [["paddy", "dhan", "rice", "धान"], "paddy"],
    [["mustard", "rapeseed", "sarson", "raya", "toria", "rai", "सरसों"], "mustard"],
    [["bengal gram", "kabuli", "chickpea", "chana", "gram", "चना"], "gram"],
    [["arhar", "red gram", "pigeon pea", "tur", "toor", "अरहर", "तुअर"], "arhar"],
    [["masoor", "masur", "lentil", "मसूर"], "masoor"],
    [["maize", "makka", "corn", "मक्का"], "maize"],
    [["cotton", "kapas", "कपास"], "cotton"],
    [["sugarcane", "ganna", "गन्ना"], "sugarcane"],
    [["sesame", "sesamum", "तिल"], "sesame"],
    [["onion", "pyaz", "प्याज", "प्याज़"], "onion"],
    [["garlic", "lahsun", "लहसुन"], "garlic"],
    [["potato", "aloo", "आलू"], "potato"],
    [["tomato", "tamatar", "टमाटर"], "tomato"],
    [["chilli", "capsicum", "mirch", "मिर्च"], "chilli"],
    [["brinjal", "eggplant", "baingan", "बैंगन"], "brinjal"],
    [["okra", "bhindi", "भिंडी"], "okra"],
    [["cucumber", "kheera", "खीरा"], "cucumber"],
    [["bitter", "karela", "करेला"], "bitter_gourd"],
    [["pea", "matar", "मटर"], "pea"],
    [["mango", "aam", "आम"], "mango"],
    [["banana", "kela", "केला"], "banana"],
    [["coriander", "dhaniya", "धनिया"], "coriander"],
    [["cumin", "jeera", "जीरा"], "cumin"],
    [["jowar", "sorghum", "ज्वार"], "jowar"],
    [["bajra", "millet", "बाजरा"], "bajra"],
    [["barley", "jau", "जौ"], "barley"]
  ];
  for (const [terms, artKey] of matchers) {
    if (terms.some((t) => matchMspTerm(raw, t))) return CROP_ART_MAP[artKey];
  }
  return CROP_ART_MAP.default;
}

function getUiAssetUrl(assetKey, remoteUiAssets = {}) {
  const custom = remoteUiAssets && typeof remoteUiAssets[assetKey] === "string" ? remoteUiAssets[assetKey].trim() : "";
  if (custom && (/^https?:\/\//i.test(custom) || /^data:image\//i.test(custom))) {
    return custom;
  }
  return UI_DEFAULT_ART[assetKey] || UI_DEFAULT_ART.app_logo_url;
}
