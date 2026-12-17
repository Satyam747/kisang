// ==========================================================================
// KisanG — Farmer App Shell, Onboarding, Core Screens & AI Assistant
// (Phases 2, 4, 5 & 6)
// ==========================================================================

const VALID_TABS = ["home", "mandi", "videos", "schemes", "account", "location", "eligibility"];
const PRIMARY_TABS = ["home", "mandi", "videos", "schemes", "account"];
const PREFS_STORAGE_KEY = "kisang_farmer_prefs";
const SAVED_MANDIS_KEY = "kisang_saved_mandis";
const LOCAL_NOTIFY_KEY = "kisang_product_notify";
const WEATHER_CACHE_KEY = "kisang_weather_cache_v1";
const FEEDS_CACHE_KEY = "kisang_feeds_cache_v1";
const GEOCODE_CACHE_KEY = "kisang_geocode_cache_v1";

// Optional Supabase Edge Function name if you deploy a custom LLM backend later.
// Can also be overridden from Admin -> 7. AI Chatbot.
const KISANG_AI_FUNCTION_NAME = "kisan-ai";

const DEFAULT_COORDS = { lat: 22.7196, lng: 75.8577, label: "Indore, MP" };

const DISTRICT_COORDS = {
  "Indore": { lat: 22.7196, lng: 75.8577 },
  "Bhopal": { lat: 23.2599, lng: 77.4126 },
  "Ujjain": { lat: 23.1765, lng: 75.7885 },
  "Dewas": { lat: 22.9676, lng: 76.0534 },
  "Dhar": { lat: 22.5978, lng: 75.3026 },
  "Ratlam": { lat: 23.3315, lng: 75.0367 },
  "Mandsaur": { lat: 24.0768, lng: 75.0699 },
  "Jaipur": { lat: 26.9124, lng: 75.7873 },
  "Lucknow": { lat: 26.8467, lng: 80.9462 },
  "Pune": { lat: 18.5204, lng: 73.8567 },
  "Ahmedabad": { lat: 23.0225, lng: 72.5714 },
  "Ludhiana": { lat: 30.901, lng: 75.8573 },
  "Karnal": { lat: 29.6857, lng: 76.9905 },
  "Raipur": { lat: 21.2514, lng: 81.6296 },
  "Patna": { lat: 25.5941, lng: 85.1376 }
};

const CROP_OPTIONS = [
  { key: "wheat", hi: "गेहूं", en: "Wheat" },
  { key: "soybean", hi: "सोयाबीन", en: "Soybean" },
  { key: "mustard", hi: "सरसों", en: "Mustard" },
  { key: "cotton", hi: "कपास", en: "Cotton" },
  { key: "gram", hi: "चना", en: "Gram (Chana)" },
  { key: "maize", hi: "मक्का", en: "Maize" },
  { key: "onion", hi: "प्याज", en: "Onion" },
  { key: "garlic", hi: "लहसुन", en: "Garlic" }
];

const FALLBACK_STATE_DISTRICTS = {
  "Madhya Pradesh": [
    "Indore", "Bhopal", "Ujjain", "Dewas", "Dhar", "Ratlam",
    "Mandsaur", "Neemuch", "Sehore", "Vidisha", "Raisen", "Hoshangabad (Narmadapuram)",
    "Jabalpur", "Sagar", "Chhindwara", "Gwalior", "Rewa"
  ],
  "Rajasthan": [
    "Jaipur", "Jodhpur", "Kota", "Udaipur", "Alwar", "Bikaner",
    "Sikar", "Nagaur", "Bharatpur", "Sri Ganganagar", "Chittorgarh", "Bhilwara"
  ],
  "Uttar Pradesh": [
    "Lucknow", "Kanpur Nagar", "Agra", "Varanasi", "Meerut", "Prayagraj",
    "Gorakhpur", "Bareilly", "Jhansi", "Mathura", "Ayodhya", "Banda"
  ],
  "Maharashtra": [
    "Pune", "Nashik", "Nagpur", "Chhatrapati Sambhajinagar", "Amravati",
    "Solapur", "Kolhapur", "Jalgaon", "Latur", "Akola", "Ahmednagar"
  ],
  "Gujarat": [
    "Ahmedabad", "Surat", "Rajkot", "Vadodara", "Junagadh",
    "Mehsana", "Banaskantha", "Bhavnagar", "Anand", "Kachchh"
  ],
  "Punjab": [
    "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda",
    "Moga", "Sangrur", "Firozpur", "Hoshiarpur"
  ],
  "Haryana": [
    "Karnal", "Hisar", "Rohtak", "Ambala", "Sirsa",
    "Kurukshetra", "Jind", "Panipat", "Sonipat"
  ],
  "Chhattisgarh": [
    "Raipur", "Bilaspur", "Durg", "Rajnandgaon", "Korba", "Bastar"
  ],
  "Bihar": [
    "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Purnia", "Darbhanga"
  ]
};

const STATE_ALIASES = {
  "nct of delhi": "Delhi",
  "national capital territory of delhi": "Delhi",
  "orissa": "Odisha",
  "pondicherry": "Puducherry",
  "uttaranchal": "Uttarakhand",
  "jammu & kashmir": "Jammu and Kashmir",
  "andaman & nicobar": "Andaman and Nicobar Islands",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
  "daman & diu": "Dadra and Nagar Haveli and Daman and Diu"
};

const DATA_GOV_STATE_ALIASES = {
  "delhi": ["Delhi", "NCT of Delhi"],
  "jammu and kashmir": ["Jammu and Kashmir", "Jammu & Kashmir"],
  "andaman and nicobar islands": ["Andaman and Nicobar", "Andaman and Nicobar Islands"],
  "dadra and nagar haveli and daman and diu": ["Dadra and Nagar Haveli", "Daman and Diu"]
};

const DISTRICT_ALIASES = {
  "aurangabad": "Chhatrapati Sambhajinagar",
  "chhatrapati sambhajinagar": "Aurangabad",
  "osmanabad": "Dharashiv",
  "dharashiv": "Osmanabad",
  "allahabad": "Prayagraj",
  "prayagraj": "Allahabad",
  "faizabad": "Ayodhya",
  "ayodhya": "Faizabad",
  "jyotiba phule nagar": "Amroha",
  "belgaum": "Belagavi",
  "belagavi": "Belgaum",
  "bangalore": "Bengaluru Urban",
  "bengaluru urban": "Bangalore",
  "gulbarga": "Kalaburagi",
  "kalaburagi": "Gulbarga",
  "mysore": "Mysuru",
  "mysuru": "Mysore",
  "shimoga": "Shivamogga",
  "shivamogga": "Shimoga",
  "tumkur": "Tumakuru",
  "tumakuru": "Tumkur",
  "bijapur": "Vijayapura",
  "vijayapura": "Bijapur",
  "bellary": "Ballari",
  "ballari": "Bellary",
  "chikmagalur": "Chikkamagaluru",
  "chikkamagaluru": "Chikmagalur",
  "gurgaon": "Gurugram",
  "gurugram": "Gurgaon",
  "mewat": "Nuh",
  "nuh": "Mewat",
  "kutch": "Kachchh",
  "kachchh": "Kutch",
  "mahesana": "Mehsana",
  "mehsana": "Mehsana",
  "mohali": "Sahibzada Ajit Singh Nagar",
  "sahibzada ajit singh nagar": "Mohali",
  "muktsar": "Sri Muktsar Sahib",
  "sri muktsar sahib": "Muktsar",
  "hugli": "Hooghly",
  "hooghly": "Hugli",
  "keonjhar": "Kendujhar",
  "kendujhar": "Keonjhar",
  "khurda": "Khordha",
  "khordha": "Khurda",
  "baleshwar": "Balasore",
  "balasore": "Baleshwar",
  "narmadapuram": "Hoshangabad (Narmadapuram)",
  "hoshangabad": "Hoshangabad (Narmadapuram)",
  "korea": "Koriya",
  "koriya": "Koriya"
};

function getAllStateDistricts() {
  if (typeof INDIA_STATE_DISTRICTS !== "undefined" && INDIA_STATE_DISTRICTS) {
    return INDIA_STATE_DISTRICTS;
  }
  return FALLBACK_STATE_DISTRICTS;
}

let activeTab = "home";
let lastPrimaryTab = "home";
const tabScrollPositions = {};
let hasInitialFeedsHydrated = false;
let activeModalSchemeId = null;
let aiRequestSeq = 0;
let nativeVoiceActive = false;
let latestMandiApiError = "";
let pendingE164Phone = "";
let currentSession = null;
let farmerPrefs = loadLocalPrefs();
let savedMandis = loadJsonArray(SAVED_MANDIS_KEY);
let localNotifiedProducts = new Set(loadJsonArray(LOCAL_NOTIFY_KEY));
let remoteNotifiedProducts = new Set();

// Live feed caches
let cropsFeedCache = [];
let newsFeedCache = [];
let mandiFeedCache = [];
let mandiOnlySaved = false;
let selectedMandiFilter = "";
let schemesFeedCache = [];
let schemeLinksBySchemeId = {};
let activeSchemeLevel = "central";
let showAllStatesSchemes = false;
let videosFeedCache = [];
let productsFeedCache = [];
let productInterestCounts = {};
let latestWeatherSnapshot = null;

// Admin-managed public runtime settings
let remoteChatbotConfig = {
  enabled: true,
  voice_enabled: true,
  provider: "built_in",
  model: KISANG_AI_FUNCTION_NAME,
  endpoint: "",
  api_key: "",
  client_direct: false,
  bot_name_hi: "",
  bot_name_en: "",
  welcome_hi: "",
  welcome_en: "",
  system_prompt: "",
  temperature: 0.4,
  history_turns: 6
};

let remoteWeatherConfig = {
  provider: "open_meteo",
  api_key: "",
  default_label: DEFAULT_COORDS.label,
  default_lat: DEFAULT_COORDS.lat,
  default_lng: DEFAULT_COORDS.lng,
  spray_wind_kmh: 18
};

let remoteAppControls = {
  support_phone: "",
  support_whatsapp: "",
  show_videos: true,
  show_products: true,
  show_eligibility: true,
  show_whatsapp_share: true,
  maintenance_mode: false,
  maintenance_msg_hi: "",
  maintenance_msg_en: ""
};

let remoteMandiApiConfig = {
  enabled: false,
  provider: "datagovin",
  resource: "",
  api_key: "",
  limit: 20,
  state: "",
  commodity: ""
};

let lastMandiFetchAt = 0;

// AI Assistant state
let aiMessages = [];
let aiInitialized = false;
let aiGenerating = false;
let activeSpeechRecognition = null;

// --------------------------------------------------------------------------
// Storage, Validation & Escaping Helpers
// --------------------------------------------------------------------------

function hasDb() {
  return typeof db !== "undefined" && Boolean(db);
}

function isSafeHttpUrl(raw) {
  if (!raw) return false;
  try {
    const parsed = new URL(String(raw).trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function loadFeedsSnapshot() {
  try {
    const raw = localStorage.getItem(FEEDS_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveFeedSnapshot(key, value) {
  try {
    const snap = loadFeedsSnapshot();
    snap[key] = value;
    localStorage.setItem(FEEDS_CACHE_KEY, JSON.stringify(snap));
  } catch {
    // ignore storage quota errors
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}

function loadJsonArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJsonArray(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {
    // ignore storage quota errors
  }
}

function defaultPrefs() {
  return {
    full_name: "",
    primary_crops: [],
    state: "",
    district: "",
    lat: null,
    lng: null
  };
}

function loadLocalPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaultPrefs();
    return { ...defaultPrefs(), ...JSON.parse(raw) };
  } catch {
    return defaultPrefs();
  }
}

function saveLocalPrefs(nextPrefs) {
  farmerPrefs = { ...defaultPrefs(), ...nextPrefs };
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(farmerPrefs));
  } catch {
    // ignore storage quota errors
  }
  updateHeaderLocationLabel();
}

function updateHeaderLocationLabel() {
  const lang = getLang();
  const { district, state, lat, lng } = farmerPrefs;
  let displayLoc = "";
  if (district && state) {
    displayLoc = `${district}, ${state}`;
  } else if (state) {
    displayLoc = state;
  } else if (district) {
    displayLoc = district;
  } else if (typeof lat === "number" && typeof lng === "number") {
    displayLoc = `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  } else {
    displayLoc = t("header.location_default", lang);
  }

  const headerEl = document.getElementById("header-location-text");
  if (headerEl) headerEl.textContent = displayLoc;

  const accountEl = document.getElementById("account-location-summary");
  if (accountEl) accountEl.textContent = displayLoc;

  const mandiEl = document.getElementById("mandi-location-label");
  if (mandiEl) {
    const activeLoc = [district, state].filter(Boolean).join(", ");
    if (activeLoc) {
      mandiEl.textContent = lang === "hi" ? `📍 निकटतम मंडी: ${activeLoc}` : `📍 Nearest to: ${activeLoc}`;
    } else if (typeof lat === "number" && typeof lng === "number") {
      mandiEl.textContent = `📍 GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
    } else {
      mandiEl.textContent = lang === "hi" ? "📍 निकटतम भाव के लिए स्थान चुनें" : "📍 Select location for nearest mandi";
    }
  }
}

function syncOfflineBanner() {
  const banner = document.getElementById("offline-banner");
  if (!banner) return;
  banner.classList.toggle("hidden", navigator.onLine);
}

// --------------------------------------------------------------------------
// Phase 2: Translations, Tabs & Service Worker
// --------------------------------------------------------------------------

function applyTranslations() {
  const lang = getLang();

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key, lang);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.placeholder = t(key, lang);
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria-label");
    if (key) el.setAttribute("aria-label", t(key, lang));
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (key) el.setAttribute("title", t(key, lang));
  });

  document.title = t("app.name", lang);
  updateHeaderLocationLabel();
  renderCropChips();
  populateStateDropdown(document.getElementById("state-select")?.value || farmerPrefs.state);
  populateDistrictDropdown(
    document.getElementById("state-select")?.value || farmerPrefs.state,
    document.getElementById("district-select")?.value || farmerPrefs.district,
    document.getElementById("district-search-input")?.value || ""
  );

  if (hasInitialFeedsHydrated) {
    renderNewsAndAlerts();
    renderMandiList();
    renderSchemesList();
    renderVideosList();
    renderProductsList();
  }
  const eligResult = document.getElementById("eligibility-result");
  if (eligResult && !eligResult.classList.contains("hidden")) {
    evaluateEligibility();
  }
  if (activeModalSchemeId && document.getElementById("scheme-modal-backdrop")?.classList.contains("is-open")) {
    openSchemeSheet(activeModalSchemeId);
  }
  applyAppSettingsToUI();
  ensureAiWelcomeMessage();
  renderAiMessages();
}

function syncBodyScrollLock() {
  const schemeOpen = document.getElementById("scheme-modal-backdrop")?.classList.contains("is-open");
  const aiOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  const locked = Boolean(schemeOpen || aiOpen);
  document.body.style.overflow = locked ? "hidden" : "";
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

function switchTab(tabName, opts = {}) {
  const targetTab = VALID_TABS.includes(tabName) ? tabName : "home";
  const prevTab = activeTab;
  if (prevTab) {
    tabScrollPositions[prevTab] = window.scrollY;
  }

  if (PRIMARY_TABS.includes(prevTab) && !PRIMARY_TABS.includes(targetTab)) {
    lastPrimaryTab = prevTab;
  } else if (PRIMARY_TABS.includes(targetTab)) {
    lastPrimaryTab = targetTab;
  }
  activeTab = targetTab;

  document.querySelectorAll(".screen[data-screen]").forEach((section) => {
    const isTarget = section.getAttribute("data-screen") === targetTab;
    section.classList.toggle("hidden", !isTarget);
    section.classList.remove("screen-enter");
    if (isTarget) {
      void section.offsetWidth;
      section.classList.add("screen-enter");
    }
  });

  const navHighlightTab = PRIMARY_TABS.includes(targetTab) ? targetTab : lastPrimaryTab;

  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    const isMatch = btn.getAttribute("data-tab") === navHighlightTab;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-current", isMatch ? "page" : "false");
  });

  if (targetTab === "mandi" && navigator.onLine && Date.now() - lastMandiFetchAt > 60 * 1000) {
    loadPublicAppSettings().then(() => loadMandiFeed());
  }

  if (opts.restoreScroll && typeof tabScrollPositions[targetTab] === "number") {
    requestAnimationFrame(() => window.scrollTo({ top: tabScrollPositions[targetTab], behavior: "auto" }));
  } else if (opts.scrollTop !== false && window.scrollY > 10) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function registerServiceWorker() {
  if (window.location.hostname === "appassets.androidplatform.net" || window.KisanAndroid) return;
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => console.log("KisanG Service Worker registered:", reg.scope))
      .catch((err) => console.warn("KisanG Service Worker registration failed:", err));
  });
}

window.handleAndroidBackPress = function () {
  const aiBackdrop = document.getElementById("ai-drawer-backdrop");
  if (aiBackdrop && aiBackdrop.classList.contains("is-open")) {
    closeAiDrawer();
    return "HANDLED";
  }
  const schemeBackdrop = document.getElementById("scheme-modal-backdrop");
  if (schemeBackdrop && schemeBackdrop.classList.contains("is-open")) {
    closeSchemeSheet();
    return "HANDLED";
  }
  if (activeTab === "location" || activeTab === "eligibility") {
    switchTab(lastPrimaryTab || "home", { restoreScroll: true });
    return "HANDLED";
  }
  if (activeTab !== "home") {
    switchTab("home");
    return "HANDLED";
  }
  return "EXIT";
};

// --------------------------------------------------------------------------
// Phase 4: Phone + OTP Login, Name, Crop Chips, GPS & Location Dropdowns
// --------------------------------------------------------------------------

function normalizeIndianPhone(rawDigits) {
  const digits = String(rawDigits || "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return "";
}

function setBanner(elId, msg, type = "badge-info") {
  const banner = document.getElementById(elId);
  if (!banner) return;
  if (!msg) {
    banner.textContent = "";
    banner.classList.add("hidden");
    return;
  }
  banner.textContent = msg;
  banner.className = `badge ${type}`;
  banner.style.width = "100%";
  banner.style.justifyContent = "flex-start";
  banner.style.borderRadius = "8px";
  banner.style.padding = "8px 12px";
}

function renderOtpAuthState(session) {
  currentSession = session || null;

  const phoneStep = document.getElementById("otp-phone-step");
  const verifyStep = document.getElementById("otp-verify-step");
  const sessionBox = document.getElementById("otp-session-box");
  const currentPhoneEl = document.getElementById("otp-current-phone");

  if (!phoneStep || !verifyStep || !sessionBox) return;

  if (session && session.user) {
    phoneStep.classList.add("hidden");
    verifyStep.classList.add("hidden");
    sessionBox.classList.remove("hidden");
    if (currentPhoneEl) {
      currentPhoneEl.textContent = session.user.phone || pendingE164Phone || "Verified Farmer";
    }
  } else {
    sessionBox.classList.add("hidden");
    if (pendingE164Phone) {
      phoneStep.classList.add("hidden");
      verifyStep.classList.remove("hidden");
    } else {
      verifyStep.classList.add("hidden");
      phoneStep.classList.remove("hidden");
    }
  }
}

function getEffectiveCropOptions() {
  const merged = CROP_OPTIONS.map((c) => ({ ...c }));
  if (Array.isArray(cropsFeedCache) && cropsFeedCache.length > 0) {
    cropsFeedCache.forEach((c) => {
      if (c.is_active === false) return;
      const enLower = (c.name_en || "").trim().toLowerCase();
      const exists = merged.some(
        (m) => m.key === enLower || m.en.toLowerCase() === enLower || m.hi === c.name_hi
      );
      if (!exists && (c.name_hi || c.name_en)) {
        merged.push({
          key: enLower || c.id,
          hi: c.name_hi || c.name_en,
          en: c.name_en || c.name_hi
        });
      }
    });
  }
  return merged;
}

function renderCropChips() {
  const container = document.getElementById("crop-chips-container");
  if (!container) return;

  const lang = getLang();
  const selectedSet = new Set(farmerPrefs.primary_crops || []);
  const options = getEffectiveCropOptions();

  container.innerHTML = options.map((crop) => {
    const isSelected = selectedSet.has(crop.key);
    const label = lang === "en" ? crop.en : crop.hi;
    return `
      <button
        type="button"
        class="chip ${isSelected ? "active" : ""}"
        data-crop-key="${escapeAttr(crop.key)}"
        aria-pressed="${isSelected ? "true" : "false"}"
      >
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }).join("");

  container.querySelectorAll("[data-crop-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-crop-key");
      const current = new Set(farmerPrefs.primary_crops || []);
      if (current.has(key)) current.delete(key);
      else current.add(key);
      farmerPrefs.primary_crops = Array.from(current);
      saveLocalPrefs(farmerPrefs);
      renderCropChips();
    });
  });
}

function populateStateDropdown(selectedState = "") {
  const stateSelect = document.getElementById("state-select");
  if (!stateSelect) return;

  const placeholder = t("account.state_placeholder", getLang());
  const states = [...Object.keys(getAllStateDistricts())];
  if (selectedState && !states.includes(selectedState)) {
    states.unshift(selectedState);
  }

  stateSelect.innerHTML =
    `<option value="">${placeholder}</option>` +
    states.map((st) => `<option value="${escapeAttr(st)}">${escapeHtml(st)}</option>`).join("");

  if (selectedState && states.includes(selectedState)) {
    stateSelect.value = selectedState;
  }
}

function populateDistrictDropdown(stateName = "", selectedDistrict = "", filterQuery = "") {
  const districtSelect = document.getElementById("district-select");
  if (!districtSelect) return;

  const placeholder = t("account.district_placeholder", getLang());
  const allDistricts = [...(getAllStateDistricts()[stateName] || [])];
  if (selectedDistrict && !allDistricts.includes(selectedDistrict)) {
    allDistricts.unshift(selectedDistrict);
  }
  const query = (filterQuery || "").trim().toLowerCase();
  const districts = query
    ? allDistricts.filter((d) => d.toLowerCase().includes(query))
    : allDistricts;

  districtSelect.innerHTML =
    `<option value="">${placeholder}</option>` +
    districts.map((d) => `<option value="${escapeAttr(d)}">${escapeHtml(d)}</option>`).join("");

  if (selectedDistrict && districts.includes(selectedDistrict)) {
    districtSelect.value = selectedDistrict;
  }
}

function syncProfileFormFromPrefs() {
  const nameInput = document.getElementById("farmer-name-input");
  const gpsReadout = document.getElementById("gps-coords-readout");

  if (nameInput) nameInput.value = farmerPrefs.full_name || "";
  populateStateDropdown(farmerPrefs.state || "");
  populateDistrictDropdown(farmerPrefs.state || "", farmerPrefs.district || "");
  renderCropChips();
  updateHeaderLocationLabel();

  if (gpsReadout) {
    if (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number") {
      gpsReadout.textContent = `GPS: ${farmerPrefs.lat.toFixed(4)}, ${farmerPrefs.lng.toFixed(4)}`;
      gpsReadout.classList.remove("hidden");
    } else {
      gpsReadout.textContent = "";
      gpsReadout.classList.add("hidden");
    }
  }
}

async function hydrateProfileFromSupabase(user, refreshFeeds = true) {
  if (!user || !hasDb()) return;

  try {
    // Sync any pre-login "Notify Me" taps to Supabase
    if (localNotifiedProducts.size > 0) {
      const rows = Array.from(localNotifiedProducts).map((productId) => ({
        product_id: productId,
        user_id: user.id
      }));
      await db.from("product_interest").upsert(rows, { onConflict: "product_id,user_id" });
    }

    const { data, error } = await db
      .from("profiles")
      .select("full_name, primary_crops, state, district, lat, lng, preferred_lang")
      .eq("id", user.id)
      .maybeSingle();

    if (error || !data) return;

    if (data.preferred_lang && data.preferred_lang !== getLang()) {
      setLang(data.preferred_lang);
    }

    saveLocalPrefs({
      full_name: data.full_name || farmerPrefs.full_name || "",
      primary_crops: Array.isArray(data.primary_crops) && data.primary_crops.length > 0
        ? data.primary_crops
        : farmerPrefs.primary_crops || [],
      state: data.state || farmerPrefs.state || "",
      district: data.district || farmerPrefs.district || "",
      lat: typeof data.lat === "number" ? data.lat : farmerPrefs.lat,
      lng: typeof data.lng === "number" ? data.lng : farmerPrefs.lng
    });

    syncProfileFormFromPrefs();
    applyTranslations();
    if (refreshFeeds) {
      loadWeather(true);
      loadMandiFeed();
      renderSchemesList();
    }
  } catch (err) {
    console.warn("hydrateProfileFromSupabase error:", err);
  }
}

function matchStateName(rawState) {
  const target = (rawState || "").trim().toLowerCase().replace(/\s*&\s*/g, " and ");
  if (!target) return "";
  const canonical = STATE_ALIASES[target] || STATE_ALIASES[(rawState || "").trim().toLowerCase()];
  if (canonical) return canonical;
  const states = Object.keys(getAllStateDistricts());
  return (
    states.find((s) => s.toLowerCase().replace(/\s*&\s*/g, " and ") === target) ||
    states.find((s) => s.toLowerCase() === target) ||
    rawState.trim()
  );
}

function matchDistrictName(stateName, rawDistrict) {
  const cleaned = (rawDistrict || "")
    .replace(/\s+district$/i, "")
    .replace(/\s+division$/i, "")
    .trim();
  if (!cleaned) return "";
  const list = getAllStateDistricts()[stateName] || [];
  const lower = cleaned.toLowerCase();
  const alias = DISTRICT_ALIASES[lower];
  if (alias && list.includes(alias)) return alias;
  const exact = list.find((d) => d.toLowerCase() === lower || d.replace(/\s*\(.*?\)\s*/g, "").trim().toLowerCase() === lower);
  if (exact) return exact;
  if (lower.length >= 4 && !["delhi", "mumbai", "champaran", "24 parganas"].includes(lower)) {
    const partial = list.find((d) => d.toLowerCase().includes(lower));
    if (partial) return partial;
  }
  return cleaned;
}

async function reverseGeocodeLocation(lat, lng) {
  if (!navigator.onLine) return null;
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const state = matchStateName(json.principalSubdivision || "");
    const adminLevels = Array.isArray(json.localityInfo?.administrative)
      ? json.localityInfo.administrative
      : [];
    const distNode =
      adminLevels.find((a) => a.adminLevel === 5) ||
      adminLevels.find((a) => a.adminLevel === 6);
    const rawDistrict = distNode?.name || json.city || json.locality || "";
    const district = matchDistrictName(state, rawDistrict);
    return { state, district };
  } catch {
    return null;
  }
}

function requestGpsLocation() {
  const gpsBtn = document.getElementById("use-gps-btn");
  const gpsReadout = document.getElementById("gps-coords-readout");

  if (!("geolocation" in navigator)) {
    const msg = getLang() === "hi"
      ? "इस ब्राउज़र में GPS उपलब्ध नहीं है। कृपया नीचे से राज्य और ज़िला चुनें।"
      : "GPS is not supported here. Please select your State and District below.";
    setBanner("location-status-banner", msg, "badge-accent");
    setBanner("profile-status-banner", msg, "badge-accent");
    return;
  }

  gpsBtn.disabled = true;
  gpsBtn.textContent = getLang() === "hi" ? "लोकेशन ली जा रही है..." : "Detecting GPS...";

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      farmerPrefs.lat = lat;
      farmerPrefs.lng = lng;

      const geo = await reverseGeocodeLocation(lat, lng);
      if (geo && (geo.state || geo.district)) {
        farmerPrefs.state = geo.state || "";
        farmerPrefs.district = geo.district || "";
      } else {
        farmerPrefs.state = "";
        farmerPrefs.district = "";
      }

      gpsBtn.disabled = false;
      gpsBtn.textContent = t("account.use_gps", getLang());

      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();

      if (gpsReadout) {
        gpsReadout.textContent = `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        gpsReadout.classList.remove("hidden");
      }

      const locText = [farmerPrefs.district, farmerPrefs.state].filter(Boolean).join(", ");
      const okMsg = getLang() === "hi"
        ? `GPS लोकेशन मिल गई${locText ? ` (${locText})` : ""}। अब 'स्थान सहेजें व लागू करें' दबाएं।`
        : `GPS location captured${locText ? ` (${locText})` : ""}. Tap Save & Apply below.`;
      setBanner("location-status-banner", okMsg, "badge-up");
      setBanner("profile-status-banner", okMsg, "badge-up");
      loadWeather(true);
      selectedMandiFilter = "";
      loadMandiFeed();
      renderSchemesList();
    },
    () => {
      gpsBtn.disabled = false;
      gpsBtn.textContent = t("account.use_gps", getLang());
      const errMsg = getLang() === "hi"
        ? "GPS अनुमति नहीं मिली या बंद है — नीचे से राज्य और ज़िला चुन लें।"
        : "GPS permission denied or off — select your State and District below.";
      setBanner("location-status-banner", errMsg, "badge-accent");
      setBanner("profile-status-banner", errMsg, "badge-accent");
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

async function saveFarmerProfile() {
  const nameInput = document.getElementById("farmer-name-input");
  const stateSelect = document.getElementById("state-select");
  const districtSelect = document.getElementById("district-select");
  const districtSearchInput = document.getElementById("district-search-input");
  const saveBtn = document.getElementById("save-profile-btn");

  const searchActive = Boolean((districtSearchInput?.value || "").trim());
  const selectedDistrict =
    districtSelect?.value || (searchActive ? farmerPrefs.district : "") || "";

  const nextPrefs = {
    ...farmerPrefs,
    full_name: (nameInput?.value || "").trim(),
    state: stateSelect?.value || farmerPrefs.state || "",
    district: selectedDistrict
  };

  saveLocalPrefs(nextPrefs);
  if (districtSearchInput) districtSearchInput.value = "";
  syncProfileFormFromPrefs();

  if (currentSession && currentSession.user && hasDb()) {
    if (saveBtn) saveBtn.disabled = true;
    try {
      const { error } = await db
        .from("profiles")
        .upsert(
          {
            id: currentSession.user.id,
            full_name: nextPrefs.full_name || null,
            primary_crops: nextPrefs.primary_crops || [],
            state: nextPrefs.state || null,
            district: nextPrefs.district || null,
            lat: nextPrefs.lat,
            lng: nextPrefs.lng,
            preferred_lang: getLang()
          },
          { onConflict: "id" }
        );

      if (error) {
        const msg = getLang() === "hi"
          ? `स्थानीय रूप से सहेजा गया; क्लाउड सिंक त्रुटि: ${error.message}`
          : `Saved locally; cloud sync error: ${error.message}`;
        setBanner("profile-status-banner", msg, "badge-accent");
        return { ok: false, message: msg };
      }
    } catch (err) {
      const msg = getLang() === "hi"
        ? `स्थानीय रूप से सहेजा गया; नेटवर्क त्रुटि: ${err?.message || ""}`
        : `Saved locally; network error: ${err?.message || ""}`;
      setBanner("profile-status-banner", msg, "badge-accent");
      return { ok: false, message: msg };
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  const savedMsg = t("account.profile_saved", getLang());
  setBanner("profile-status-banner", savedMsg, "badge-up");
  loadWeather(true);
  loadMandiFeed();
  renderSchemesList();
  return { ok: true, message: savedMsg };
}

// --------------------------------------------------------------------------
// Phase 5: Weather, News, Mandi Bhav, Schemes, Videos, Products & Eligibility
// --------------------------------------------------------------------------

async function resolveWeatherCoordsAsync() {
  if (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number") {
    const label = farmerPrefs.district
      ? `${farmerPrefs.district}`
      : `GPS (${farmerPrefs.lat.toFixed(2)}, ${farmerPrefs.lng.toFixed(2)})`;
    return { lat: farmerPrefs.lat, lng: farmerPrefs.lng, label, isFallback: false };
  }

  const state = (farmerPrefs.state || "").trim();
  const district = (farmerPrefs.district || "").trim();
  if (district) {
    const resolved = await resolveDistrictCoordsCached(district, state, navigator.onLine);
    if (resolved) {
      return { lat: resolved.lat, lng: resolved.lng, label: district, isFallback: false };
    }
  }

  return {
    lat: Number(remoteWeatherConfig.default_lat ?? DEFAULT_COORDS.lat),
    lng: Number(remoteWeatherConfig.default_lng ?? DEFAULT_COORDS.lng),
    label: state || remoteWeatherConfig.default_label || DEFAULT_COORDS.label,
    isFallback: true
  };
}

function renderWeatherData(payload) {
  const contentEl = document.getElementById("weather-content");
  const badgeEl = document.getElementById("weather-location-badge");
  const updatedEl = document.getElementById("weather-updated");
  if (!contentEl || !payload) return;

  latestWeatherSnapshot = payload;
  const lang = getLang();
  if (badgeEl) badgeEl.textContent = payload.label || remoteWeatherConfig.default_label || DEFAULT_COORDS.label;

  const windKmh = Math.round(Number(payload.windSpeed ?? 0));
  const rainProb = Math.round(Number(payload.rainProb ?? 0));
  const tempC = Math.round(Number(payload.tempC ?? 0));
  const windLimit = Number(remoteWeatherConfig.spray_wind_kmh || 18);

  const conditionText =
    typeof payload.weatherCode === "number"
      ? weatherCodeDescription(payload.weatherCode, lang)
      : (payload.conditionText || "");

  const sprayTip =
    windKmh > windLimit
      ? t("home.spray_tip_wind", lang)
      : t("home.spray_tip_safe", lang);

  contentEl.innerHTML = `
    <div class="row-between" style="flex-wrap:wrap; gap:12px;">
      <div>
        <div class="num" style="font-size:2.1rem; font-weight:700; color:#FFFFFF; line-height:1.1;">${tempC}°C</div>
        <div style="font-size:0.92rem; color:rgba(255,255,255,0.88); margin-top:2px;">${escapeHtml(conditionText)}</div>
      </div>
      <div style="text-align:right; color:#FFFFFF;">
        <div style="font-size:0.9rem;">🌧️ ${t("home.rain_chance", lang)}: <strong class="num">${rainProb}%</strong></div>
        <div style="font-size:0.9rem; margin-top:2px;">💨 ${t("home.wind", lang)}: <strong class="num">${windKmh} km/h</strong></div>
      </div>
    </div>
    <div class="weather-advisory-box">
      🌱 ${escapeHtml(sprayTip)}
    </div>
  `;

  if (updatedEl && payload.fetchedAt) {
    updatedEl.textContent = `${t("common.last_updated", lang)}: ${new Date(payload.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }
}

function weatherCodeDescription(code, lang) {
  const isHi = lang === "hi";
  if (code === 0) return isHi ? "साफ़ आसमान" : "Clear sky";
  if (code <= 3) return isHi ? "आंशिक बादल" : "Partly cloudy";
  if (code <= 48) return isHi ? "कोहरा / धुंध" : "Fog / Mist";
  if (code <= 67) return isHi ? "हल्की से मध्यम बारिश" : "Rain";
  if (code <= 82) return isHi ? "बौछारें" : "Rain showers";
  if (code >= 95) return isHi ? "आंधी / बिजली चमकना" : "Thunderstorm";
  return isHi ? "मौसम सामान्य" : "Fair weather";
}

async function fetchWeatherByConfiguredProvider(coords) {
  const provider = remoteWeatherConfig.provider || "open_meteo";
  const apiKey = remoteWeatherConfig.api_key || "";

  if (provider === "openweathermap" && apiKey) {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lng}&appid=${encodeURIComponent(apiKey)}&units=metric&cnt=4`
    );
    if (res.ok) {
      const json = await res.json();
      const first = json.list?.[0] || {};
      const maxPop = Math.round(
        Math.max(...(json.list || [first]).map((item) => (Number(item.pop || 0) * 100)))
      );
      return {
        label: coords.label,
        tempC: first.main?.temp ?? 0,
        windSpeed: Math.round((Number(first.wind?.speed || 0)) * 3.6),
        rainProb: Number.isFinite(maxPop) ? maxPop : 0,
        weatherCode: null,
        conditionText: first.weather?.[0]?.description || "",
        fetchedAt: Date.now()
      };
    }
  }

  if (provider === "weatherapi" && apiKey) {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(apiKey)}&q=${coords.lat},${coords.lng}&days=1`
    );
    if (res.ok) {
      const json = await res.json();
      const day = json.forecast?.forecastday?.[0]?.day || {};
      return {
        label: coords.label,
        tempC: json.current?.temp_c ?? 0,
        windSpeed: json.current?.wind_kph ?? 0,
        rainProb: Number(day.daily_chance_of_rain ?? 0),
        weatherCode: null,
        conditionText: json.current?.condition?.text || "",
        fetchedAt: Date.now()
      };
    }
  }

  // Default / fallback: Open-Meteo
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
    `&current=temperature_2m,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=2&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  const json = await res.json();

  const current = json.current || {};
  const times = Array.isArray(json.hourly?.time) ? json.hourly.time : [];
  const probs = Array.isArray(json.hourly?.precipitation_probability) ? json.hourly.precipitation_probability : [];
  let startIdx = 0;
  if (current.time && times.length > 0) {
    const currentHourPrefix = String(current.time).slice(0, 13);
    const idx = times.findIndex((tm) => String(tm).startsWith(currentHourPrefix));
    if (idx >= 0) startIdx = idx;
  }
  const nextWindow = probs.slice(startIdx, startIdx + 12).map((n) => Number(n) || 0);
  const hourlyRain = nextWindow.length > 0 ? Math.max(...nextWindow) : 0;

  return {
    label: coords.label,
    tempC: current.temperature_2m,
    windSpeed: current.wind_speed_10m,
    rainProb: hourlyRain,
    weatherCode: Number(current.weather_code ?? 0),
    conditionText: weatherCodeDescription(Number(current.weather_code ?? 0), getLang()),
    fetchedAt: Date.now()
  };
}

async function loadWeather(forceRefresh = false) {
  const coords = await resolveWeatherCoordsAsync();
  const provider = remoteWeatherConfig.provider || "open_meteo";
  const cacheKey = `${WEATHER_CACHE_KEY}_${provider}_${getLang()}_${coords.lat.toFixed(2)}_${coords.lng.toFixed(2)}`;

  if (!forceRefresh) {
    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        renderWeatherData(cached);
        if (Date.now() - cached.fetchedAt < 20 * 60 * 1000) return;
      }
    } catch { /* ignore cache parse error */ }
  }

  try {
    const payload = await fetchWeatherByConfiguredProvider(coords);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(payload));
    } catch { /* ignore storage quota */ }
    renderWeatherData(payload);
  } catch {
    try {
      const fallbackRaw = localStorage.getItem(cacheKey);
      if (fallbackRaw) {
        renderWeatherData(JSON.parse(fallbackRaw));
        return;
      }
    } catch { /* ignore */ }

    const badgeEl = document.getElementById("weather-location-badge");
    const updatedEl = document.getElementById("weather-updated");
    if (badgeEl) badgeEl.textContent = coords.label || DEFAULT_COORDS.label;
    if (updatedEl) updatedEl.textContent = "";

    const contentEl = document.getElementById("weather-content");
    if (contentEl) {
      contentEl.innerHTML = `<p style="color:rgba(255,255,255,0.88);">${getLang() === "hi" ? "मौसम की जानकारी अभी उपलब्ध नहीं है।" : "Weather data is currently unavailable."}</p>`;
    }
  }
}

function renderNewsAndAlerts() {
  const lang = getLang();
  const alertBox = document.getElementById("home-alert-banner");
  const alertTitle = document.getElementById("home-alert-title");
  const alertSummary = document.getElementById("home-alert-summary");
  const newsListEl = document.getElementById("home-news-list");
  if (!newsListEl) return;

  const farmerState = (farmerPrefs.state || "").trim().toLowerCase();
  const visibleNews = newsFeedCache.filter((n) => {
    if (!n.state) return true;
    return !farmerState || n.state.trim().toLowerCase() === farmerState;
  });

  const pinnedAlert = visibleNews.find((n) => n.is_alert === true);
  const alertLinkEl = document.getElementById("home-alert-link");
  if (alertBox && alertTitle && alertSummary) {
    if (pinnedAlert) {
      alertTitle.textContent = lang === "en" ? (pinnedAlert.title_en || pinnedAlert.title_hi) : (pinnedAlert.title_hi || pinnedAlert.title_en);
      alertSummary.textContent = lang === "en" ? (pinnedAlert.summary_en || pinnedAlert.summary_hi || "") : (pinnedAlert.summary_hi || pinnedAlert.summary_en || "");
      if (alertLinkEl) {
        alertLinkEl.innerHTML = isSafeHttpUrl(pinnedAlert.source_url)
          ? `<a href="${escapeAttr(pinnedAlert.source_url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.85rem; font-weight:600;">${lang === "hi" ? "पूरा पढ़ें ↗" : "Read more ↗"}</a>`
          : "";
      }
      alertBox.classList.remove("hidden");
    } else {
      alertBox.classList.add("hidden");
    }
  }

  const regularNews = visibleNews.filter((n) => n.id !== pinnedAlert?.id);
  if (regularNews.length === 0) {
    newsListEl.innerHTML = `<div class="card-compact"><p class="muted">${lang === "hi" ? "अभी कोई नई खबर नहीं है।" : "No news updates right now."}</p></div>`;
    return;
  }

  newsListEl.innerHTML = regularNews
    .map((item) => {
      const title = lang === "en" ? (item.title_en || item.title_hi) : (item.title_hi || item.title_en);
      const summary = lang === "en" ? (item.summary_en || item.summary_hi || "") : (item.summary_hi || item.summary_en || "");
      const thumb = isSafeHttpUrl(item.image_url)
        ? `<img src="${escapeAttr(item.image_url)}" alt="${escapeAttr(title)}" style="width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : "";

      const sourceLink = isSafeHttpUrl(item.source_url)
        ? `<div style="margin-top:6px;"><a href="${escapeAttr(item.source_url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.85rem; font-weight:600;">${lang === "hi" ? "पूरा पढ़ें ↗" : "Read more ↗"}</a></div>`
        : "";

      return `
        <article class="card-compact row" style="align-items:flex-start;">
          ${thumb}
          <div style="flex:1; min-width:0;">
            <div class="row-between" style="gap:8px; flex-wrap:wrap;">
              <strong class="news-card-title">${escapeHtml(title)}</strong>
              ${item.state ? `<span class="badge badge-info">${escapeHtml(item.state)}</span>` : ""}
            </div>
            ${summary ? `<p class="muted news-card-summary" style="margin-top:4px; font-size:0.88rem;">${escapeHtml(summary)}</p>` : ""}
            ${sourceLink}
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadNewsFeed() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.news)) {
    newsFeedCache = snap.news;
    renderNewsAndAlerts();
  }
  if (!hasDb()) return;
  const { data, error } = await db
    .from("news")
    .select("*")
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .limit(20);

  if (!error && Array.isArray(data)) {
    newsFeedCache = data;
    saveFeedSnapshot("news", data);
    renderNewsAndAlerts();
  }
}

function toggleSavedMandi(mandiName) {
  const key = (mandiName || "").trim();
  if (!key) return;
  const set = new Set(savedMandis);
  if (set.has(key)) set.delete(key);
  else set.add(key);
  savedMandis = Array.from(set);
  saveJsonArray(SAVED_MANDIS_KEY, savedMandis);
  renderMandiList();
}

function getMandiRowCropNames(row) {
  if (row.crops && (row.crops.name_hi || row.crops.name_en)) {
    return {
      hi: row.crops.name_hi || row.crops.name_en,
      en: row.crops.name_en || row.crops.name_hi
    };
  }
  const raw = (row.commodity || row.variety || "").trim();
  const matched = raw ? matchCropRecord(raw) : null;
  if (matched) {
    return {
      hi: matched.name_hi || matched.name_en || raw,
      en: matched.name_en || matched.name_hi || raw
    };
  }
  return {
    hi: raw || "फसल",
    en: raw || "Crop"
  };
}

function formatDisplayDate(isoOrRaw) {
  const s = String(isoOrRaw || "").trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return s;
}

function buildWhatsAppShareUrl(row) {
  const lang = getLang();
  const names = getMandiRowCropNames(row);
  const cropName = lang === "en" ? names.en : names.hi;
  const varietyPart =
    row.variety &&
    row.variety.toLowerCase() !== cropName.toLowerCase() &&
    row.variety.toLowerCase() !== (names.en || "").toLowerCase()
      ? ` (${row.variety})`
      : "";
  const distPart = row.district ? ` (${row.district})` : "";
  const datePart = formatDisplayDate(row.price_date);
  const modal = Number(row.modal_price || 0);
  const minP = Number(row.min_price || 0);
  const maxP = Number(row.max_price || 0);

  const text = lang === "en"
    ? `KisanG Mandi Bhav: ${cropName}${varietyPart} at ${row.mandi_name}${distPart} — Modal ₹${modal}/qtl (Min ₹${minP} - Max ₹${maxP})${datePart ? ` on ${datePart}` : ""}.`
    : `KisanG मंडी भाव: ${row.mandi_name}${distPart} में ${cropName}${varietyPart} — मॉडल ₹${modal}/क्विंटल (न्यूनतम ₹${minP} - अधिकतम ₹${maxP})${datePart ? ` [${datePart}]` : ""}।`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function filterByMandiName(mandiName) {
  const clean = (mandiName || "").trim();
  selectedMandiFilter = selectedMandiFilter === clean ? "" : clean;
  const sel = document.getElementById("mandi-filter-select");
  if (sel) sel.value = selectedMandiFilter;
  if (remoteMandiApiConfig.enabled && navigator.onLine) {
    loadMandiFeed();
  } else {
    renderMandiList();
  }
}

function populateMandiFilterSelect() {
  const sel = document.getElementById("mandi-filter-select");
  if (!sel) return;

  const lang = getLang();
  const counts = new Map();
  const meta = new Map();
  mandiFeedCache.forEach((row) => {
    const m = (row.mandi_name || "").trim();
    if (!m) return;
    counts.set(m, (counts.get(m) || 0) + 1);
    if (!meta.has(m)) {
      meta.set(m, {
        district: row.district || "",
        distanceKm: row.distanceKm
      });
    }
  });

  const mandis = Array.from(counts.keys());
  const allLabel = t("mandi.all_mandis", lang);
  sel.innerHTML =
    `<option value="">${escapeHtml(allLabel)} (${mandis.length})</option>` +
    mandis
      .map((m) => {
        const info = meta.get(m) || {};
        const distPart =
          info.distanceKm === 0
            ? (lang === "hi" ? "आपके ज़िले में" : "Your district")
            : typeof info.distanceKm === "number" && Number.isFinite(info.distanceKm)
            ? `~${Math.round(info.distanceKm)} km`
            : info.district;
        const suffix = [
          `${counts.get(m)} ${lang === "hi" ? "फसलें" : "crops"}`,
          distPart
        ]
          .filter(Boolean)
          .join(" · ");
        return `<option value="${escapeAttr(m)}">${escapeHtml(m)} (${escapeHtml(suffix)})</option>`;
      })
      .join("");

  if (selectedMandiFilter && counts.has(selectedMandiFilter)) {
    sel.value = selectedMandiFilter;
  } else {
    selectedMandiFilter = "";
    sel.value = "";
  }
}

function renderMandiList() {
  const listEl = document.getElementById("mandi-list");
  if (!listEl) return;

  const lang = getLang();
  updateHeaderLocationLabel();
  populateMandiFilterSelect();

  const query = (document.getElementById("mandi-search-input")?.value || "").trim().toLowerCase();
  const savedSet = new Set(savedMandis.map((m) => String(m || "").trim()).filter(Boolean));

  const filtered = mandiFeedCache.filter((row) => {
    const mandiClean = (row.mandi_name || "").trim();
    if (mandiOnlySaved && !savedSet.has(mandiClean)) return false;
    if (selectedMandiFilter && mandiClean !== selectedMandiFilter) return false;
    if (!query) return true;
    const names = getMandiRowCropNames(row);
    const cropHi = (names.hi || "").toLowerCase();
    const cropEn = (names.en || "").toLowerCase();
    const commodity = (row.commodity || "").toLowerCase();
    const mandi = mandiClean.toLowerCase();
    const dist = (row.district || "").toLowerCase();
    const st = (row.state || "").toLowerCase();
    const variety = (row.variety || "").toLowerCase();
    return (
      cropHi.includes(query) ||
      cropEn.includes(query) ||
      commodity.includes(query) ||
      mandi.includes(query) ||
      dist.includes(query) ||
      st.includes(query) ||
      variety.includes(query)
    );
  });

  if (filtered.length === 0) {
    const hasFilters = Boolean(query || mandiOnlySaved || selectedMandiFilter);
    const emptyMsg = mandiOnlySaved && !query
      ? t("mandi.empty_saved", lang)
      : query
      ? t("mandi.empty_search", lang)
      : latestMandiApiError || t("mandi.empty", lang);
    listEl.innerHTML = `
      <div class="card-compact stack-sm">
        <p class="muted">${escapeHtml(emptyMsg)}</p>
        ${hasFilters ? `<button type="button" class="btn-outline" data-reset-mandi-filters="1" style="align-self:flex-start;">${escapeHtml(t("mandi.reset_filters", lang))}</button>` : ""}
      </div>
    `;
    return;
  }

  const errorNote = latestMandiApiError
    ? `<div class="card-compact badge-accent" style="border-radius:10px; font-size:0.84rem; padding:8px 12px;">⚠️ ${escapeHtml(latestMandiApiError)}</div>`
    : "";

  listEl.innerHTML = errorNote + filtered
    .map((row) => {
      const names = getMandiRowCropNames(row);
      const cropName = lang === "en" ? names.en : names.hi;
      const showVarietyBadge = row.variety && row.variety.toLowerCase() !== cropName.toLowerCase() && row.variety.toLowerCase() !== (names.en || "").toLowerCase();
      const cropImg = isSafeHttpUrl(row.crops?.image_url)
        ? `<img src="${escapeAttr(row.crops.image_url)}" alt="${escapeAttr(cropName)}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : `<div style="width:52px;height:52px;border-radius:10px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.3rem;flex-shrink:0;">🌾</div>`;

      const diff = Number(row.price_diff || 0);
      const trendHtml =
        diff > 0
          ? `<span class="badge badge-up num">▲ ₹${diff}</span>`
          : diff < 0
          ? `<span class="badge badge-down num">▼ ₹${Math.abs(diff)}</span>`
          : "";

      const mandiClean = (row.mandi_name || "").trim();
      const isStarred = savedSet.has(mandiClean);
      const waUrl = buildWhatsAppShareUrl(row);
      const distBadge =
        row.distanceKm === 0
          ? `<span class="badge badge-up">📍 ${lang === "hi" ? "पास की मंडी" : "Nearest"}</span>`
          : typeof row.distanceKm === "number" && Number.isFinite(row.distanceKm)
          ? `<span class="badge badge-info num">📍 ~${Math.round(row.distanceKm)} km</span>`
          : "";

      return `
        <div class="card-compact stack-sm">
          <div class="row-between" style="align-items:flex-start; gap:10px;">
            <div class="row" style="align-items:flex-start; min-width:0; flex:1;">
              ${cropImg}
              <div style="min-width:0; flex:1;">
                <div class="row" style="flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:1.05rem;">${escapeHtml(cropName)}</strong>
                  ${showVarietyBadge ? `<span class="badge badge-info">${escapeHtml(row.variety)}</span>` : ""}
                  ${trendHtml}
                </div>
                <div class="row" style="flex-wrap:wrap; gap:6px; margin-top:5px;">
                  <button type="button" class="mandi-pill-btn" data-filter-mandi="${escapeAttr(mandiClean)}">${escapeHtml(mandiClean)}</button>
                  ${distBadge}
                </div>
                <div class="muted" style="font-size:0.82rem; margin-top:3px;">
                  ${row.district ? escapeHtml(row.district) : ""}${row.state ? `${row.district ? ", " : ""}${escapeHtml(row.state)}` : ""}
                </div>
              </div>
            </div>

            <button
              type="button"
              class="chip ${isStarred ? "active" : ""}"
              style="min-height:42px; padding:0 12px; flex-shrink:0;"
              data-save-mandi="${escapeAttr(mandiClean)}"
              aria-label="${isStarred ? "Unsave mandi" : "Save mandi"}"
            >
              <span>${isStarred ? "★" : "☆"}</span>
            </button>
          </div>

          <div class="row-between" style="background:var(--bg); padding:10px 12px; border-radius:10px; flex-wrap:wrap; gap:8px;">
            <div>
              <span class="muted" style="font-size:0.8rem;">${t("mandi.modal_price", lang)}</span>
              <div class="num" style="font-size:1.2rem; font-weight:700; color:var(--primary);">₹${Number(row.modal_price)} <span style="font-size:0.8rem; font-weight:400;">${t("mandi.per_quintal", lang)}</span></div>
            </div>
            <div style="text-align:right;">
              <span class="muted" style="font-size:0.8rem;">${t("mandi.min_max", lang)}</span>
              <div class="num" style="font-weight:600;">₹${Number(row.min_price)} – ₹${Number(row.max_price)}</div>
            </div>
          </div>

          <div class="row-between" style="flex-wrap:wrap; gap:8px;">
            <span class="muted" style="font-size:0.8rem;">${escapeHtml(formatDisplayDate(row.price_date || ""))}</span>
            ${
              remoteAppControls.show_whatsapp_share !== false
                ? `<a
                    href="${escapeAttr(waUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-outline"
                    style="min-height:42px; padding:0 14px; font-size:0.9rem; text-decoration:none; display:inline-flex; align-items:center; gap:6px;"
                  >
                    <span>📤</span>
                    <span>${t("mandi.share_wa", lang)}</span>
                  </a>`
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");
}

function pickMandiField(obj, keys) {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== "") {
      return obj[k];
    }
  }
  return "";
}

function parseMandiApiDateToIso(rawDate) {
  if (!rawDate) return "";
  const s = String(rawDate).trim();
  const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymd) {
    return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
  }
  const dmY = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmY) {
    return `${dmY[3]}-${dmY[2].padStart(2, "0")}-${dmY[1].padStart(2, "0")}`;
  }
  const dMonY = s.match(/^(\d{1,2})[\/\- ]([a-zA-Z]{3})[\/\- ](\d{4})$/);
  if (dMonY) {
    const months = { jan:"01", feb:"02", mar:"03", apr:"04", may:"05", jun:"06", jul:"07", aug:"08", sep:"09", oct:"10", nov:"11", dec:"12" };
    const mon = months[dMonY[2].toLowerCase()];
    if (mon) return `${dMonY[3]}-${mon}-${dMonY[1].padStart(2, "0")}`;
  }
  return "";
}

const COMMODITY_HI_EN_MAP = [
  { keys: ["arhar", "tur", "toor", "red gram", "pigeon pea"], hi: "अरहर (तुअर)", en: "Arhar (Tur)" },
  { keys: ["moong", "green gram"], hi: "मूंग", en: "Moong (Green Gram)" },
  { keys: ["urad", "urd", "black gram"], hi: "उड़द", en: "Urad (Black Gram)" },
  { keys: ["masoor", "lentil"], hi: "मसूर", en: "Masoor (Lentil)" },
  { keys: ["bengal gram", "kabuli chana", "chana", "gram"], hi: "चना", en: "Gram (Chana)" },
  { keys: ["moth", "moth bean"], hi: "मोठ", en: "Moth Bean" },
  { keys: ["cowpea", "lobia"], hi: "लोबिया (चवला)", en: "Cowpea (Lobia)" },
  { keys: ["capsicum", "shimla mirch"], hi: "शिमला मिर्च", en: "Capsicum" },
  { keys: ["dry chillies", "red chilli", "chili red"], hi: "लाल मिर्च", en: "Dry Chilli" },
  { keys: ["green chilli", "chilli", "chilly", "chili", "mirch"], hi: "हरी मिर्च", en: "Green Chilli" },
  { keys: ["sweet potato", "shakarkand"], hi: "शकरकंद", en: "Sweet Potato" },
  { keys: ["water melon", "watermelon", "tarbooj"], hi: "तरबूज", en: "Watermelon" },
  { keys: ["musk melon", "muskmelon", "kharbooja"], hi: "खरबूजा", en: "Muskmelon" },
  { keys: ["bottle gourd", "lauki"], hi: "लौकी", en: "Bottle Gourd" },
  { keys: ["bitter gourd", "karela"], hi: "करेला", en: "Bitter Gourd" },
  { keys: ["ridge gourd", "tori", "turai"], hi: "तुरई", en: "Ridge Gourd" },
  { keys: ["sponge gourd", "gilki"], hi: "गिल्की", en: "Sponge Gourd" },
  { keys: ["pointed gourd", "parval", "parwal"], hi: "परवल", en: "Pointed Gourd (Parwal)" },
  { keys: ["ash gourd", "petha"], hi: "पेठा (कद्दू)", en: "Ash Gourd" },
  { keys: ["snake gourd", "chichinda"], hi: "चिचिंडा", en: "Snake Gourd" },
  { keys: ["tinda"], hi: "टिंडा", en: "Tinda" },
  { keys: ["tendli", "kundru", "little gourd"], hi: "कुंदरू", en: "Little Gourd (Kundru)" },
  { keys: ["french beans", "cluster beans", "guar", "beans", "sem"], hi: "फली / ग्वार", en: "Beans" },
  { keys: ["wheat", "lokwan", "sharbati"], hi: "गेहूं", en: "Wheat" },
  { keys: ["paddy", "dhan", "rice", "basmati"], hi: "धान (चावल)", en: "Paddy (Rice)" },
  { keys: ["soyabean", "soybean"], hi: "सोयाबीन", en: "Soybean" },
  { keys: ["mustard", "sarson", "raya", "toriya", "toria", "rai"], hi: "सरसों", en: "Mustard" },
  { keys: ["cotton", "kapas"], hi: "कपास", en: "Cotton" },
  { keys: ["maize", "makka", "corn"], hi: "मक्का", en: "Maize" },
  { keys: ["onion", "pyaz"], hi: "प्याज", en: "Onion" },
  { keys: ["garlic", "lahsun"], hi: "लहसुन", en: "Garlic" },
  { keys: ["potato", "aloo"], hi: "आलू", en: "Potato" },
  { keys: ["tomato", "tamatar"], hi: "टमाटर", en: "Tomato" },
  { keys: ["groundnut", "peanut", "moongphali"], hi: "मूंगफली", en: "Groundnut" },
  { keys: ["sesamum", "sesame", "gingelly", "til"], hi: "तिल", en: "Sesamum (Til)" },
  { keys: ["sunflower", "surajmukhi"], hi: "सूरजमुखी", en: "Sunflower" },
  { keys: ["safflower", "kardi"], hi: "कुसुम (करडी)", en: "Safflower" },
  { keys: ["taramira"], hi: "तारामीरा", en: "Taramira" },
  { keys: ["niger seed", "ramtil"], hi: "रामतिल", en: "Niger Seed" },
  { keys: ["castor", "arandi"], hi: "अरंडी", en: "Castor Seed" },
  { keys: ["linseed", "alsi"], hi: "अलसी", en: "Linseed" },
  { keys: ["jowar", "sorghum"], hi: "ज्वार", en: "Jowar (Sorghum)" },
  { keys: ["bajra", "pearl millet", "cumbu"], hi: "बाजरा", en: "Bajra (Pearl Millet)" },
  { keys: ["barley", "jau"], hi: "जौ", en: "Barley" },
  { keys: ["ragi", "finger millet"], hi: "रागी", en: "Ragi" },
  { keys: ["sugarcane", "ganna"], hi: "गन्ना", en: "Sugarcane" },
  { keys: ["coriander", "dhaniya"], hi: "धनिया", en: "Coriander" },
  { keys: ["turmeric", "haldi"], hi: "हल्दी", en: "Turmeric" },
  { keys: ["dry ginger", "sonth"], hi: "सोंठ (सूखा अदरक)", en: "Dry Ginger" },
  { keys: ["ginger", "adrak"], hi: "अदरक", en: "Ginger" },
  { keys: ["cummin", "cumin", "jeera"], hi: "जीरा", en: "Cumin (Jeera)" },
  { keys: ["isabgol", "psyllium"], hi: "ईसबगोल", en: "Isabgol (Psyllium)" },
  { keys: ["methi", "fenugreek"], hi: "मेथी", en: "Fenugreek (Methi)" },
  { keys: ["ajwain"], hi: "अजवाइन", en: "Ajwain" },
  { keys: ["saunf", "fennel"], hi: "सौंफ", en: "Fennel (Saunf)" },
  { keys: ["black pepper", "kali mirch"], hi: "काली मिर्च", en: "Black Pepper" },
  { keys: ["cardamom", "elaichi"], hi: "इलायची", en: "Cardamom" },
  { keys: ["arecanut", "betelnut", "supari"], hi: "सुपारी", en: "Arecanut" },
  { keys: ["cashewnut", "cashew", "kaju"], hi: "काजू", en: "Cashewnut" },
  { keys: ["copra"], hi: "खोपरा", en: "Copra" },
  { keys: ["makhana", "foxnut"], hi: "मखाना", en: "Makhana (Foxnut)" },
  { keys: ["brinjal", "eggplant", "baingan"], hi: "बैंगन", en: "Brinjal" },
  { keys: ["cauliflower", "phool gobhi"], hi: "फूलगोभी", en: "Cauliflower" },
  { keys: ["cabbage", "patta gobhi"], hi: "पत्तागोभी", en: "Cabbage" },
  { keys: ["bhindi", "ladies finger", "okra"], hi: "भिंडी", en: "Bhindi (Okra)" },
  { keys: ["peas", "matar"], hi: "मटर", en: "Peas" },
  { keys: ["pumpkin", "kaddu"], hi: "कद्दू", en: "Pumpkin" },
  { keys: ["cucumber", "kheera"], hi: "खीरा", en: "Cucumber" },
  { keys: ["carrot", "gajar"], hi: "गाजर", en: "Carrot" },
  { keys: ["radish", "mooli"], hi: "मूली", en: "Radish" },
  { keys: ["turnip", "shalgam"], hi: "शलगम", en: "Turnip" },
  { keys: ["spinach", "palak"], hi: "पालक", en: "Spinach (Palak)" },
  { keys: ["lemon", "lime", "nimbu"], hi: "नींबू", en: "Lemon" },
  { keys: ["banana", "kela"], hi: "केला", en: "Banana" },
  { keys: ["apple", "seb"], hi: "सेब", en: "Apple" },
  { keys: ["mango", "aam"], hi: "आम", en: "Mango" },
  { keys: ["kinnow"], hi: "किन्नू", en: "Kinnow" },
  { keys: ["orange", "santra"], hi: "संतरा", en: "Orange" },
  { keys: ["mosambi", "sweet lime"], hi: "मौसमी", en: "Mosambi" },
  { keys: ["litchi", "lychee"], hi: "लीची", en: "Litchi" },
  { keys: ["papaya", "papita"], hi: "पपीता", en: "Papaya" },
  { keys: ["pomegranate", "anar"], hi: "अनार", en: "Pomegranate" },
  { keys: ["guava", "amrood"], hi: "अमरूद", en: "Guava" },
  { keys: ["grapes", "angoor"], hi: "अंगूर", en: "Grapes" },
  { keys: ["coconut", "nariyal"], hi: "नारियल", en: "Coconut" },
  { keys: ["amla"], hi: "आंवला", en: "Amla" },
  { keys: ["tamarind", "imli"], hi: "इमली", en: "Tamarind" },
  { keys: ["jaggery", "gur"], hi: "गुड़", en: "Jaggery (Gur)" },
  { keys: ["tea"], hi: "चाय", en: "Tea" },
  { keys: ["coffee"], hi: "कॉफ़ी", en: "Coffee" },
  { keys: ["tobacco", "tambaku"], hi: "तम्बाकू", en: "Tobacco" },
  { keys: ["betel", "pan"], hi: "पान", en: "Betel" },
  { keys: ["mahua"], hi: "महुआ", en: "Mahua" },
  { keys: ["drumstick", "sahjan"], hi: "सहजन", en: "Drumstick" },
  { keys: ["yam", "suran", "jimikand"], hi: "सूरन (जिमीकंद)", en: "Yam (Suran)" },
  { keys: ["colocasia", "arvi"], hi: "अरबी", en: "Colocasia (Arbi)" },
  { keys: ["beetroot", "chukandar"], hi: "चुकंदर", en: "Beetroot" },
  { keys: ["jackfruit", "kathal"], hi: "कटहल", en: "Jackfruit" },
  { keys: ["pineapple", "ananas"], hi: "अनानास", en: "Pineapple" },
  { keys: ["chiku", "sapota"], hi: "चीकू", en: "Sapota (Chiku)" },
  { keys: ["ber"], hi: "बेर", en: "Ber" }
];

function matchCropWord(target, key) {
  if (target === key) return true;
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(target);
}

function matchCropRecord(commodityName) {
  const target = (commodityName || "").trim().toLowerCase();
  if (!target) return null;

  if (Array.isArray(cropsFeedCache) && cropsFeedCache.length > 0) {
    const exact = cropsFeedCache.find(
      (c) => (c.name_en || "").toLowerCase() === target || (c.name_hi || "").toLowerCase() === target
    );
    if (exact) return exact;
  }

  for (const entry of COMMODITY_HI_EN_MAP) {
    if (entry.keys.some((k) => matchCropWord(target, k))) {
      const dbMatch = Array.isArray(cropsFeedCache)
        ? cropsFeedCache.find((c) => {
            const en = (c.name_en || "").toLowerCase();
            return en === entry.en.toLowerCase() || entry.keys.some((k) => en === k);
          })
        : null;
      return dbMatch || { name_hi: entry.hi, name_en: entry.en, image_url: null };
    }
  }

  if (Array.isArray(cropsFeedCache) && cropsFeedCache.length > 0) {
    const partial = cropsFeedCache.find((c) => {
      const en = (c.name_en || "").toLowerCase();
      return en && matchCropWord(target, en);
    });
    if (partial) return partial;
  }

  const builtIn = CROP_OPTIONS.find(
    (c) => c.en.toLowerCase() === target || c.hi.toLowerCase() === target || matchCropWord(target, c.key)
  );
  return builtIn ? { name_hi: builtIn.hi, name_en: builtIn.en, image_url: null } : null;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function resolveDistrictCoordsCached(districtName, stateName = "", allowNetwork = false) {
  const clean = (districtName || "").replace(/\s*\(.*?\)\s*/g, "").trim();
  const cleanState = (stateName || "").trim();
  if (!clean) return null;

  const builtInKey = Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === clean.toLowerCase());
  if (builtInKey && !cleanState) return DISTRICT_COORDS[builtInKey];

  const compositeKey = `${clean.toLowerCase()}|${cleanState.toLowerCase()}`;
  try {
    const geoCache = JSON.parse(localStorage.getItem(GEOCODE_CACHE_KEY) || "{}");
    const hitCached = geoCache[compositeKey] || (!cleanState ? geoCache[clean] : null);
    if (hitCached) return hitCached;

    if (builtInKey && DISTRICT_COORDS[builtInKey]) {
      return DISTRICT_COORDS[builtInKey];
    }

    if (allowNetwork && navigator.onLine) {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=5&countryCode=IN`;
      const res = await fetch(geoUrl);
      if (res.ok) {
        const json = await res.json();
        const results = Array.isArray(json?.results) ? json.results : [];
        const matched = cleanState
          ? results.find((r) => (r.admin1 || "").toLowerCase().includes(cleanState.toLowerCase()) || cleanState.toLowerCase().includes((r.admin1 || "").toLowerCase())) || results[0]
          : results[0];
        if (matched && typeof matched.latitude === "number" && typeof matched.longitude === "number") {
          const val = { lat: matched.latitude, lng: matched.longitude };
          geoCache[compositeKey] = val;
          try {
            localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(geoCache));
          } catch { /* ignore */ }
          return val;
        }
      }
    }
  } catch {
    // ignore geocode cache errors
  }
  return builtInKey ? DISTRICT_COORDS[builtInKey] : null;
}

function parseCleanMandiNumber(raw, fallback = 0) {
  if (raw === undefined || raw === null || raw === "") return fallback;
  const cleaned = String(raw).replace(/,/g, "").trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function mapRawMandiRecord(r, idx, defaultState = "") {
  const commodity = String(pickMandiField(r, ["commodity", "Commodity", "crop", "crop_name"]) || "Crop").trim();
  const modal = parseCleanMandiNumber(pickMandiField(r, ["modal_price", "Modal_Price", "modal_x0020_price", "modal"]), 0);
  const minP = parseCleanMandiNumber(pickMandiField(r, ["min_price", "Min_Price", "min_x0020_price", "min"]), modal);
  const maxP = parseCleanMandiNumber(pickMandiField(r, ["max_price", "Max_Price", "max_x0020_price", "max"]), modal);
  const market = String(pickMandiField(r, ["market", "Market", "mandi_name", "mandi"]) || "Mandi").trim();
  const district = String(pickMandiField(r, ["district", "District"]) || "").trim();
  const state = String(pickMandiField(r, ["state", "State"]) || defaultState || "").trim();
  const variety = String(pickMandiField(r, ["variety", "Variety"]) || "").trim();
  const arrivalDate = pickMandiField(r, ["arrival_date", "Arrival_Date", "price_date", "date"]);
  const matchedCrop = matchCropRecord(commodity);

  return {
    id: `live-${idx}-${market}-${commodity}`,
    commodity,
    crops: matchedCrop,
    mandi_name: market,
    district,
    state,
    variety: variety || null,
    min_price: minP,
    max_price: maxP,
    modal_price: modal,
    price_diff: parseCleanMandiNumber(r.price_diff, 0),
    price_date: parseMandiApiDateToIso(arrivalDate),
    isLiveApi: true
  };
}

async function queryDataGovMandi(cfg, limit, stateFilter, districtFilter, marketFilter = "", offset = 0) {
  const params = new URLSearchParams({
    "api-key": cfg.api_key,
    format: "json",
    limit: String(limit)
  });
  if (offset > 0) params.set("offset", String(offset));
  if (stateFilter) params.set("filters[state]", stateFilter);
  if (districtFilter) params.set("filters[district]", districtFilter);
  if (marketFilter) params.set("filters[market]", marketFilter);
  if (cfg.commodity) params.set("filters[commodity]", cfg.commodity);

  const url = `https://api.data.gov.in/resource/${encodeURIComponent(cfg.resource)}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Mandi API HTTP ${res.status}`);
  }
  const json = await res.json();
  return Array.isArray(json.records) ? json.records : [];
}

async function fetchLiveMandiApiRecords() {
  latestMandiApiError = "";
  const cfg = remoteMandiApiConfig;
  if (!cfg.enabled || !navigator.onLine || !cfg.resource) return [];

  const desiredLimit = Math.min(200, Math.max(20, Number(cfg.limit || 100)));
  const pageLimit = Math.min(100, desiredLimit);
  const farmerState = (farmerPrefs.state || "").trim();
  const farmerDistrict = (farmerPrefs.district || "").trim();
  const cleanDistrict = farmerDistrict.replace(/\s*\(.*?\)\s*/g, "").trim();

  try {
    if (cfg.provider === "datagovin") {
      if (!cfg.api_key) return [];
      const collected = [];
      const seen = new Set();
      const pushUnique = (rawList, fallbackState) => {
        rawList.forEach((r) => {
          const mapped = mapRawMandiRecord(r, collected.length, fallbackState);
          const normCrop = (mapped.crops?.name_en || mapped.commodity || "").toLowerCase();
          const k = `${normCrop}|${(mapped.variety || "").toLowerCase()}|${mapped.mandi_name.toLowerCase()}|${mapped.price_date}`;
          if (!seen.has(k)) {
            seen.add(k);
            collected.push(mapped);
          }
        });
      };

      const stateCandidates = DATA_GOV_STATE_ALIASES[farmerState.toLowerCase()] || (farmerState ? [farmerState] : [""]);
      const districtAliases = [];
      if (cleanDistrict) {
        districtAliases.push(cleanDistrict);
        const mappedAlias = DISTRICT_ALIASES[cleanDistrict.toLowerCase()];
        if (mappedAlias && !districtAliases.includes(mappedAlias.replace(/\s*\(.*?\)\s*/g, "").trim())) {
          districtAliases.push(mappedAlias.replace(/\s*\(.*?\)\s*/g, "").trim());
        }
        const parenMatch = farmerDistrict.match(/\(([^)]+)\)/);
        if (parenMatch && parenMatch[1]) districtAliases.push(parenMatch[1].trim());
      }

      // If farmer selected a specific mandi, fetch ALL crops listed by that mandi
      if (selectedMandiFilter) {
        const marketRows = await queryDataGovMandi(cfg, pageLimit, stateCandidates[0] || "", "", selectedMandiFilter);
        pushUnique(marketRows, farmerState);
      }

      // Tier 1: Exact farmer district (+ state aliases)
      for (const dTry of districtAliases) {
        const distRows = await queryDataGovMandi(cfg, pageLimit, stateCandidates[0] || "", dTry);
        if (distRows.length > 0) {
          pushUnique(distRows, farmerState);
          break;
        }
      }

      // Tier 2: Neighboring mandis in farmer's state (or admin state) with optional second page if desiredLimit > 100
      const targetState = stateCandidates[0] || (cfg.state || "").trim();
      if (collected.length < desiredLimit && targetState) {
        const stateRows = await queryDataGovMandi(cfg, pageLimit, targetState, "", "", 0);
        pushUnique(stateRows, targetState);
        if (desiredLimit > 100 && stateRows.length === pageLimit && collected.length < desiredLimit) {
          const page2 = await queryDataGovMandi(cfg, Math.min(100, desiredLimit - pageLimit), targetState, "", "", pageLimit);
          pushUnique(page2, targetState);
        }
      }

      // Tier 3: Fallback unfiltered feed if neither district nor state returned rows
      if (collected.length === 0) {
        const fallbackRows = await queryDataGovMandi(cfg, pageLimit, cfg.state || "", "");
        pushUnique(fallbackRows, cfg.state || "");
      }

      return collected;
    }

    if (!isSafeHttpUrl(cfg.resource)) return [];
    const headers = {};
    if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
    const res = await fetch(cfg.resource, { headers });
    if (!res.ok) {
      throw new Error(`Mandi API HTTP ${res.status}`);
    }
    const json = await res.json();
    const rows = Array.isArray(json)
      ? json
      : Array.isArray(json.records)
      ? json.records
      : Array.isArray(json.data)
      ? json.data
      : [];

    return rows.slice(0, desiredLimit).map((r, idx) => mapRawMandiRecord(r, idx, cfg.state || ""));
  } catch (err) {
    console.warn("Live mandi fetch failed:", err);
    latestMandiApiError =
      getLang() === "hi"
        ? "लाइव मंडी API से अभी डेटा नहीं मिला — सहेजे गए / डेटाबेस भाव दिख रहे हैं।"
        : "Live mandi feed unavailable right now — showing stored rates.";
    return [];
  }
}

async function loadMandiFeed() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.mandi) && mandiFeedCache.length === 0) {
    mandiFeedCache = snap.mandi;
    renderMandiList();
  }

  // Ensure GPS-only users get state/district resolved before querying nearest mandis
  if (
    typeof farmerPrefs.lat === "number" &&
    typeof farmerPrefs.lng === "number" &&
    (!farmerPrefs.state || !farmerPrefs.district) &&
    navigator.onLine
  ) {
    const geo = await reverseGeocodeLocation(farmerPrefs.lat, farmerPrefs.lng);
    if (geo && (geo.state || geo.district)) {
      if (geo.state && !farmerPrefs.state) farmerPrefs.state = geo.state;
      if (geo.district && !farmerPrefs.district) farmerPrefs.district = geo.district;
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
    }
  }

  const dbPromise = hasDb()
    ? db
        .from("mandi_prices")
        .select("*, crops(name_hi, name_en, image_url)")
        .order("price_date", { ascending: false })
        .order("updated_at", { ascending: false })
        .limit(60)
    : Promise.resolve({ data: null, error: null });

  const [dbRes, liveRows, farmerCoords] = await Promise.all([
    dbPromise,
    fetchLiveMandiApiRecords(),
    resolveWeatherCoordsAsync()
  ]);

  const dbRows = !dbRes.error && Array.isArray(dbRes.data) ? dbRes.data : [];
  const normalizeMandiDedupKey = (r, isLive) => {
    const names = getMandiRowCropNames(r);
    const cropKey = (names.en || r.commodity || "").toLowerCase();
    let v = (r.variety || "").trim();
    const paren = v.match(/^[^()]+\(([^()]+)\)$/);
    if (!isLive && paren) v = paren[1].trim();
    return `${cropKey}|${v.toLowerCase()}|${(r.mandi_name || "").trim().toLowerCase()}|${r.price_date || ""}`;
  };

  const merged = [...dbRows];
  const seenKeys = new Set(dbRows.map((r) => normalizeMandiDedupKey(r, false)));

  liveRows.forEach((lr) => {
    const key = normalizeMandiDedupKey(lr, true);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(lr);
    }
  });

  // Compute distance from farmer location for nearest-mandi sorting
  const fState = (farmerPrefs.state || "").trim().toLowerCase();
  const fDist = (farmerPrefs.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
  const canUseCoords = Boolean(farmerCoords && !farmerCoords.isFallback);
  const hasExplicitLocation = Boolean(fState || fDist || canUseCoords);

  if (hasExplicitLocation && merged.length > 0) {
    // Geocode uncached districts in the current batch so neighboring mandis sort by km
    const uniqueDistricts = [];
    const seenDist = new Set();
    for (const row of merged) {
      const d = (row.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").trim();
      const s = (row.state || "").trim();
      const dk = `${d.toLowerCase()}|${s.toLowerCase()}`;
      if (d && !seenDist.has(dk)) {
        seenDist.add(dk);
        uniqueDistricts.push({ district: d, state: s, key: dk });
      }
    }

    let networkLookups = 0;
    const coordsByDistrict = {};
    if (canUseCoords) {
      for (const item of uniqueDistricts) {
        const cached = await resolveDistrictCoordsCached(item.district, item.state, false);
        if (cached) {
          coordsByDistrict[item.key] = cached;
          coordsByDistrict[item.district.toLowerCase()] = cached;
        } else if (networkLookups < 12 && navigator.onLine) {
          networkLookups++;
          const fetched = await resolveDistrictCoordsCached(item.district, item.state, true);
          if (fetched) {
            coordsByDistrict[item.key] = fetched;
            coordsByDistrict[item.district.toLowerCase()] = fetched;
          }
        }
      }
    }

    merged.forEach((row) => {
      const rDist = (row.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
      const rState = (row.state || "").trim().toLowerCase();
      const sameState = !fState || !rState || rState === fState;
      const distAlias = (DISTRICT_ALIASES[fDist] || "").replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
      const exactDistMatch = Boolean(fDist && rDist && sameState && (rDist === fDist || (distAlias && rDist === distAlias)));

      const dKey = `${rDist}|${rState}`;
      const rowCoords = coordsByDistrict[dKey] || coordsByDistrict[rDist];

      if (exactDistMatch) {
        row.distanceKm = 0;
      } else if (canUseCoords && rowCoords) {
        row.distanceKm = haversineKm(
          farmerCoords.lat,
          farmerCoords.lng,
          rowCoords.lat,
          rowCoords.lng
        );
      } else {
        row.distanceKm = Infinity;
      }
    });

    merged.sort((a, b) => {
      const dA = Number.isFinite(a.distanceKm) ? a.distanceKm : 999999;
      const dB = Number.isFinite(b.distanceKm) ? b.distanceKm : 999999;
      if (Math.abs(dA - dB) > 1) return dA - dB;
      const sA = fState && (a.state || "").trim().toLowerCase() === fState ? 1 : 0;
      const sB = fState && (b.state || "").trim().toLowerCase() === fState ? 1 : 0;
      if (sA !== sB) return sB - sA;
      return String(b.price_date || "").localeCompare(String(a.price_date || ""));
    });
  }

  if (merged.length > 0 || (navigator.onLine && !dbRes.error && !latestMandiApiError && !remoteMandiApiConfig.enabled)) {
    lastMandiFetchAt = Date.now();
    mandiFeedCache = merged;
    saveFeedSnapshot("mandi", merged);
    renderMandiList();
  } else {
    renderMandiList();
  }
}

function openSchemeSheet(schemeId) {
  const scheme = schemesFeedCache.find((s) => s.id === schemeId);
  const backdrop = document.getElementById("scheme-modal-backdrop");
  if (!scheme || !backdrop) return;
  activeModalSchemeId = schemeId;

  const lang = getLang();
  const title = lang === "en" ? (scheme.title_en || scheme.title_hi) : (scheme.title_hi || scheme.title_en);
  const summary = lang === "en" ? (scheme.summary_en || scheme.summary_hi || "") : (scheme.summary_hi || scheme.summary_en || "");
  const docs = lang === "en"
    ? (scheme.documents_en && scheme.documents_en.length ? scheme.documents_en : scheme.documents_hi || [])
    : (scheme.documents_hi && scheme.documents_hi.length ? scheme.documents_hi : scheme.documents_en || []);

  document.getElementById("scheme-modal-title").textContent = title;
  document.getElementById("scheme-modal-summary").textContent = summary;

  const docsBox = document.getElementById("scheme-modal-docs");
  const docsList = document.getElementById("scheme-modal-docs-list");
  if (docs.length > 0 && docsBox && docsList) {
    docsList.innerHTML = docs.map((d) => `<li>${escapeHtml(d)}</li>`).join("");
    docsBox.classList.remove("hidden");
  } else if (docsBox) {
    docsBox.classList.add("hidden");
  }

  const links = schemeLinksBySchemeId[scheme.id] || [];
  const linksContainer = document.getElementById("scheme-modal-links");
  if (linksContainer) {
    if (links.length === 0) {
      linksContainer.innerHTML = `<p class="muted">${lang === "hi" ? "इस योजना के लिए अभी पोर्टल लिंक नहीं जोड़ा गया है।" : "No portal links attached to this scheme yet."}</p>`;
    } else {
      linksContainer.innerHTML = links
        .filter((lnk) => isSafeHttpUrl(lnk.url))
        .map((lnk) => {
          const label = lang === "en" ? (lnk.label_en || lnk.label_hi) : (lnk.label_hi || lnk.label_en);
          const btnClass = lnk.btn_style === "accent" ? "btn-accent" : lnk.btn_style === "outline" ? "btn-outline" : "";
          return `
            <a
              href="${escapeAttr(lnk.url)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn ${btnClass}"
              style="width:100%; text-decoration:none;"
            >
              <span>${escapeHtml(label)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          `;
        })
        .join("");
      if (!linksContainer.innerHTML) {
        linksContainer.innerHTML = `<p class="muted">${lang === "hi" ? "कोई मान्य पोर्टल लिंक उपलब्ध नहीं है।" : "No valid portal links available."}</p>`;
      }
    }
  }

  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  syncBodyScrollLock();
}

function closeSchemeSheet() {
  activeModalSchemeId = null;
  const backdrop = document.getElementById("scheme-modal-backdrop");
  if (backdrop) {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }
  syncBodyScrollLock();
}

function renderSchemesList() {
  const listEl = document.getElementById("schemes-list");
  const stateBarEl = document.getElementById("schemes-state-bar");
  const stateNoteEl = document.getElementById("schemes-state-note");
  const allStatesBtn = document.getElementById("schemes-all-states-btn");
  if (!listEl) return;

  const lang = getLang();
  const farmerState = (farmerPrefs.state || "").trim();

  if (stateBarEl && stateNoteEl) {
    if (activeSchemeLevel === "state" && farmerState) {
      stateNoteEl.textContent = showAllStatesSchemes
        ? (lang === "hi" ? "सभी राज्यों की योजनाएं दिख रही हैं।" : "Showing schemes for all states.")
        : (lang === "hi" ? `राज्य: ${farmerState} की योजनाएं दिख रही हैं।` : `Showing schemes for ${farmerState}.`);
      if (allStatesBtn) {
        allStatesBtn.classList.toggle("active", showAllStatesSchemes);
        allStatesBtn.textContent = showAllStatesSchemes
          ? (lang === "hi" ? `केवल ${farmerState}` : `Only ${farmerState}`)
          : t("schemes.show_all_states", lang);
      }
      stateBarEl.classList.remove("hidden");
    } else {
      stateBarEl.classList.add("hidden");
    }
  }

  const filtered = schemesFeedCache.filter((s) => {
    if (s.level !== activeSchemeLevel) return false;
    if (activeSchemeLevel === "state" && farmerState && !showAllStatesSchemes) {
      const states = Array.isArray(s.states) ? s.states : [];
      if (states.length > 0) {
        return states.some((st) => st.trim().toLowerCase() === farmerState.toLowerCase());
      }
    }
    return true;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="card-compact"><p class="muted">${t("schemes.empty", lang)}</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((s) => {
      const title = lang === "en" ? (s.title_en || s.title_hi) : (s.title_hi || s.title_en);
      const summary = lang === "en" ? (s.summary_en || s.summary_hi || "") : (s.summary_hi || s.summary_en || "");
      const linkCount = (schemeLinksBySchemeId[s.id] || []).length;
      const statusBadge =
        s.status === "active"
          ? `<span class="badge badge-up">${escapeHtml(t("common.active", lang))}</span>`
          : `<span class="badge badge-accent">${escapeHtml(s.status)}</span>`;

      return `
        <div class="card-compact stack-sm">
          <div class="row-between" style="gap:8px; flex-wrap:wrap;">
            <strong>${escapeHtml(title)}</strong>
            ${statusBadge}
          </div>
          ${summary ? `<p class="muted" style="font-size:0.9rem;">${escapeHtml(summary)}</p>` : ""}
          <div class="row-between" style="flex-wrap:wrap; gap:8px;">
            <span class="muted" style="font-size:0.82rem;">${linkCount} ${lang === "hi" ? "पोर्टल विकल्प" : "portal option(s)"}</span>
            <button type="button" style="min-height:44px; padding:0 16px; font-size:0.92rem;" data-open-scheme="${escapeAttr(s.id)}">
              ${lang === "hi" ? "पोर्टल व विकल्प खोलें" : "Open Portals"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadSchemesAndLinks() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.schemes)) {
    schemesFeedCache = snap.schemes;
    schemeLinksBySchemeId = snap.schemeLinksBySchemeId || {};
    renderSchemesList();
  }
  if (!hasDb()) return;
  const [schemesRes, linksRes] = await Promise.all([
    db.from("schemes").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.from("scheme_links").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true })
  ]);

  if (!schemesRes.error && Array.isArray(schemesRes.data)) {
    schemesFeedCache = schemesRes.data;
    saveFeedSnapshot("schemes", schemesRes.data);
  }

  if (!linksRes.error && Array.isArray(linksRes.data)) {
    schemeLinksBySchemeId = {};
    linksRes.data.forEach((lnk) => {
      if (!schemeLinksBySchemeId[lnk.scheme_id]) {
        schemeLinksBySchemeId[lnk.scheme_id] = [];
      }
      schemeLinksBySchemeId[lnk.scheme_id].push(lnk);
    });
    saveFeedSnapshot("schemeLinksBySchemeId", schemeLinksBySchemeId);
  }

  renderSchemesList();
}

const notifyInFlightIds = new Set();

function isValidYouTubeVideoId(id) {
  return /^[A-Za-z0-9_-]{6,20}$/.test(String(id || "").trim());
}

function playEmbeddedVideo(containerId, youtubeId, title) {
  const host = document.getElementById(containerId);
  const cleanId = String(youtubeId || "").trim();
  if (!host || !isValidYouTubeVideoId(cleanId)) return;
  host.innerHTML = `
    <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:10px;">
      <iframe
        src="https://www.youtube-nocookie.com/embed/${escapeAttr(cleanId)}?autoplay=1"
        title="${escapeAttr(title)}"
        style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    </div>
  `;
}

function renderVideosList() {
  const listEl = document.getElementById("videos-list");
  if (!listEl) return;

  const lang = getLang();
  const validVideos = videosFeedCache.filter((v) => isValidYouTubeVideoId(v.youtube_video_id));
  if (validVideos.length === 0) {
    listEl.innerHTML = `<div class="card-compact"><p class="muted">${lang === "hi" ? "अभी कोई वीडियो उपलब्ध नहीं है।" : "No farming videos available right now."}</p></div>`;
    return;
  }

  listEl.innerHTML = validVideos
    .map((v, idx) => {
      const title = lang === "en" ? (v.title_en || v.title_hi) : (v.title_hi || v.title_en);
      const idSlug = String(v.id ?? idx).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 8) || String(idx);
      const cleanYtId = String(v.youtube_video_id).trim();
      const playerId = `yt-player-${idx}-${idSlug}`;
      const thumbUrl = `https://img.youtube.com/vi/${escapeAttr(cleanYtId)}/hqdefault.jpg`;

      return `
        <div class="card-compact stack-sm">
          <div id="${playerId}">
            <button
              type="button"
              data-play-video="1"
              data-container-id="${escapeAttr(playerId)}"
              data-yt-id="${escapeAttr(cleanYtId)}"
              data-video-title="${escapeAttr(title)}"
              style="all:unset; cursor:pointer; display:block; width:100%; position:relative; min-height:48px;"
            >
              <img
                src="${thumbUrl}"
                alt="${escapeAttr(title)}"
                style="width:100%; max-height:220px; object-fit:cover; border-radius:10px; border:1px solid var(--border); display:block; background:var(--bg);"
                onerror="this.style.minHeight='160px'; this.alt='Video';"
              />
              <span class="badge badge-accent" style="position:absolute; bottom:10px; left:10px;">
                ▶ ${t("videos.tap_to_play", lang)}
              </span>
            </button>
          </div>
          <strong>${escapeHtml(title)}</strong>
        </div>
      `;
    })
    .join("");
}

function isProductNotified(productId) {
  return localNotifiedProducts.has(productId) || remoteNotifiedProducts.has(productId);
}

async function toggleNotifyMe(productId, triggerBtn = null) {
  if (!productId || notifyInFlightIds.has(productId)) return;
  const already = isProductNotified(productId);
  const nextState = !already;
  const prevLocal = localNotifiedProducts.has(productId);
  const prevRemote = remoteNotifiedProducts.has(productId);
  const prevCount = Number(productInterestCounts[productId] || 0);

  notifyInFlightIds.add(productId);
  if (triggerBtn) triggerBtn.disabled = true;

  if (nextState) localNotifiedProducts.add(productId);
  else localNotifiedProducts.delete(productId);
  productInterestCounts[productId] = Math.max(0, prevCount + (nextState ? 1 : -1));
  saveJsonArray(LOCAL_NOTIFY_KEY, Array.from(localNotifiedProducts));
  renderProductsList();

  try {
    if (currentSession && currentSession.user && hasDb()) {
      let dbError = null;
      if (nextState) {
        const res = await db.from("product_interest").upsert(
          { product_id: productId, user_id: currentSession.user.id },
          { onConflict: "product_id,user_id" }
        );
        dbError = res?.error || null;
        if (!dbError) remoteNotifiedProducts.add(productId);
      } else {
        const res = await db
          .from("product_interest")
          .delete()
          .eq("product_id", productId)
          .eq("user_id", currentSession.user.id);
        dbError = res?.error || null;
        if (!dbError) remoteNotifiedProducts.delete(productId);
      }
      if (dbError) {
        if (prevLocal) localNotifiedProducts.add(productId);
        else localNotifiedProducts.delete(productId);
        if (prevRemote) remoteNotifiedProducts.add(productId);
        else remoteNotifiedProducts.delete(productId);
        productInterestCounts[productId] = prevCount;
        saveJsonArray(LOCAL_NOTIFY_KEY, Array.from(localNotifiedProducts));
      }
    }
  } finally {
    notifyInFlightIds.delete(productId);
    renderProductsList();
  }
}

function renderProductsList() {
  const listEl = document.getElementById("products-list");
  if (!listEl) return;

  const lang = getLang();
  if (productsFeedCache.length === 0) {
    listEl.innerHTML = `<div class="card-compact"><p class="muted">${lang === "hi" ? "जल्द ही नए उत्पाद जोड़े जाएंगे।" : "New products coming soon."}</p></div>`;
    return;
  }

  listEl.innerHTML = productsFeedCache
    .map((p) => {
      const name = lang === "en" ? (p.name_en || p.name_hi) : (p.name_hi || p.name_en);
      const desc = lang === "en" ? (p.description_en || p.description_hi || "") : (p.description_hi || p.description_en || "");
      const notified = isProductNotified(p.id);
      const count = productInterestCounts[p.id] || 0;

      const imgHtml = isSafeHttpUrl(p.image_url)
        ? `<img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(name)}" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : `<div style="width:64px;height:64px;border-radius:10px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.5rem;flex-shrink:0;">📦</div>`;

      return `
        <div class="card-compact stack-sm">
          <div class="row" style="align-items:flex-start; min-width:0;">
            ${imgHtml}
            <div style="flex:1; min-width:0;">
              <div class="row-between" style="gap:8px; flex-wrap:wrap;">
                <strong>${escapeHtml(name)}</strong>
                <span class="badge badge-accent">${escapeHtml(p.expected_launch || t("products.coming_soon", lang))}</span>
              </div>
              ${desc ? `<p class="muted" style="margin-top:4px; font-size:0.9rem;">${escapeHtml(desc)}</p>` : ""}
            </div>
          </div>

          <div class="row-between" style="flex-wrap:wrap; gap:8px;">
            <span class="muted num" style="font-size:0.82rem;">${count} ${lang === "hi" ? "किसान जुड़े" : "interested"}</span>
            <button
              type="button"
              class="${notified ? "btn-outline" : ""}"
              style="min-height:44px; padding:0 16px; font-size:0.92rem;"
              data-notify-product="${escapeAttr(p.id)}"
            >
              ${notified ? `✓ ${t("products.notified", lang)}` : `🔔 ${t("products.notify_me", lang)}`}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadCropsFeed() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.crops)) {
    cropsFeedCache = snap.crops;
    renderCropChips();
  }
  if (!hasDb()) return;
  const { data, error } = await db
    .from("crops")
    .select("*")
    .eq("is_active", true)
    .order("name_en", { ascending: true });

  if (!error && Array.isArray(data)) {
    cropsFeedCache = data;
    saveFeedSnapshot("crops", data);
    renderCropChips();
  }
}

async function loadVideosAndProducts() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.videos)) {
    videosFeedCache = snap.videos;
    renderVideosList();
  }
  if (Array.isArray(snap.products)) {
    productsFeedCache = snap.products;
    productInterestCounts = snap.productInterestCounts || {};
    renderProductsList();
  }
  if (!hasDb()) return;

  const [vidRes, prodRes, rpcRes, ownIntRes] = await Promise.all([
    db.from("videos").select("*").eq("is_published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.rpc("get_product_interest_counts"),
    currentSession?.user?.id
      ? db.from("product_interest").select("product_id").eq("user_id", currentSession.user.id)
      : Promise.resolve({ data: [], error: null })
  ]);

  if (!vidRes.error && Array.isArray(vidRes.data)) {
    videosFeedCache = vidRes.data;
    saveFeedSnapshot("videos", vidRes.data);
    renderVideosList();
  }

  productInterestCounts = {};
  if (!rpcRes.error && Array.isArray(rpcRes.data)) {
    rpcRes.data.forEach((row) => {
      productInterestCounts[row.product_id] = Number(row.interest_count || 0);
    });
  } else {
    // Fallback if get_product_interest_counts RPC hasn't been created yet
    const { data: fallbackInt } = await db.from("product_interest").select("product_id, user_id");
    (fallbackInt || []).forEach((row) => {
      productInterestCounts[row.product_id] = (productInterestCounts[row.product_id] || 0) + 1;
    });
  }

  remoteNotifiedProducts = new Set();
  if (!ownIntRes.error && Array.isArray(ownIntRes.data)) {
    ownIntRes.data.forEach((row) => remoteNotifiedProducts.add(row.product_id));
  }

  saveFeedSnapshot("productInterestCounts", productInterestCounts);

  if (!prodRes.error && Array.isArray(prodRes.data)) {
    productsFeedCache = prodRes.data;
    saveFeedSnapshot("products", prodRes.data);
    renderProductsList();
  }
}

function applyAppSettingsToUI() {
  const lang = getLang();

  // Maintenance / Broadcast Banner
  const maintBanner = document.getElementById("maintenance-banner");
  if (maintBanner) {
    const maintMsg =
      lang === "en"
        ? (remoteAppControls.maintenance_msg_en || remoteAppControls.maintenance_msg_hi)
        : (remoteAppControls.maintenance_msg_hi || remoteAppControls.maintenance_msg_en);
    if (remoteAppControls.maintenance_mode && maintMsg) {
      maintBanner.textContent = `⚠️ ${maintMsg}`;
      maintBanner.classList.remove("hidden");
    } else {
      maintBanner.classList.add("hidden");
    }
  }

  // Feature toggles
  const showProducts = remoteAppControls.show_products !== false;
  const showEligibility = remoteAppControls.show_eligibility !== false;
  const showVideos = remoteAppControls.show_videos !== false;

  document.getElementById("products-section")?.classList.toggle("hidden", !showProducts);
  document.getElementById("open-products-tile-btn")?.classList.toggle("hidden", !showProducts);
  document.getElementById("eligibility-checker-card")?.classList.toggle("hidden", !showEligibility);
  document.getElementById("open-eligibility-btn")?.classList.toggle("hidden", !showEligibility);
  if (!showEligibility) {
    document.getElementById("eligibility-result")?.classList.add("hidden");
  }
  document.getElementById("videos-list")?.parentElement?.classList.toggle("hidden", !showVideos);
  document.getElementById("videos-divider")?.classList.toggle("hidden", !showVideos || !showProducts);

  // Support card
  const supportCard = document.getElementById("support-help-card");
  const supportRow = document.getElementById("support-links-row");
  if (supportCard && supportRow) {
    const rawPhone = (remoteAppControls.support_phone || "").trim();
    const safeTelHref = rawPhone.replace(/[^0-9+]/g, "");
    const waDigits = (remoteAppControls.support_whatsapp || "").replace(/\D/g, "");
    const buttons = [];
    if (safeTelHref) {
      buttons.push(
        `<a href="tel:${escapeAttr(safeTelHref)}" class="btn btn-outline" style="flex:1; min-width:140px; text-decoration:none;">📞 ${escapeHtml(rawPhone)}</a>`
      );
    }
    if (waDigits) {
      buttons.push(
        `<a href="https://wa.me/${escapeAttr(waDigits)}" target="_blank" rel="noopener noreferrer" class="btn" style="flex:1; min-width:140px; text-decoration:none;">💬 WhatsApp</a>`
      );
    }
    if (buttons.length > 0) {
      supportRow.innerHTML = buttons.join("");
      supportCard.classList.remove("hidden");
    } else {
      supportCard.classList.add("hidden");
    }
  }

  // AI Chatbot & Voice Controls
  const aiFab = document.getElementById("ai-fab-btn");
  const aiMic = document.getElementById("ai-mic-btn");
  const aiTitle = document.getElementById("ai-drawer-title");
  if (aiFab) aiFab.classList.toggle("hidden", remoteChatbotConfig.enabled === false);
  if (aiMic) aiMic.classList.toggle("hidden", remoteChatbotConfig.voice_enabled === false);
  if (aiTitle) {
    const customTitle = lang === "en" ? remoteChatbotConfig.bot_name_en : remoteChatbotConfig.bot_name_hi;
    if (customTitle) aiTitle.textContent = customTitle;
  }
}

async function loadPublicAppSettings() {
  const snap = loadFeedsSnapshot();
  if (snap.publicSettings) {
    if (snap.publicSettings.chatbot_public) remoteChatbotConfig = { ...remoteChatbotConfig, ...snap.publicSettings.chatbot_public };
    if (snap.publicSettings.weather_public) remoteWeatherConfig = { ...remoteWeatherConfig, ...snap.publicSettings.weather_public };
    if (snap.publicSettings.app_controls) remoteAppControls = { ...remoteAppControls, ...snap.publicSettings.app_controls };
    if (snap.publicSettings.mandi_api_public) remoteMandiApiConfig = { ...remoteMandiApiConfig, ...snap.publicSettings.mandi_api_public };
    applyAppSettingsToUI();
  }
  if (!hasDb()) return;

  const { data, error } = await db
    .from("app_settings")
    .select("key, value")
    .eq("is_public", true);

  if (error || !Array.isArray(data)) return;

  const map = {};
  data.forEach((row) => {
    map[row.key] = row.value || {};
  });

  if (map.chatbot_public) remoteChatbotConfig = { ...remoteChatbotConfig, ...map.chatbot_public };
  if (map.weather_public) remoteWeatherConfig = { ...remoteWeatherConfig, ...map.weather_public };
  if (map.app_controls) remoteAppControls = { ...remoteAppControls, ...map.app_controls };
  if (map.mandi_api_public) remoteMandiApiConfig = { ...remoteMandiApiConfig, ...map.mandi_api_public };

  saveFeedSnapshot("publicSettings", map);
  applyAppSettingsToUI();
  ensureAiWelcomeMessage();
  renderAiMessages();
  renderMandiList();
}

function evaluateEligibility() {
  const land = document.getElementById("elig-land")?.value || "yes";
  const bank = document.getElementById("elig-bank")?.value || "yes";
  const tax = document.getElementById("elig-tax")?.value || "no";
  const loan = document.getElementById("elig-loan")?.value || "yes";
  const resultEl = document.getElementById("eligibility-result");
  if (!resultEl) return;

  const lang = getLang();
  const isHi = lang === "hi";
  const stateName = farmerPrefs.state || (isHi ? "आपका राज्य" : "Your State");

  const schemes = [
    {
      name: isHi ? "PM-KISAN (₹6,000 प्रति वर्ष)" : "PM-KISAN (₹6,000/year)",
      status: land === "yes" && bank === "yes" && tax === "no" ? "eligible" : "ineligible",
      detail:
        land !== "yes"
          ? isHi
            ? "पात्रता के लिए आपके नाम पर कृषि भूमि (खसरा/खतौनी) होना आवश्यक है।"
            : "Requires agricultural land ownership in your name."
          : tax === "yes"
          ? isHi
            ? "आयकरदाता किसान PM-KISAN के लिए पात्र नहीं होते।"
            : "Income taxpayers are excluded from PM-KISAN."
          : bank !== "yes"
          ? isHi
            ? "बैंक खाते का आधार e-KYC व DBT लिंक कराएं।"
            : "Complete Aadhaar e-KYC and DBT seeding on your bank account."
          : isHi
          ? "पात्र हैं — आधार e-KYC, भूमि रिकॉर्ड व बैंक पासबुक तैयार रखें।"
          : "Eligible — keep Aadhaar e-KYC, land record, and bank passbook ready."
    },
    {
      name: isHi ? "PMFBY (प्रधानमंत्री फसल बीमा)" : "PMFBY (Crop Insurance)",
      status: bank === "yes" ? (land === "yes" ? "eligible" : "review") : "review",
      detail:
        bank !== "yes"
          ? isHi
            ? "फसल बीमा क्लेम सीधे खाते में पाने हेतु आधार-लिंक्ड बैंक खाता आवश्यक है।"
            : "Aadhaar-linked bank account required to receive claim payouts."
          : land === "yes"
          ? isHi
            ? "पात्र हैं — बुवाई के बाद CSC या बैंक से 1.5%–2% प्रीमियम पर बीमा कराएं।"
            : "Eligible — enroll at CSC or bank at 1.5%–2% premium after sowing."
          : isHi
          ? "बटाईदार/किराए के किसान भी किरायानामा/अनुबंध से बीमा करा सकते हैं।"
          : "Tenant/sharecropper farmers can apply with lease agreement proof."
    },
    {
      name: isHi ? "किसान क्रेडिट कार्ड (KCC - 4% ब्याज)" : "Kisan Credit Card (KCC - 4% Interest)",
      status: loan === "no" ? "review" : land === "yes" && bank === "yes" ? "eligible" : "review",
      detail:
        loan === "no"
          ? isHi
            ? "फसल ऋण आवश्यकता पर कभी भी नजदीकी बैंक से KCC आवेदन कर सकते हैं।"
            : "Optional — apply at your bank whenever crop credit is needed."
          : land === "yes" && bank === "yes"
          ? isHi
            ? "पात्र हैं — 7% ब्याज पर ऋण (समय पर भुगतान पर 3% छूट = 4%) मिल सकता है।"
            : "Eligible — crop loan at 4% effective interest with timely repayment."
          : isHi
          ? "KCC हेतु भूमि दस्तावेज़ (या मत्स्य/पशुपालन प्रमाण) व आधार-लिंक्ड बैंक जरूरी है।"
          : "Requires land/allied activity proof and Aadhaar-seeded bank account."
    },
    {
      name: isHi ? `MSP / ई-उपार्जन (${stateName})` : `MSP / State Procurement (${stateName})`,
      status: land === "yes" && bank === "yes" ? "eligible" : "review",
      detail:
        land === "yes" && bank === "yes"
          ? isHi
            ? "पात्र हैं — मंडी/उपार्जन पोर्टल पर गिरदावरी व बैंक खाते के साथ पंजीयन करें।"
            : "Eligible — register with crop girdawari & bank details on state portal."
          : isHi
          ? "MSP बिक्री हेतु बोई गई फसल की गिरदावरी व आधार-लिंक्ड बैंक खाता जरूरी है।"
          : "Requires crop sowing record and Aadhaar-linked bank account."
    }
  ];

  const eligibleCount = schemes.filter((s) => s.status === "eligible").length;

  resultEl.classList.remove("hidden");
  resultEl.innerHTML = `
    <div class="card stack-sm">
      <div class="row-between" style="flex-wrap:wrap; gap:8px;">
        <strong>${isHi ? "योजना-वार पात्रता विवरण" : "Scheme-by-Scheme Breakdown"}</strong>
        <span class="badge ${eligibleCount > 0 ? "badge-up" : "badge-accent"}">
          ${eligibleCount}/4 ${isHi ? "पूर्ण पात्र" : "Eligible"}
        </span>
      </div>
      <div class="stack-sm">
        ${schemes
          .map((s) => {
            const cls =
              s.status === "eligible"
                ? "is-eligible"
                : s.status === "ineligible"
                ? "is-ineligible"
                : "is-review";
            const badge =
              s.status === "eligible"
                ? `<span class="badge badge-up">✓ ${isHi ? "पात्र" : "Eligible"}</span>`
                : s.status === "ineligible"
                ? `<span class="badge badge-down">✕ ${isHi ? "अपात्र" : "Not Eligible"}</span>`
                : `<span class="badge badge-accent">! ${isHi ? "दस्तावेज़ जांचें" : "Check Docs"}</span>`;
            return `
              <div class="elig-scheme-card ${cls} stack-sm">
                <div class="row-between" style="gap:8px; flex-wrap:wrap;">
                  <strong>${escapeHtml(s.name)}</strong>
                  ${badge}
                </div>
                <p class="muted" style="font-size:0.86rem;">${escapeHtml(s.detail)}</p>
              </div>
            `;
          })
          .join("")}
      </div>
      <button type="button" class="btn-outline" style="width:100%;" data-elig-open-schemes="1">
        🏛️ ${isHi ? "सभी सरकारी योजनाएं व पोर्टल देखें" : "Open All Govt Schemes & Portals"}
      </button>
    </div>
  `;
}

// --------------------------------------------------------------------------
// Phase 6: Kisan AI Assistant & Web Speech Voice Input
// --------------------------------------------------------------------------

function getAiWelcomeText(lang = getLang()) {
  const custom = lang === "en" ? remoteChatbotConfig.welcome_en : remoteChatbotConfig.welcome_hi;
  return (custom && custom.trim()) || t("ai.welcome", lang);
}

function ensureAiWelcomeMessage() {
  if (!aiInitialized) {
    aiMessages = [{ role: "assistant", text: getAiWelcomeText(getLang()), isWelcome: true }];
    aiInitialized = true;
  } else if (aiMessages.length > 0 && aiMessages[0].isWelcome) {
    aiMessages[0].text = getAiWelcomeText(getLang());
  }
}

function renderAiMessages() {
  const logEl = document.getElementById("ai-chat-messages");
  if (!logEl) return;

  logEl.innerHTML = aiMessages
    .map((m) => {
      const isUser = m.role === "user";
      const bodyHtml = m.isLoading
        ? `<span class="typing-dots" aria-label="${escapeAttr(m.text)}"><span></span><span></span><span></span></span>`
        : escapeHtml(m.text);
      return `
        <div class="chat-bubble" style="display:flex; justify-content:${isUser ? "flex-end" : "flex-start"};">
          <div
            class="card-compact"
            style="max-width:86%; padding:10px 13px; border-radius:${isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px"}; background:${isUser ? "var(--primary)" : "var(--bg)"}; color:${isUser ? "#FFFFFF" : "var(--text)"}; border-color:${isUser ? "var(--primary)" : "var(--border)"}; font-size:0.94rem; line-height:1.45; white-space:pre-line;"
          >${bodyHtml}</div>
        </div>
      `;
    })
    .join("");

  logEl.scrollTop = logEl.scrollHeight;
}

function getFarmerContextSummary() {
  const lang = getLang();
  const loc = farmerPrefs.district && farmerPrefs.state
    ? `${farmerPrefs.district}, ${farmerPrefs.state}`
    : (farmerPrefs.state || farmerPrefs.district || (lang === "hi" ? "स्थान सेट नहीं" : "Location not set"));

  const effectiveOptions = getEffectiveCropOptions();
  const cropLabels = (farmerPrefs.primary_crops || []).map((key) => {
    const found = effectiveOptions.find((c) => c.key === key);
    return found ? (lang === "en" ? found.en : found.hi) : key;
  });

  return {
    lang,
    location: loc,
    crops: cropLabels
  };
}

function buildLiveFarmDataBlock(lang) {
  const lines = [];
  if (latestWeatherSnapshot) {
    const wind = Math.round(Number(latestWeatherSnapshot.windSpeed ?? 0));
    const rain = Math.round(Number(latestWeatherSnapshot.rainProb ?? 0));
    const temp = Math.round(Number(latestWeatherSnapshot.tempC ?? 0));
    lines.push(`Weather (${latestWeatherSnapshot.label}): ${temp}°C, Rain ${rain}%, Wind ${wind} km/h.`);
  }
  if (mandiFeedCache.length > 0) {
    const topMandi = mandiFeedCache.slice(0, 6).map((m) => {
      const names = getMandiRowCropNames(m);
      const cName = lang === "en" ? names.en : names.hi;
      return `${cName} @ ${m.mandi_name}: ₹${m.modal_price}/qtl (${formatDisplayDate(m.price_date)})`;
    });
    lines.push(`Latest Mandi Rates: ${topMandi.join("; ")}`);
  }
  if (schemesFeedCache.length > 0) {
    const activeSchemes = schemesFeedCache
      .filter((s) => s.status === "active")
      .slice(0, 6)
      .map((s) => (lang === "en" ? s.title_en : s.title_hi));
    if (activeSchemes.length > 0) lines.push(`Active Schemes: ${activeSchemes.join("; ")}`);
  }
  return lines.join("\n");
}

function buildLocalAssistantReply(question) {
  const { lang, location, crops } = getFarmerContextSummary();
  const q = question.toLowerCase();
  const isHi = lang === "hi";
  const cropText = crops.length > 0 ? crops.join(", ") : (isHi ? "आपकी फसलें" : "your crops");
  const windLimit = Number(remoteWeatherConfig.spray_wind_kmh || 18);

  const mentionsSpray = q.includes("spray") || q.includes("छिड़काव") || q.includes("सिंचाई") || q.includes("irrigation") || q.includes("पानी") || q.includes("हवा") || q.includes("wind") || q.includes("मौसम") || q.includes("weather") || q.includes("बारिश") || q.includes("rain");
  const mentionsMandi = q.includes("mandi") || q.includes("मंडी") || q.includes("भाव") || q.includes("price") || q.includes("rate") || q.includes("msp");
  const mentionsScheme = q.includes("scheme") || q.includes("योजना") || q.includes("दस्तावेज़") || q.includes("document") || q.includes("पात्रता") || q.includes("eligib") || q.includes("token") || q.includes("टोकन");

  // Direct crop/mandi match from live mandiFeedCache
  const matchingMandi = mandiFeedCache.filter((m) => {
    const names = getMandiRowCropNames(m);
    const hi = (names.hi || "").toLowerCase();
    const en = (names.en || "").toLowerCase();
    const commodity = (m.commodity || "").toLowerCase();
    const mandi = (m.mandi_name || "").toLowerCase();
    const variety = (m.variety || "").toLowerCase();
    return (
      (hi && q.includes(hi)) ||
      (en && (q.includes(en) || en.split(/[\s()/]+/).some((w) => w.length >= 3 && q.includes(w)))) ||
      (commodity && q.includes(commodity)) ||
      (mandi && q.includes(mandi)) ||
      (variety && q.includes(variety))
    );
  });

  if (matchingMandi.length > 0 || mentionsMandi) {
    const rows = (matchingMandi.length > 0 ? matchingMandi : mandiFeedCache).slice(0, 3);
    if (rows.length > 0) {
      const rateLines = rows.map((r) => {
        const names = getMandiRowCropNames(r);
        const cName = isHi ? names.hi : names.en;
        return `• ${cName} — ${r.mandi_name}${r.district ? ` (${r.district})` : ""}: ₹${Number(r.modal_price)}/qtl (${r.min_price}–${r.max_price}) [${formatDisplayDate(r.price_date)}]`;
      }).join("\n");
      return isHi
        ? `ताज़ा मंडी भाव (${location}):\n${rateLines}\n\nअधिक भाव देखने या WhatsApp पर साझा करने के लिए 'मंडी भाव' टैब खोलें।`
        : `Latest Mandi Bhav (${location}):\n${rateLines}\n\nOpen the 'Mandi Bhav' tab for search, saved mandis, and WhatsApp sharing.`;
    }
    return isHi
      ? `मंडी भाव देखने का तरीका:\n• नीचे 'मंडी भाव' टैब पर जाएं।\n• फसल या मंडी का नाम खोजें, पसंद की मंडी को ⭐ से सहेजें, और WhatsApp बटन से भाव साझा करें।\n• चयनित फसलें: ${cropText} | स्थान: ${location}।`
      : `How to check Mandi Bhav:\n• Open the 'Mandi Bhav' tab below.\n• Search by crop or mandi, tap ⭐ to save favorite mandis, and share rates via WhatsApp.\n• Selected crops: ${cropText} | Location: ${location}.`;
  }

  if (mentionsSpray) {
    let liveWeatherLine = "";
    if (latestWeatherSnapshot) {
      const wSpeed = Math.round(Number(latestWeatherSnapshot.windSpeed ?? 0));
      const rProb = Math.round(Number(latestWeatherSnapshot.rainProb ?? 0));
      const temp = Math.round(Number(latestWeatherSnapshot.tempC ?? 0));
      const isWindy = wSpeed > windLimit;
      liveWeatherLine = isHi
        ? `\n• अभी का मौसम (${latestWeatherSnapshot.label}): ${temp}°C, बारिश ${rProb}%, हवा ${wSpeed} km/h — ${isWindy ? "हवा तेज़ है, अभी छिड़काव टालें।" : "छिड़काव के लिए हवा अनुकूल है।"}`
        : `\n• Current Weather (${latestWeatherSnapshot.label}): ${temp}°C, Rain ${rProb}%, Wind ${wSpeed} km/h — ${isWindy ? "Wind is high; avoid spraying now." : "Wind looks favorable for spraying."}`;
    }
    return isHi
      ? `मौसम व छिड़काव सलाह (${location}):${liveWeatherLine}\n• सुबह या शाम के शांत समय में ही छिड़काव करें और तेज़ हवा (${windLimit} km/h से अधिक) या बारिश से पहले छिड़काव न करें।\n• ${cropText} में नमी जांचकर हल्की सिंचाई करें।`
      : `Spraying & Irrigation Guidance (${location}):${liveWeatherLine}\n• Spray during calm morning/evening hours and avoid spraying when wind exceeds ${windLimit} km/h or before rain.\n• Check soil moisture before irrigating ${cropText}.`;
  }

  if (mentionsScheme) {
    const activeSchemes = schemesFeedCache.filter((s) => s.status === "active").slice(0, 3);
    const schemeHint = activeSchemes.length > 0
      ? "\n• " + activeSchemes.map((s) => (isHi ? s.title_hi : s.title_en)).join(", ")
      : "";
    return isHi
      ? `सरकारी योजनाएं व दस्तावेज़:${schemeHint}\n• 'योजनाएं' टैब में 'केंद्र सरकार' या 'राज्य सरकार' चुनें और किसी भी योजना का 'पोर्टल व विकल्प खोलें' दबाकर आवश्यक दस्तावेज़ व लिंक देखें।\n• 'खाता' टैब में 'पात्रता जांचें' से प्राथमिक पात्रता जांच सकते हैं।`
      : `Schemes & Required Documents:${schemeHint}\n• Open the 'Schemes' tab, switch between 'Central Govt' and 'State Govt', and tap 'Open Portals' to view required documents and official links.\n• Use 'Check Eligibility' under the Account tab for a quick check.`;
  }

  return isHi
    ? `किसान सहायक (${location} · ${cropText}):\n• मौसम व सलाह के लिए 'होम', ताज़ा भाव के लिए 'मंडी भाव', खेती के वीडियो व उत्पादों के लिए 'वीडियो', और सरकारी पोर्टल के लिए 'योजनाएं' टैब देखें।\n• अधिक सटीक जानकारी के लिए अपनी फसल (जैसे गेहूं भाव, छिड़काव, योजना दस्तावेज़) लिखकर पूछें।`
    : `Kisan AI (${location} · ${cropText}):\n• Use 'Home' for weather & alerts, 'Mandi Bhav' for prices, 'Videos' for guides & products, and 'Schemes' for government portals.\n• Ask about a specific crop, weather spraying, mandi price, or government scheme.`;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function generateAssistantReply(question) {
  const ctx = getFarmerContextSummary();
  const cfg = remoteChatbotConfig;
  const provider = cfg.provider || "built_in";
  const farmContext = buildLiveFarmDataBlock(ctx.lang);
  const systemPrompt = `${cfg.system_prompt || "You are KisanG AI, a helpful Indian agronomy assistant."}\nRespond in ${ctx.lang === "hi" ? "simple Hindi (Devanagari)" : "simple English"}.\nFarmer location: ${ctx.location}. Primary crops: ${ctx.crops.join(", ") || "Not specified"}.\n${farmContext}`;

  const historyLimit = Math.max(0, Math.min(20, Number(cfg.history_turns ?? 6)));
  const recentHistory = aiMessages
    .filter((m) => !m.isWelcome && !m.isLoading)
    .slice(-(historyLimit + 1), -1); // exclude current user message which is appended cleanly

  let remoteFailNote = "";

  if (navigator.onLine) {
    // 1. Supabase Edge Function
    if (provider === "supabase_edge" && hasDb() && db.functions?.invoke) {
      const fnName = cfg.model || KISANG_AI_FUNCTION_NAME;
      try {
        const { data, error } = await db.functions.invoke(fnName, {
          body: {
            question,
            lang: ctx.lang,
            location: ctx.location,
            crops: ctx.crops,
            context: farmContext,
            history: recentHistory
          }
        });
        const edgeReply = data?.reply || data?.answer || data?.message;
        if (!error && typeof edgeReply === "string" && edgeReply.trim()) {
          return edgeReply.trim();
        }
        if (error) remoteFailNote = error.message || "Edge AI error";
      } catch (err) {
        remoteFailNote = err?.message || "Edge AI network error";
      }
    }

    // 2. Direct Google Gemini REST API (when enabled by admin)
    if (provider === "gemini" && cfg.client_direct && cfg.api_key) {
      try {
        const modelName = cfg.model || "gemini-2.5-flash";
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.api_key)}`;
        const geminiHistory = [...recentHistory];
        while (geminiHistory.length > 0 && geminiHistory[0].role === "assistant") {
          geminiHistory.shift();
        }
        const contents = [
          ...geminiHistory.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.text }]
          })),
          { role: "user", parts: [{ text: question }] }
        ];
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: Number(cfg.temperature ?? 0.4) }
          })
        });
        if (res.ok) {
          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n").trim();
          if (text) return text;
        } else {
          remoteFailNote = res.status === 429 ? "API rate limit reached" : `HTTP ${res.status}`;
        }
      } catch {
        remoteFailNote = "Gemini connection failed";
      }
    }

    // 3. OpenAI / Groq / OpenRouter compatible endpoint (when enabled by admin)
    if (provider === "openai_compatible" && cfg.client_direct && cfg.api_key) {
      try {
        const endpoint = isSafeHttpUrl(cfg.endpoint) ? cfg.endpoint : "https://api.openai.com/v1/chat/completions";
        const messages = [
          { role: "system", content: systemPrompt },
          ...recentHistory.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text })),
          { role: "user", content: question }
        ];
        const res = await fetchWithTimeout(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.api_key}`
          },
          body: JSON.stringify({
            model: cfg.model || "gpt-4o-mini",
            temperature: Number(cfg.temperature ?? 0.4),
            messages
          })
        });
        if (res.ok) {
          const json = await res.json();
          const text = json?.choices?.[0]?.message?.content?.trim();
          if (text) return text;
        } else {
          remoteFailNote = res.status === 429 ? "API rate limit reached" : `HTTP ${res.status}`;
        }
      } catch {
        remoteFailNote = "AI provider connection failed";
      }
    }

    // 4. Custom JSON Webhook (when enabled by admin)
    if (provider === "custom_webhook" && cfg.client_direct && isSafeHttpUrl(cfg.endpoint)) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
        const res = await fetchWithTimeout(cfg.endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({
            question,
            lang: ctx.lang,
            location: ctx.location,
            crops: ctx.crops,
            context: farmContext,
            history: recentHistory
          })
        });
        if (res.ok) {
          const json = await res.json();
          const text = json?.reply || json?.answer || json?.message;
          if (typeof text === "string" && text.trim()) return text.trim();
        } else {
          remoteFailNote = `HTTP ${res.status}`;
        }
      } catch {
        remoteFailNote = "Webhook connection failed";
      }
    }
  }

  const localReply = buildLocalAssistantReply(question);
  if (remoteFailNote) {
    const prefix = ctx.lang === "hi"
      ? `(नोट: लाइव AI अभी व्यस्त है — ऑफलाइन सलाह दिख रही है)`
      : `(Note: Live AI unavailable right now — showing built-in advice)`;
    return `${prefix}\n\n${localReply}`;
  }
  return localReply;
}

function syncAiSheetViewport() {
  const backdrop = document.getElementById("ai-drawer-backdrop");
  const sheet = document.getElementById("ai-drawer-sheet");
  const logEl = document.getElementById("ai-chat-messages");
  if (!backdrop || !sheet || !backdrop.classList.contains("is-open")) return;

  const vv = window.visualViewport;
  const vh = vv ? vv.height : window.innerHeight;
  const offsetTop = vv ? vv.offsetTop : 0;
  backdrop.style.height = `${Math.round(vh)}px`;
  backdrop.style.top = `${Math.round(offsetTop)}px`;
  backdrop.style.bottom = "auto";

  const maxH = Math.max(180, Math.min(660, Math.round(vh - 10)));
  sheet.style.height = `${maxH}px`;
  sheet.style.maxHeight = `${Math.max(180, Math.round(vh - 6))}px`;
  if (logEl && logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 120) {
    logEl.scrollTop = logEl.scrollHeight;
  }
}

function openAiDrawer() {
  ensureAiWelcomeMessage();
  renderAiMessages();
  const backdrop = document.getElementById("ai-drawer-backdrop");
  if (backdrop) {
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
  }
  syncBodyScrollLock();
  syncAiSheetViewport();
}

function closeAiDrawer() {
  nativeVoiceActive = false;
  if (activeSpeechRecognition) {
    try { activeSpeechRecognition.stop(); } catch { /* ignore */ }
    activeSpeechRecognition = null;
  }
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");

  const sheet = document.getElementById("ai-drawer-sheet");
  if (sheet) {
    sheet.style.height = "";
    sheet.style.maxHeight = "";
  }

  const backdrop = document.getElementById("ai-drawer-backdrop");
  if (backdrop) {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.style.height = "";
    backdrop.style.top = "";
    backdrop.style.bottom = "";
  }
  syncBodyScrollLock();
}

async function handleAiQuestionSubmit(rawText) {
  const text = (rawText || "").trim();
  if (!text || aiGenerating) return;

  const reqSeq = ++aiRequestSeq;
  const sendBtn = document.getElementById("ai-send-btn");
  aiGenerating = true;
  if (sendBtn) sendBtn.disabled = true;

  ensureAiWelcomeMessage();
  aiMessages.push({ role: "user", text });
  aiMessages.push({
    role: "assistant",
    text: getLang() === "hi" ? "सोच रहा हूँ..." : "Thinking...",
    isLoading: true
  });
  renderAiMessages();

  try {
    const reply = await generateAssistantReply(text);
    if (reqSeq !== aiRequestSeq) return;
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: reply });
  } catch {
    if (reqSeq !== aiRequestSeq) return;
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: buildLocalAssistantReply(text) });
  } finally {
    aiGenerating = false;
    if (sendBtn) sendBtn.disabled = false;
    if (reqSeq === aiRequestSeq) renderAiMessages();
  }
}

window.onNativeVoiceResult = function (transcript) {
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");
  const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  if (!nativeVoiceActive || !isOpen) return;
  nativeVoiceActive = false;
  const text = String(transcript || "").trim();
  if (text && !aiGenerating) {
    handleAiQuestionSubmit(text);
  }
};

window.onNativeVoiceCancel = function () {
  nativeVoiceActive = false;
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");
};

window.onNativeVoiceError = function () {
  const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  nativeVoiceActive = false;
  if (!isOpen) return;
  const lang = getLang();
  setBanner(
    "ai-voice-status",
    lang === "hi" ? "आवाज़ स्पष्ट नहीं सुनाई दी। कृपया दोबारा प्रयास करें या लिखें।" : "Couldn't capture speech clearly. Try again or type.",
    "badge-accent"
  );
};

function startVoiceInput() {
  const voiceStatus = document.getElementById("ai-voice-status");
  const inputEl = document.getElementById("ai-chat-input");
  const lang = getLang();

  if (window.KisanAndroid && typeof window.KisanAndroid.startVoiceInput === "function") {
    nativeVoiceActive = true;
    setBanner("ai-voice-status", `🎤 ${t("ai.listening", lang)}`, "badge-up");
    window.KisanAndroid.startVoiceInput(lang === "en" ? "en-IN" : "hi-IN");
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setBanner("ai-voice-status", t("ai.mic_unsupported", lang), "badge-accent");
    return;
  }

  if (activeSpeechRecognition) {
    try { activeSpeechRecognition.stop(); } catch { /* ignore */ }
    activeSpeechRecognition = null;
    if (voiceStatus) voiceStatus.classList.add("hidden");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = lang === "en" ? "en-IN" : "hi-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  activeSpeechRecognition = recognition;
  let hadSpeechError = false;

  setBanner("ai-voice-status", `🎤 ${t("ai.listening", lang)}`, "badge-up");

  recognition.onresult = (event) => {
    const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
    if (voiceStatus) voiceStatus.classList.add("hidden");
    if (transcript) {
      if (!aiGenerating) {
        handleAiQuestionSubmit(transcript);
        if (inputEl) inputEl.value = "";
      } else if (inputEl) {
        inputEl.value = transcript;
      }
    }
  };

  recognition.onerror = () => {
    hadSpeechError = true;
    setBanner(
      "ai-voice-status",
      lang === "hi" ? "आवाज़ स्पष्ट नहीं सुनाई दी। कृपया दोबारा प्रयास करें या लिखें।" : "Couldn't capture speech clearly. Try again or type.",
      "badge-accent"
    );
  };

  recognition.onend = () => {
    activeSpeechRecognition = null;
    if (!hadSpeechError && voiceStatus) {
      setTimeout(() => {
        if (!hadSpeechError && voiceStatus.textContent.includes(t("ai.listening", getLang()))) {
          voiceStatus.classList.add("hidden");
        }
      }, 1200);
    }
  };

  try {
    recognition.start();
  } catch {
    activeSpeechRecognition = null;
    setBanner("ai-voice-status", t("ai.mic_unsupported", lang), "badge-accent");
  }
}

// --------------------------------------------------------------------------
// Startup & Event Wiring
// --------------------------------------------------------------------------

function hydrateFeedsFromSnapshot() {
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.crops) && snap.crops.length > 0) cropsFeedCache = snap.crops;
  if (Array.isArray(snap.news) && snap.news.length > 0) newsFeedCache = snap.news;
  if (Array.isArray(snap.mandi) && snap.mandi.length > 0) mandiFeedCache = snap.mandi;
  if (Array.isArray(snap.schemes) && snap.schemes.length > 0) {
    schemesFeedCache = snap.schemes;
    schemeLinksBySchemeId = snap.schemeLinksBySchemeId || {};
  }
  if (Array.isArray(snap.videos) && snap.videos.length > 0) videosFeedCache = snap.videos;
  if (Array.isArray(snap.products) && snap.products.length > 0) productsFeedCache = snap.products;
  if (snap.productInterestCounts) productInterestCounts = snap.productInterestCounts;
  hasInitialFeedsHydrated = true;
}

function updateKeyboardBodyState() {
  const vv = window.visualViewport;
  const aiOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  const activeTag = (document.activeElement?.tagName || "").toUpperCase();
  const isTextInput = ["INPUT", "TEXTAREA"].includes(activeTag) && document.activeElement?.id !== "ai-chat-input";
  const vvShrink = vv && window.innerHeight - vv.height > 120;
  document.body.classList.toggle("keyboard-open", !aiOpen && (isTextInput || Boolean(vvShrink)));
}

async function initKisanGApp() {
  hydrateFeedsFromSnapshot();
  applyTranslations();
  switchTab("home");
  registerServiceWorker();
  syncProfileFormFromPrefs();
  syncOfflineBanner();

  window.addEventListener("online", () => {
    syncOfflineBanner();
    loadPublicAppSettings().then(() => {
      loadWeather(true);
      loadCropsFeed();
      loadNewsFeed();
      loadMandiFeed();
      loadSchemesAndLinks();
      loadVideosAndProducts();
    });
  });
  window.addEventListener("offline", syncOfflineBanner);

  // Delegated handlers for dynamic cards (prevents inline onclick XSS / apostrophe breaks)
  document.getElementById("mandi-list")?.addEventListener("click", (e) => {
    const filterBtn = e.target.closest("[data-filter-mandi]");
    if (filterBtn) {
      filterByMandiName(filterBtn.getAttribute("data-filter-mandi"));
      return;
    }
    const saveBtn = e.target.closest("[data-save-mandi]");
    if (saveBtn) {
      toggleSavedMandi(saveBtn.getAttribute("data-save-mandi"));
      return;
    }
    if (e.target.closest("[data-reset-mandi-filters]")) {
      selectedMandiFilter = "";
      mandiOnlySaved = false;
      const sel = document.getElementById("mandi-filter-select");
      if (sel) sel.value = "";
      const searchEl = document.getElementById("mandi-search-input");
      if (searchEl) searchEl.value = "";
      const savedToggle = document.getElementById("mandi-saved-toggle");
      if (savedToggle) {
        savedToggle.classList.remove("active");
        savedToggle.setAttribute("aria-pressed", "false");
      }
      if (remoteMandiApiConfig.enabled && navigator.onLine) loadMandiFeed();
      else renderMandiList();
    }
  });

  document.getElementById("schemes-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-scheme]");
    if (btn) openSchemeSheet(btn.getAttribute("data-open-scheme"));
  });

  document.getElementById("videos-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-play-video]");
    if (btn) {
      playEmbeddedVideo(
        btn.getAttribute("data-container-id"),
        btn.getAttribute("data-yt-id"),
        btn.getAttribute("data-video-title")
      );
    }
  });

  document.getElementById("products-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-notify-product]");
    if (btn) toggleNotifyMe(btn.getAttribute("data-notify-product"), btn);
  });

  // Bottom navigation tabs
  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  // Quick tiles & header location chip (skip #open-products-tile-btn which scrolls inside Videos)
  document.querySelectorAll("[data-tab-target]").forEach((el) => {
    if (el.id === "open-products-tile-btn") return;
    el.addEventListener("click", () => switchTab(el.getAttribute("data-tab-target")));
  });

  const locationBackBtn = document.getElementById("location-back-btn");
  if (locationBackBtn) {
    locationBackBtn.addEventListener("click", () => switchTab(lastPrimaryTab || "home", { restoreScroll: true }));
  }

  const eligibilityBackBtn = document.getElementById("eligibility-back-btn");
  if (eligibilityBackBtn) {
    eligibilityBackBtn.addEventListener("click", () => switchTab(lastPrimaryTab || "home", { restoreScroll: true }));
  }

  const prodTileBtn = document.getElementById("open-products-tile-btn");
  if (prodTileBtn) {
    prodTileBtn.addEventListener("click", () => {
      switchTab("videos", { scrollTop: false });
      requestAnimationFrame(() => {
        document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // Soft-keyboard visibility handling across all forms + AI drawer
  document.addEventListener("focusin", (e) => {
    updateKeyboardBodyState();
    const target = e.target;
    if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) && target.id !== "ai-chat-input") {
      setTimeout(() => target.scrollIntoView({ block: "center", behavior: "smooth" }), 220);
    }
  });
  document.addEventListener("focusout", () => setTimeout(updateKeyboardBodyState, 120));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateKeyboardBodyState);
  }

  // Language toggle (Hindi <-> English)
  const langBtn = document.getElementById("lang-toggle-btn");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      const nextLang = getLang() === "hi" ? "en" : "hi";
      setLang(nextLang);
      applyTranslations();
      loadWeather(false);
    });
  }

  // Phase 6: Kisan AI Drawer & Voice Input
  const aiFab = document.getElementById("ai-fab-btn");
  const aiClose = document.getElementById("ai-drawer-close");
  const aiClear = document.getElementById("ai-clear-btn");
  const aiBackdrop = document.getElementById("ai-drawer-backdrop");
  const aiForm = document.getElementById("ai-chat-form");
  const aiInput = document.getElementById("ai-chat-input");
  const aiMicBtn = document.getElementById("ai-mic-btn");

  if (aiFab) aiFab.addEventListener("click", openAiDrawer);
  if (aiClose) aiClose.addEventListener("click", closeAiDrawer);
  if (aiClear) {
    aiClear.addEventListener("click", () => {
      aiRequestSeq++;
      aiGenerating = false;
      const sendBtn = document.getElementById("ai-send-btn");
      if (sendBtn) sendBtn.disabled = false;
      aiInitialized = false;
      ensureAiWelcomeMessage();
      renderAiMessages();
    });
  }
  if (aiBackdrop) {
    aiBackdrop.addEventListener("click", (e) => {
      if (e.target === aiBackdrop) closeAiDrawer();
    });
  }

  document.querySelectorAll("[data-ai-prompt-key]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-ai-prompt-key");
      if (key) handleAiQuestionSubmit(t(key, getLang()));
    });
  });

  if (aiForm && aiInput) {
    aiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = aiInput.value;
      aiInput.value = "";
      handleAiQuestionSubmit(val);
    });
  }

  if (aiMicBtn) aiMicBtn.addEventListener("click", startVoiceInput);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncAiSheetViewport);
  }
  window.addEventListener("resize", syncAiSheetViewport);
  if (aiInput) {
    aiInput.addEventListener("focus", () => {
      setTimeout(syncAiSheetViewport, 120);
      setTimeout(syncAiSheetViewport, 350);
    });
  }

  // Mandi search, mandi filter, refresh & saved toggle
  const mandiFilterSelect = document.getElementById("mandi-filter-select");
  if (mandiFilterSelect) {
    mandiFilterSelect.addEventListener("change", () => {
      selectedMandiFilter = mandiFilterSelect.value;
      if (remoteMandiApiConfig.enabled && navigator.onLine) {
        loadMandiFeed();
      } else {
        renderMandiList();
      }
    });
  }

  const mandiSearch = document.getElementById("mandi-search-input");
  if (mandiSearch) mandiSearch.addEventListener("input", renderMandiList);

  const mandiRefreshBtn = document.getElementById("mandi-refresh-btn");
  if (mandiRefreshBtn) {
    mandiRefreshBtn.addEventListener("click", async () => {
      mandiRefreshBtn.disabled = true;
      try {
        await loadPublicAppSettings();
        await loadMandiFeed();
      } finally {
        mandiRefreshBtn.disabled = false;
      }
    });
  }

  const mandiSavedBtn = document.getElementById("mandi-saved-toggle");
  if (mandiSavedBtn) {
    mandiSavedBtn.addEventListener("click", () => {
      mandiOnlySaved = !mandiOnlySaved;
      mandiSavedBtn.classList.toggle("active", mandiOnlySaved);
      mandiSavedBtn.setAttribute("aria-pressed", mandiOnlySaved ? "true" : "false");
      renderMandiList();
    });
  }

  // Schemes Central/State switcher & modal close
  document.querySelectorAll("[data-scheme-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSchemeLevel = btn.getAttribute("data-scheme-level") || "central";
      document.querySelectorAll("[data-scheme-level]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderSchemesList();
    });
  });

  const allStatesBtn = document.getElementById("schemes-all-states-btn");
  if (allStatesBtn) {
    allStatesBtn.addEventListener("click", () => {
      showAllStatesSchemes = !showAllStatesSchemes;
      renderSchemesList();
    });
  }

  const modalCloseBtn = document.getElementById("scheme-modal-close");
  const modalBackdrop = document.getElementById("scheme-modal-backdrop");
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeSchemeSheet);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeSchemeSheet();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open")) {
        closeAiDrawer();
      } else if (document.getElementById("scheme-modal-backdrop")?.classList.contains("is-open")) {
        closeSchemeSheet();
      }
    }
  });

  document.getElementById("eligibility-result")?.addEventListener("click", (e) => {
    if (e.target.closest("[data-elig-open-schemes]")) {
      switchTab("schemes");
    }
  });

  // Eligibility checker button
  const checkEligBtn = document.getElementById("check-eligibility-btn");
  if (checkEligBtn) checkEligBtn.addEventListener("click", evaluateEligibility);

  // Onboarding & Location controls
  const districtSearchInput = document.getElementById("district-search-input");
  const stateSelect = document.getElementById("state-select");
  if (stateSelect) {
    stateSelect.addEventListener("change", () => {
      farmerPrefs.state = stateSelect.value;
      farmerPrefs.district = "";
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      if (districtSearchInput) districtSearchInput.value = "";
      populateDistrictDropdown(farmerPrefs.state, "");
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
      loadWeather(true);
      selectedMandiFilter = "";
      loadMandiFeed();
      renderSchemesList();
    });
  }

  if (districtSearchInput) {
    districtSearchInput.addEventListener("input", () => {
      const currentState = stateSelect?.value || farmerPrefs.state || "";
      populateDistrictDropdown(currentState, farmerPrefs.district || "", districtSearchInput.value);
    });
  }

  const districtSelect = document.getElementById("district-select");
  if (districtSelect) {
    districtSelect.addEventListener("change", () => {
      farmerPrefs.district = districtSelect.value;
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
      loadWeather(true);
      selectedMandiFilter = "";
      loadMandiFeed();
    });
  }

  const gpsBtn = document.getElementById("use-gps-btn");
  if (gpsBtn) gpsBtn.addEventListener("click", requestGpsLocation);

  const saveLocationBtn = document.getElementById("save-location-btn");
  if (saveLocationBtn) {
    saveLocationBtn.addEventListener("click", async () => {
      saveLocationBtn.disabled = true;
      try {
        const res = await saveFarmerProfile();
        if (res?.ok !== false) {
          setBanner("location-status-banner", res?.message || t("account.profile_saved", getLang()), "badge-up");
          switchTab(lastPrimaryTab || "home", { restoreScroll: true });
        } else {
          setBanner("location-status-banner", res.message, "badge-accent");
        }
      } finally {
        saveLocationBtn.disabled = false;
      }
    });
  }

  const saveProfileBtn = document.getElementById("save-profile-btn");
  if (saveProfileBtn) saveProfileBtn.addEventListener("click", saveFarmerProfile);

  // OTP controls (always attach handlers so offline/missing DB shows clear feedback)
  const sendOtpBtn = document.getElementById("send-otp-btn");
  const verifyOtpBtn = document.getElementById("verify-otp-btn");
  const changePhoneBtn = document.getElementById("change-phone-btn");
  const logoutFarmerBtn = document.getElementById("farmer-logout-btn");
  const phoneInput = document.getElementById("otp-phone-input");
  const otpInput = document.getElementById("otp-code-input");

  if (phoneInput && sendOtpBtn) {
    phoneInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendOtpBtn.click();
      }
    });
  }
  if (otpInput && verifyOtpBtn) {
    otpInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        verifyOtpBtn.click();
      }
    });
  }

  if (sendOtpBtn) {
    sendOtpBtn.addEventListener("click", async () => {
      setBanner("otp-status-banner", "");
      if (!hasDb()) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi"
            ? "अभी इंटरनेट या डेटाबेस उपलब्ध नहीं है। कृपया ऑनलाइन आने पर प्रयास करें।"
            : "Network or database unavailable right now. Please try when online.",
          "badge-down"
        );
        return;
      }
      const e164 = normalizeIndianPhone(phoneInput?.value);
      if (!e164) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi"
            ? "कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।"
            : "Please enter a valid 10-digit mobile number.",
          "badge-down"
        );
        return;
      }

      sendOtpBtn.disabled = true;
      try {
        const { error } = await db.auth.signInWithOtp({ phone: e164 });
        if (error) {
          setBanner("otp-status-banner", error.message, "badge-down");
          return;
        }
        pendingE164Phone = e164;
        renderOtpAuthState(null);
        setBanner("otp-status-banner", `${t("account.otp_sent")} (${e164})`, "badge-up");
        if (otpInput) otpInput.focus();
      } catch (err) {
        setBanner("otp-status-banner", err?.message || "Failed to send OTP", "badge-down");
      } finally {
        sendOtpBtn.disabled = false;
      }
    });
  }

  if (verifyOtpBtn) {
    verifyOtpBtn.addEventListener("click", async () => {
      setBanner("otp-status-banner", "");
      if (!hasDb()) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi" ? "डेटाबेस उपलब्ध नहीं है।" : "Database unavailable.",
          "badge-down"
        );
        return;
      }
      const token = (otpInput?.value || "").replace(/\D/g, "").trim();
      if (!pendingE164Phone || token.length < 4) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi" ? "कृपया सही OTP दर्ज करें।" : "Please enter the OTP code.",
          "badge-down"
        );
        return;
      }

      verifyOtpBtn.disabled = true;
      try {
        const { data, error } = await db.auth.verifyOtp({
          phone: pendingE164Phone,
          token,
          type: "sms"
        });
        if (error) {
          setBanner("otp-status-banner", error.message, "badge-down");
          return;
        }
        pendingE164Phone = "";
        if (otpInput) otpInput.value = "";
        setBanner(
          "otp-status-banner",
          getLang() === "hi" ? "सफलतापूर्वक लॉग इन हो गया!" : "Logged in successfully!",
          "badge-up"
        );
        renderOtpAuthState(data?.session || null);
      } catch (err) {
        setBanner("otp-status-banner", err?.message || "OTP verification failed", "badge-down");
      } finally {
        verifyOtpBtn.disabled = false;
      }
    });
  }

  if (changePhoneBtn) {
    changePhoneBtn.addEventListener("click", () => {
      pendingE164Phone = "";
      if (otpInput) otpInput.value = "";
      setBanner("otp-status-banner", "");
      renderOtpAuthState(null);
    });
  }

  if (logoutFarmerBtn) {
    logoutFarmerBtn.addEventListener("click", async () => {
      logoutFarmerBtn.disabled = true;
      try {
        pendingE164Phone = "";
        remoteNotifiedProducts = new Set();
        localNotifiedProducts = new Set();
        saveJsonArray(LOCAL_NOTIFY_KEY, []);
        saveLocalPrefs(defaultPrefs());
        syncProfileFormFromPrefs();
        if (hasDb()) {
          const { error } = await db.auth.signOut();
          if (error) {
            setBanner("otp-status-banner", error.message, "badge-down");
            return;
          }
        }
        setBanner("otp-status-banner", "");
        renderOtpAuthState(null);
        renderProductsList();
        loadWeather(true);
        loadMandiFeed();
        renderSchemesList();
      } finally {
        logoutFarmerBtn.disabled = false;
      }
    });
  }

  // Load Admin-managed Settings & Crops first so live Mandi API & Weather config match immediately
  try {
    await Promise.all([loadPublicAppSettings(), loadCropsFeed()]);
  } catch (err) {
    console.warn("Initial settings/crops fetch warning:", err);
  }

  if (hasDb()) {
    try {
      const sessionRes = await db.auth.getSession();
      const session = sessionRes?.data?.session || null;
      renderOtpAuthState(session);
      if (session?.user) {
        await hydrateProfileFromSupabase(session.user, false);
      }
    } catch (err) {
      console.warn("Session init warning:", err);
    }

    db.auth.onAuthStateChange(async (event, nextSession) => {
      if (event === "INITIAL_SESSION") return;
      renderOtpAuthState(nextSession);
      if (nextSession?.user) {
        await hydrateProfileFromSupabase(nextSession.user, true);
        await loadVideosAndProducts();
      }
    });
  }

  loadWeather(false);
  loadNewsFeed();
  loadMandiFeed();
  loadSchemesAndLinks();
  loadVideosAndProducts();

  // Auto-refresh settings & mandi rates when farmer returns to the tab or every 5 minutes
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine && Date.now() - lastMandiFetchAt > 30 * 1000) {
      loadPublicAppSettings().then(() => loadMandiFeed());
    }
  });
  setInterval(() => {
    if (document.visibilityState === "visible" && navigator.onLine) {
      loadPublicAppSettings().then(() => loadMandiFeed());
    }
  }, 5 * 60 * 1000);

  console.log("KisanG Phases 2, 4, 5 & 6 initialized.");
}

document.addEventListener("DOMContentLoaded", initKisanGApp);
