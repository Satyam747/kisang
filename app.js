// ==========================================================================
// KisanG — Farmer App Shell, Onboarding, Core Screens & AI Assistant
// (Phases 2, 4, 5 & 6)
// ==========================================================================

const VALID_TABS = ["home", "mandi", "videos", "schemes", "account"];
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

const STATE_DISTRICTS = {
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
    "Raipur", "Bilaspur", "Durg", "Rajnandgaon", "Korba", "Jagdalpur"
  ],
  "Bihar": [
    "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Purnia", "Darbhanga"
  ]
};

let activeTab = "home";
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
  localStorage.setItem(key, JSON.stringify(arr));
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
  localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(farmerPrefs));
  updateHeaderLocationLabel();
}

function updateHeaderLocationLabel() {
  const locEl = document.getElementById("header-location-text");
  if (!locEl) return;

  const { district, state, lat, lng } = farmerPrefs;
  if (district && state) {
    locEl.textContent = `${district}, ${state}`;
  } else if (state) {
    locEl.textContent = state;
  } else if (district) {
    locEl.textContent = district;
  } else if (typeof lat === "number" && typeof lng === "number") {
    locEl.textContent = `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  } else {
    locEl.textContent = t("header.location_default", getLang());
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
    document.getElementById("district-select")?.value || farmerPrefs.district
  );

  renderNewsAndAlerts();
  renderMandiList();
  renderSchemesList();
  renderVideosList();
  renderProductsList();
  applyAppSettingsToUI();
  ensureAiWelcomeMessage();
  renderAiMessages();
}

function switchTab(tabName) {
  const targetTab = VALID_TABS.includes(tabName) ? tabName : "home";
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

  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    const isMatch = btn.getAttribute("data-tab") === targetTab;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-current", isMatch ? "page" : "false");
  });

  if (targetTab === "mandi" && navigator.onLine && Date.now() - lastMandiFetchAt > 60 * 1000) {
    loadPublicAppSettings().then(() => loadMandiFeed());
  }

  if (window.scrollY > 10) {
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
  const states = Object.keys(STATE_DISTRICTS);

  stateSelect.innerHTML =
    `<option value="">${placeholder}</option>` +
    states.map((st) => `<option value="${escapeAttr(st)}">${escapeHtml(st)}</option>`).join("");

  if (selectedState && states.includes(selectedState)) {
    stateSelect.value = selectedState;
  }
}

function populateDistrictDropdown(stateName = "", selectedDistrict = "") {
  const districtSelect = document.getElementById("district-select");
  if (!districtSelect) return;

  const placeholder = t("account.district_placeholder", getLang());
  const districts = STATE_DISTRICTS[stateName] || [];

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

async function hydrateProfileFromSupabase(user) {
  if (!user || !hasDb()) return;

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
    .single();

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
  loadWeather(true);
  loadMandiFeed();
  renderSchemesList();
}

function matchStateName(rawState) {
  const target = (rawState || "").trim().toLowerCase();
  if (!target) return "";
  const states = Object.keys(STATE_DISTRICTS);
  return states.find((s) => s.toLowerCase() === target) || rawState.trim();
}

function matchDistrictName(stateName, rawDistrict) {
  const cleaned = (rawDistrict || "")
    .replace(/\s+district$/i, "")
    .replace(/\s+division$/i, "")
    .trim();
  if (!cleaned) return "";
  const list = STATE_DISTRICTS[stateName] || [];
  const lower = cleaned.toLowerCase();
  const exact = list.find((d) => d.toLowerCase() === lower || d.toLowerCase().includes(lower) || lower.includes(d.toLowerCase()));
  return exact || cleaned;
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
    setBanner(
      "profile-status-banner",
      getLang() === "hi"
        ? "इस ब्राउज़र में GPS उपलब्ध नहीं है। कृपया नीचे से राज्य और ज़िला चुनें।"
        : "GPS is not supported here. Please select your State and District below.",
      "badge-accent"
    );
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
      if (geo) {
        if (geo.state) farmerPrefs.state = geo.state;
        if (geo.district) farmerPrefs.district = geo.district;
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
      setBanner(
        "profile-status-banner",
        getLang() === "hi"
          ? `GPS लोकेशन मिल गई${locText ? ` (${locText})` : ""}। 'प्रोफ़ाइल सहेजें' दबाएं।`
          : `GPS location captured${locText ? ` (${locText})` : ""}. Tap Save Profile to store.`,
        "badge-up"
      );
      loadWeather(true);
      selectedMandiFilter = "";
      loadMandiFeed();
      renderSchemesList();
    },
    () => {
      gpsBtn.disabled = false;
      gpsBtn.textContent = t("account.use_gps", getLang());
      setBanner(
        "profile-status-banner",
        getLang() === "hi"
          ? "GPS अनुमति नहीं मिली या बंद है — नीचे से राज्य और ज़िला चुन लें।"
          : "GPS permission denied or off — select your State and District below.",
        "badge-accent"
      );
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

async function saveFarmerProfile() {
  const nameInput = document.getElementById("farmer-name-input");
  const stateSelect = document.getElementById("state-select");
  const districtSelect = document.getElementById("district-select");
  const saveBtn = document.getElementById("save-profile-btn");

  const nextPrefs = {
    ...farmerPrefs,
    full_name: (nameInput?.value || "").trim(),
    state: stateSelect?.value || "",
    district: districtSelect?.value || ""
  };

  saveLocalPrefs(nextPrefs);

  if (currentSession && currentSession.user && hasDb()) {
    saveBtn.disabled = true;
    const { error } = await db
      .from("profiles")
      .update({
        full_name: nextPrefs.full_name || null,
        primary_crops: nextPrefs.primary_crops || [],
        state: nextPrefs.state || null,
        district: nextPrefs.district || null,
        lat: nextPrefs.lat,
        lng: nextPrefs.lng,
        preferred_lang: getLang()
      })
      .eq("id", currentSession.user.id);
    saveBtn.disabled = false;

    if (error) {
      setBanner("profile-status-banner", `Saved locally; cloud sync error: ${error.message}`, "badge-accent");
      return;
    }
  }

  setBanner("profile-status-banner", t("account.profile_saved", getLang()), "badge-up");
  loadWeather(true);
  loadMandiFeed();
  renderSchemesList();
}

// --------------------------------------------------------------------------
// Phase 5: Weather, News, Mandi Bhav, Schemes, Videos, Products & Eligibility
// --------------------------------------------------------------------------

async function resolveWeatherCoordsAsync() {
  if (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number") {
    const label = farmerPrefs.district
      ? `${farmerPrefs.district}`
      : `GPS (${farmerPrefs.lat.toFixed(2)}, ${farmerPrefs.lng.toFixed(2)})`;
    return { lat: farmerPrefs.lat, lng: farmerPrefs.lng, label };
  }

  const district = (farmerPrefs.district || "").trim();
  if (district) {
    if (DISTRICT_COORDS[district]) {
      const dc = DISTRICT_COORDS[district];
      return { lat: dc.lat, lng: dc.lng, label: district };
    }

    // Check cached geocoded district coords, otherwise resolve via Open-Meteo Geocoding
    try {
      const geoCache = JSON.parse(localStorage.getItem(GEOCODE_CACHE_KEY) || "{}");
      if (geoCache[district]) {
        return { lat: geoCache[district].lat, lng: geoCache[district].lng, label: district };
      }
      if (navigator.onLine) {
        const cleanName = district.replace(/\s*\(.*?\)\s*/g, "").trim();
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanName)}&count=1&countryCode=IN`;
        const res = await fetch(geoUrl);
        if (res.ok) {
          const json = await res.json();
          const hit = json?.results?.[0];
          if (hit && typeof hit.latitude === "number" && typeof hit.longitude === "number") {
            geoCache[district] = { lat: hit.latitude, lng: hit.longitude };
            localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(geoCache));
            return { lat: hit.latitude, lng: hit.longitude, label: district };
          }
        }
      }
    } catch {
      // fall through to default coords
    }
  }

  return {
    lat: Number(remoteWeatherConfig.default_lat ?? DEFAULT_COORDS.lat),
    lng: Number(remoteWeatherConfig.default_lng ?? DEFAULT_COORDS.lng),
    label: remoteWeatherConfig.default_label || DEFAULT_COORDS.label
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
        <div class="num" style="font-size:2rem; font-weight:700; color:var(--primary);">${tempC}°C</div>
        <div class="muted" style="font-size:0.9rem;">${escapeHtml(conditionText)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:0.9rem;">🌧️ ${t("home.rain_chance", lang)}: <strong class="num">${rainProb}%</strong></div>
        <div style="font-size:0.9rem;">💨 ${t("home.wind", lang)}: <strong class="num">${windKmh} km/h</strong></div>
      </div>
    </div>
    <div class="card-compact" style="background:var(--bg); padding:10px 12px; font-size:0.92rem;">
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
    `&current=temperature_2m,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=1&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  const json = await res.json();

  const current = json.current || {};
  const hourlyRain = Array.isArray(json.hourly?.precipitation_probability)
    ? Math.max(...json.hourly.precipitation_probability.slice(0, 12).map((n) => Number(n) || 0))
    : 0;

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
  const cacheKey = `${WEATHER_CACHE_KEY}_${coords.lat.toFixed(2)}_${coords.lng.toFixed(2)}`;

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
    localStorage.setItem(cacheKey, JSON.stringify(payload));
    renderWeatherData(payload);
  } catch {
    try {
      const fallbackRaw = localStorage.getItem(cacheKey);
      if (fallbackRaw) {
        renderWeatherData(JSON.parse(fallbackRaw));
        return;
      }
    } catch { /* ignore */ }

    const contentEl = document.getElementById("weather-content");
    if (contentEl) {
      contentEl.innerHTML = `<p class="muted">${getLang() === "hi" ? "मौसम की जानकारी अभी उपलब्ध नहीं है।" : "Weather data is currently unavailable."}</p>`;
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
  if (alertBox && alertTitle && alertSummary) {
    if (pinnedAlert) {
      alertTitle.textContent = lang === "en" ? (pinnedAlert.title_en || pinnedAlert.title_hi) : (pinnedAlert.title_hi || pinnedAlert.title_en);
      alertSummary.textContent = lang === "en" ? (pinnedAlert.summary_en || pinnedAlert.summary_hi || "") : (pinnedAlert.summary_hi || pinnedAlert.summary_en || "");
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
      const thumb = item.image_url
        ? `<img src="${escapeAttr(item.image_url)}" alt="${escapeAttr(title)}" style="width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : "";

      const sourceLink = isSafeHttpUrl(item.source_url)
        ? `<div style="margin-top:6px;"><a href="${escapeAttr(item.source_url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.85rem; font-weight:600;">${lang === "hi" ? "पूरा पढ़ें ↗" : "Read more ↗"}</a></div>`
        : "";

      return `
        <article class="card-compact row" style="align-items:flex-start;">
          ${thumb}
          <div style="flex:1;">
            <div class="row-between" style="gap:8px; flex-wrap:wrap;">
              <strong>${escapeHtml(title)}</strong>
              ${item.state ? `<span class="badge badge-info">${escapeHtml(item.state)}</span>` : ""}
            </div>
            ${summary ? `<p class="muted" style="margin-top:4px; font-size:0.9rem;">${escapeHtml(summary)}</p>` : ""}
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

function buildWhatsAppShareUrl(row) {
  const lang = getLang();
  const names = getMandiRowCropNames(row);
  const cropName = lang === "en" ? names.en : names.hi;
  const modal = Number(row.modal_price || 0);
  const minP = Number(row.min_price || 0);
  const maxP = Number(row.max_price || 0);

  const text = lang === "en"
    ? `KisanG Mandi Bhav: ${cropName} at ${row.mandi_name} (${row.district}) — Modal ₹${modal}/qtl (Min ₹${minP} - Max ₹${maxP}) on ${row.price_date}.`
    : `KisanG मंडी भाव: ${row.mandi_name} (${row.district}) में ${cropName} — मॉडल ₹${modal}/क्विंटल (न्यूनतम ₹${minP} - अधिकतम ₹${maxP}) [${row.price_date}]।`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function filterByMandiName(mandiName) {
  selectedMandiFilter = selectedMandiFilter === mandiName ? "" : (mandiName || "");
  const sel = document.getElementById("mandi-filter-select");
  if (sel) sel.value = selectedMandiFilter;
  if (selectedMandiFilter && remoteMandiApiConfig.enabled && navigator.onLine) {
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
  const locLabelEl = document.getElementById("mandi-location-label");
  if (!listEl) return;

  const lang = getLang();
  if (locLabelEl) {
    const activeLoc = [farmerPrefs.district, farmerPrefs.state].filter(Boolean).join(", ");
    if (activeLoc) {
      locLabelEl.textContent = lang === "hi" ? `📍 निकटतम मंडी: ${activeLoc}` : `📍 Nearest to: ${activeLoc}`;
    } else if (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number") {
      locLabelEl.textContent = `📍 GPS (${farmerPrefs.lat.toFixed(2)}, ${farmerPrefs.lng.toFixed(2)})`;
    } else {
      locLabelEl.textContent = lang === "hi" ? "📍 निकटतम भाव के लिए स्थान चुनें" : "📍 Select location for nearest mandi";
    }
  }

  populateMandiFilterSelect();

  const query = (document.getElementById("mandi-search-input")?.value || "").trim().toLowerCase();
  const savedSet = new Set(savedMandis);

  const filtered = mandiFeedCache.filter((row) => {
    if (mandiOnlySaved && !savedSet.has(row.mandi_name)) return false;
    if (selectedMandiFilter && (row.mandi_name || "").trim() !== selectedMandiFilter) return false;
    if (!query) return true;
    const names = getMandiRowCropNames(row);
    const cropHi = (names.hi || "").toLowerCase();
    const cropEn = (names.en || "").toLowerCase();
    const commodity = (row.commodity || "").toLowerCase();
    const mandi = (row.mandi_name || "").toLowerCase();
    const dist = (row.district || "").toLowerCase();
    const variety = (row.variety || "").toLowerCase();
    return cropHi.includes(query) || cropEn.includes(query) || commodity.includes(query) || mandi.includes(query) || dist.includes(query) || variety.includes(query);
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="card-compact"><p class="muted">${t("mandi.empty", lang)}</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((row) => {
      const names = getMandiRowCropNames(row);
      const cropName = lang === "en" ? names.en : names.hi;
      const showVarietyBadge = row.variety && row.variety.toLowerCase() !== cropName.toLowerCase() && row.variety.toLowerCase() !== (names.en || "").toLowerCase();
      const cropImg = row.crops?.image_url
        ? `<img src="${escapeAttr(row.crops.image_url)}" alt="${escapeAttr(cropName)}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : `<div style="width:52px;height:52px;border-radius:10px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.3rem;flex-shrink:0;">🌾</div>`;

      const diff = Number(row.price_diff || 0);
      const trendHtml =
        diff > 0
          ? `<span class="badge badge-up num">▲ ₹${diff}</span>`
          : diff < 0
          ? `<span class="badge badge-down num">▼ ₹${Math.abs(diff)}</span>`
          : `<span class="badge badge-info num">₹0</span>`;

      const isStarred = savedSet.has(row.mandi_name);
      const waUrl = buildWhatsAppShareUrl(row);
      const distBadge =
        row.distanceKm === 0
          ? `<span class="badge badge-up">📍 ${lang === "hi" ? "आपके ज़िले में" : "Your district"}</span>`
          : typeof row.distanceKm === "number" && Number.isFinite(row.distanceKm)
          ? `<span class="badge badge-info num">📍 ~${Math.round(row.distanceKm)} km</span>`
          : "";

      return `
        <div class="card-compact stack-sm">
          <div class="row-between" style="align-items:flex-start; gap:10px;">
            <div class="row">
              ${cropImg}
              <div>
                <div class="row" style="flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:1.05rem;">${escapeHtml(cropName)}</strong>
                  ${showVarietyBadge ? `<span class="badge badge-info">${escapeHtml(row.variety)}</span>` : ""}
                  ${row.isLiveApi ? `<span class="badge badge-accent">Live</span>` : ""}
                  ${distBadge}
                  ${trendHtml}
                </div>
                <div class="muted" style="font-size:0.86rem; margin-top:4px; display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
                  <button type="button" class="mandi-pill-btn" onclick="filterByMandiName('${escapeAttr(row.mandi_name)}')">${escapeHtml(row.mandi_name)}</button>
                  <span>${row.district ? escapeHtml(row.district) : ""}${row.state ? `, ${escapeHtml(row.state)}` : ""}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="chip ${isStarred ? "active" : ""}"
              style="min-height:40px; padding:0 12px;"
              onclick="toggleSavedMandi('${escapeAttr(row.mandi_name)}')"
              aria-label="Save mandi"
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
            <span class="muted" style="font-size:0.8rem;">${escapeHtml(row.price_date || "")}</span>
            ${
              remoteAppControls.show_whatsapp_share !== false
                ? `<a
                    href="${escapeAttr(waUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-outline"
                    style="min-height:40px; padding:0 14px; font-size:0.9rem; text-decoration:none; display:inline-flex; align-items:center; gap:6px;"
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
  if (!rawDate) return new Date().toISOString().slice(0, 10);
  const s = String(rawDate).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmY = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmY) {
    return `${dmY[3]}-${dmY[2].padStart(2, "0")}-${dmY[1].padStart(2, "0")}`;
  }
  return new Date().toISOString().slice(0, 10);
}

const COMMODITY_HI_EN_MAP = [
  { keys: ["wheat", "lokwan", "sharbati"], hi: "गेहूं", en: "Wheat" },
  { keys: ["paddy", "dhan", "rice", "basmati"], hi: "धान (चावल)", en: "Paddy (Rice)" },
  { keys: ["soyabean", "soybean"], hi: "सोयाबीन", en: "Soybean" },
  { keys: ["mustard", "sarson", "raya", "toriya"], hi: "सरसों", en: "Mustard" },
  { keys: ["cotton", "kapas"], hi: "कपास", en: "Cotton" },
  { keys: ["bengal gram", "gram", "chana", "kabuli chana"], hi: "चना", en: "Gram (Chana)" },
  { keys: ["maize", "makka", "corn"], hi: "मक्का", en: "Maize" },
  { keys: ["onion", "pyaz"], hi: "प्याज", en: "Onion" },
  { keys: ["garlic", "lahsun"], hi: "लहसुन", en: "Garlic" },
  { keys: ["potato", "aloo"], hi: "आलू", en: "Potato" },
  { keys: ["tomato", "tamatar"], hi: "टमाटर", en: "Tomato" },
  { keys: ["arhar", "tur", "red gram", "pigeon pea"], hi: "अरहर (तुअर)", en: "Arhar (Tur)" },
  { keys: ["moong", "green gram"], hi: "मूंग", en: "Moong (Green Gram)" },
  { keys: ["urad", "black gram"], hi: "उड़द", en: "Urad (Black Gram)" },
  { keys: ["masoor", "lentil"], hi: "मसूर", en: "Masoor (Lentil)" },
  { keys: ["groundnut", "peanut", "moongphali"], hi: "मूंगफली", en: "Groundnut" },
  { keys: ["sesamum", "sesame", "gingelly", "til"], hi: "तिल", en: "Sesamum (Til)" },
  { keys: ["sunflower", "surajmukhi"], hi: "सूरजमुखी", en: "Sunflower" },
  { keys: ["castor", "arandi"], hi: "अरंडी", en: "Castor Seed" },
  { keys: ["linseed", "alsi"], hi: "अलसी", en: "Linseed" },
  { keys: ["jowar", "sorghum"], hi: "ज्वार", en: "Jowar (Sorghum)" },
  { keys: ["bajra", "pearl millet", "cumbu"], hi: "बाजरा", en: "Bajra (Pearl Millet)" },
  { keys: ["barley", "jau"], hi: "जौ", en: "Barley" },
  { keys: ["ragi", "finger millet"], hi: "रागी", en: "Ragi" },
  { keys: ["sugarcane", "ganna"], hi: "गन्ना", en: "Sugarcane" },
  { keys: ["green chilli", "chilli", "chilly", "mirch"], hi: "हरी मिर्च", en: "Green Chilli" },
  { keys: ["dry chillies", "red chilli"], hi: "लाल मिर्च", en: "Dry Chilli" },
  { keys: ["coriander", "dhaniya"], hi: "धनिया", en: "Coriander" },
  { keys: ["turmeric", "haldi"], hi: "हल्दी", en: "Turmeric" },
  { keys: ["ginger", "adrak"], hi: "अदरक", en: "Ginger" },
  { keys: ["cummin", "cumin", "jeera"], hi: "जीरा", en: "Cumin (Jeera)" },
  { keys: ["methi", "fenugreek"], hi: "मेथी", en: "Fenugreek (Methi)" },
  { keys: ["ajwain"], hi: "अजवाइन", en: "Ajwain" },
  { keys: ["saunf", "fennel"], hi: "सौंफ", en: "Fennel (Saunf)" },
  { keys: ["brinjal", "eggplant", "baingan"], hi: "बैंगन", en: "Brinjal" },
  { keys: ["cauliflower", "phool gobhi"], hi: "फूलगोभी", en: "Cauliflower" },
  { keys: ["cabbage", "patta gobhi"], hi: "पत्तागोभी", en: "Cabbage" },
  { keys: ["bhindi", "ladies finger", "okra"], hi: "भिंडी", en: "Bhindi (Okra)" },
  { keys: ["peas", "matar"], hi: "मटर", en: "Peas" },
  { keys: ["bottle gourd", "lauki"], hi: "लौकी", en: "Bottle Gourd" },
  { keys: ["bitter gourd", "karela"], hi: "करेला", en: "Bitter Gourd" },
  { keys: ["ridge gourd", "tori", "turai"], hi: "तुरई", en: "Ridge Gourd" },
  { keys: ["sponge gourd", "gilki"], hi: "गिल्की", en: "Sponge Gourd" },
  { keys: ["pumpkin", "kaddu"], hi: "कद्दू", en: "Pumpkin" },
  { keys: ["cucumber", "kheera"], hi: "खीरा", en: "Cucumber" },
  { keys: ["carrot", "gajar"], hi: "गाजर", en: "Carrot" },
  { keys: ["radish", "mooli"], hi: "मूली", en: "Radish" },
  { keys: ["spinach", "palak"], hi: "पालक", en: "Spinach (Palak)" },
  { keys: ["capsicum", "shimla mirch"], hi: "शिमला मिर्च", en: "Capsicum" },
  { keys: ["french beans", "cluster beans", "guar", "beans", "sem"], hi: "फली / ग्वार", en: "Beans" },
  { keys: ["sweet potato", "shakarkand"], hi: "शकरकंद", en: "Sweet Potato" },
  { keys: ["lemon", "lime", "nimbu"], hi: "नींबू", en: "Lemon" },
  { keys: ["banana", "kela"], hi: "केला", en: "Banana" },
  { keys: ["apple", "seb"], hi: "सेब", en: "Apple" },
  { keys: ["mango", "aam"], hi: "आम", en: "Mango" },
  { keys: ["orange", "santra"], hi: "संतरा", en: "Orange" },
  { keys: ["mosambi", "sweet lime"], hi: "मौसमी", en: "Mosambi" },
  { keys: ["papaya", "papita"], hi: "पपीता", en: "Papaya" },
  { keys: ["pomegranate", "anar"], hi: "अनार", en: "Pomegranate" },
  { keys: ["guava", "amrood"], hi: "अमरूद", en: "Guava" },
  { keys: ["grapes", "angoor"], hi: "अंगूर", en: "Grapes" },
  { keys: ["water melon", "watermelon", "tarbooj"], hi: "तरबूज", en: "Watermelon" },
  { keys: ["musk melon", "muskmelon", "kharbooja"], hi: "खरबूजा", en: "Muskmelon" },
  { keys: ["coconut", "nariyal"], hi: "नारियल", en: "Coconut" },
  { keys: ["amla"], hi: "आंवला", en: "Amla" },
  { keys: ["tamarind", "imli"], hi: "इमली", en: "Tamarind" },
  { keys: ["jaggery", "gur"], hi: "गुड़", en: "Jaggery (Gur)" },
  { keys: ["betel", "pan"], hi: "पान", en: "Betel" },
  { keys: ["mahua"], hi: "महुआ", en: "Mahua" },
  { keys: ["tinda"], hi: "टिंडा", en: "Tinda" },
  { keys: ["parval", "pointed gourd"], hi: "परवल", en: "Pointed Gourd (Parwal)" },
  { keys: ["drumstick", "sahjan"], hi: "सहजन", en: "Drumstick" },
  { keys: ["yam", "suran", "jimikand"], hi: "सूरन (जिमीकंद)", en: "Yam (Suran)" },
  { keys: ["colocasia", "arvi"], hi: "अरबी", en: "Colocasia (Arbi)" },
  { keys: ["beetroot", "chukandar"], hi: "चुकंदर", en: "Beetroot" },
  { keys: ["jackfruit", "kathal"], hi: "कटहल", en: "Jackfruit" },
  { keys: ["pineapple", "ananas"], hi: "अनानास", en: "Pineapple" },
  { keys: ["chiku", "sapota"], hi: "चीकू", en: "Sapota (Chiku)" },
  { keys: ["ber"], hi: "बेर", en: "Ber" }
];

function matchCropRecord(commodityName) {
  const target = (commodityName || "").trim().toLowerCase();
  if (!target) return null;

  if (Array.isArray(cropsFeedCache) && cropsFeedCache.length > 0) {
    const exact = cropsFeedCache.find(
      (c) => (c.name_en || "").toLowerCase() === target || (c.name_hi || "").toLowerCase() === target
    );
    if (exact) return exact;
    const partial = cropsFeedCache.find(
      (c) => target.includes((c.name_en || "").toLowerCase()) || (c.name_en || "").toLowerCase().includes(target)
    );
    if (partial) return partial;
  }

  for (const entry of COMMODITY_HI_EN_MAP) {
    if (entry.keys.some((k) => target === k || target.includes(k))) {
      return { name_hi: entry.hi, name_en: entry.en, image_url: null };
    }
  }

  const builtIn = CROP_OPTIONS.find(
    (c) => c.en.toLowerCase() === target || c.hi.toLowerCase() === target || target.includes(c.key)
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
  if (!clean) return null;

  const builtInKey = Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === clean.toLowerCase());
  if (builtInKey) return DISTRICT_COORDS[builtInKey];

  try {
    const geoCache = JSON.parse(localStorage.getItem(GEOCODE_CACHE_KEY) || "{}");
    const cachedKey = Object.keys(geoCache).find((k) => k.toLowerCase() === clean.toLowerCase());
    if (cachedKey) return geoCache[cachedKey];

    if (allowNetwork && navigator.onLine) {
      const q = stateName ? `${clean}, ${stateName}` : clean;
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&countryCode=IN`;
      const res = await fetch(geoUrl);
      if (res.ok) {
        const json = await res.json();
        const hit = json?.results?.[0];
        if (hit && typeof hit.latitude === "number" && typeof hit.longitude === "number") {
          geoCache[clean] = { lat: hit.latitude, lng: hit.longitude };
          localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(geoCache));
          return geoCache[clean];
        }
      }
    }
  } catch {
    // ignore geocode cache errors
  }
  return null;
}

function mapRawMandiRecord(r, idx, defaultState = "") {
  const commodity = String(pickMandiField(r, ["commodity", "Commodity", "crop", "crop_name"]) || "Crop").trim();
  const modalRaw = pickMandiField(r, ["modal_price", "Modal_Price", "modal_x0020_price", "modal"]);
  const minRaw = pickMandiField(r, ["min_price", "Min_Price", "min_x0020_price", "min"]);
  const maxRaw = pickMandiField(r, ["max_price", "Max_Price", "max_x0020_price", "max"]);
  const modal = Number(modalRaw || 0);
  const minP = Number(minRaw !== "" ? minRaw : modal);
  const maxP = Number(maxRaw !== "" ? maxRaw : modal);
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
    min_price: Number.isFinite(minP) ? minP : 0,
    max_price: Number.isFinite(maxP) ? maxP : 0,
    modal_price: Number.isFinite(modal) ? modal : 0,
    price_diff: Number(r.price_diff || 0) || 0,
    price_date: parseMandiApiDateToIso(arrivalDate),
    isLiveApi: true
  };
}

async function queryDataGovMandi(cfg, limit, stateFilter, districtFilter, marketFilter = "") {
  const params = new URLSearchParams({
    "api-key": cfg.api_key,
    format: "json",
    limit: String(limit)
  });
  if (stateFilter) params.set("filters[state]", stateFilter);
  if (districtFilter) params.set("filters[district]", districtFilter);
  if (marketFilter) params.set("filters[market]", marketFilter);
  if (cfg.commodity) params.set("filters[commodity]", cfg.commodity);

  const url = `https://api.data.gov.in/resource/${encodeURIComponent(cfg.resource)}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json.records) ? json.records : [];
}

async function fetchLiveMandiApiRecords() {
  const cfg = remoteMandiApiConfig;
  if (!cfg.enabled || !navigator.onLine || !cfg.resource) return [];

  const baseLimit = Math.min(100, Math.max(1, Number(cfg.limit || 20)));
  // Fetch enough rows (up to 100) for district/mandi so ALL crops listed by that mandi load
  const fullMandiLimit = Math.max(baseLimit, 100);
  const farmerState = (farmerPrefs.state || "").trim();
  const farmerDistrict = (farmerPrefs.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").trim();

  try {
    if (cfg.provider === "datagovin") {
      if (!cfg.api_key) return [];
      const collected = [];
      const seen = new Set();
      const pushUnique = (rawList, fallbackState) => {
        rawList.forEach((r) => {
          const mapped = mapRawMandiRecord(r, collected.length, fallbackState);
          const k = `${mapped.commodity.toLowerCase()}|${(mapped.variety || "").toLowerCase()}|${mapped.mandi_name.toLowerCase()}|${mapped.price_date}`;
          if (!seen.has(k)) {
            seen.add(k);
            collected.push(mapped);
          }
        });
      };

      // If farmer selected a specific mandi, fetch ALL crops listed by that mandi
      if (selectedMandiFilter) {
        const marketRows = await queryDataGovMandi(cfg, fullMandiLimit, farmerState, "", selectedMandiFilter);
        pushUnique(marketRows, farmerState);
      }

      // Tier 1: Exact farmer district (+ state if known) — load all crops across district mandis
      if (farmerDistrict) {
        const distRows = await queryDataGovMandi(cfg, fullMandiLimit, farmerState, farmerDistrict);
        pushUnique(distRows, farmerState);
      }

      // Tier 2: Neighboring mandis in the farmer's state (or admin-configured state)
      const targetState = farmerState || (cfg.state || "").trim();
      if (collected.length < fullMandiLimit && targetState) {
        const stateRows = await queryDataGovMandi(cfg, fullMandiLimit, targetState, "");
        pushUnique(stateRows, targetState);
      }

      // Tier 3: Fallback unfiltered feed if neither district nor state returned rows
      if (collected.length === 0) {
        const fallbackRows = await queryDataGovMandi(cfg, fullMandiLimit, cfg.state || "", "");
        pushUnique(fallbackRows, cfg.state || "");
      }

      return collected;
    }

    if (!isSafeHttpUrl(cfg.resource)) return [];
    const headers = {};
    if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
    const res = await fetch(cfg.resource, { headers });
    if (!res.ok) return [];
    const json = await res.json();
    const rows = Array.isArray(json)
      ? json
      : Array.isArray(json.records)
      ? json.records
      : Array.isArray(json.data)
      ? json.data
      : [];

    return rows.slice(0, fullMandiLimit).map((r, idx) => mapRawMandiRecord(r, idx, cfg.state || ""));
  } catch {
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
  const merged = [...dbRows];
  const seenKeys = new Set(
    dbRows.map((r) => {
      const cName = (r.crops?.name_en || r.variety || "").toLowerCase();
      return `${cName}|${(r.variety || "").toLowerCase()}|${(r.mandi_name || "").toLowerCase()}|${r.price_date || ""}`;
    })
  );

  liveRows.forEach((lr) => {
    const key = `${(lr.commodity || "").toLowerCase()}|${(lr.variety || "").toLowerCase()}|${(lr.mandi_name || "").toLowerCase()}|${lr.price_date || ""}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(lr);
    }
  });

  // Compute distance from farmer location for nearest-mandi sorting
  const fState = (farmerPrefs.state || "").trim().toLowerCase();
  const fDist = (farmerPrefs.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
  const hasExplicitLocation = Boolean(
    fState || fDist || (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number")
  );

  if (hasExplicitLocation && merged.length > 0) {
    // Geocode up to 6 uncached districts in the current batch so neighboring mandis sort by km
    const uniqueDistricts = [];
    const seenDist = new Set();
    for (const row of merged) {
      const d = (row.district || "").trim();
      if (d && !seenDist.has(d.toLowerCase())) {
        seenDist.add(d.toLowerCase());
        uniqueDistricts.push({ district: d, state: row.state || "" });
      }
    }

    let networkLookups = 0;
    const coordsByDistrict = {};
    for (const item of uniqueDistricts) {
      const cached = await resolveDistrictCoordsCached(item.district, item.state, false);
      if (cached) {
        coordsByDistrict[item.district.toLowerCase()] = cached;
      } else if (networkLookups < 6 && navigator.onLine) {
        networkLookups++;
        const fetched = await resolveDistrictCoordsCached(item.district, item.state, true);
        if (fetched) coordsByDistrict[item.district.toLowerCase()] = fetched;
      }
    }

    merged.forEach((row) => {
      const rDist = (row.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
      if (fDist && rDist && (rDist === fDist || rDist.includes(fDist) || fDist.includes(rDist))) {
        row.distanceKm = 0;
      } else if (rDist && coordsByDistrict[rDist] && farmerCoords) {
        row.distanceKm = haversineKm(
          farmerCoords.lat,
          farmerCoords.lng,
          coordsByDistrict[rDist].lat,
          coordsByDistrict[rDist].lng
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

  if (merged.length > 0 || !dbRes.error) {
    lastMandiFetchAt = Date.now();
    mandiFeedCache = merged;
    saveFeedSnapshot("mandi", merged);
    renderMandiList();
  }
}

function openSchemeSheet(schemeId) {
  const scheme = schemesFeedCache.find((s) => s.id === schemeId);
  const backdrop = document.getElementById("scheme-modal-backdrop");
  if (!scheme || !backdrop) return;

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
  document.body.style.overflow = "hidden";
}

function closeSchemeSheet() {
  const backdrop = document.getElementById("scheme-modal-backdrop");
  if (backdrop) {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }
  document.body.style.overflow = "";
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
          ? `<span class="badge badge-up">Active</span>`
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
            <button type="button" style="min-height:42px; padding:0 16px; font-size:0.92rem;" onclick="openSchemeSheet('${escapeAttr(s.id)}')">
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

function playEmbeddedVideo(containerId, youtubeId, title) {
  const host = document.getElementById(containerId);
  if (!host || !youtubeId) return;
  host.innerHTML = `
    <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:10px;">
      <iframe
        src="https://www.youtube-nocookie.com/embed/${escapeAttr(youtubeId)}?autoplay=1"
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
  if (videosFeedCache.length === 0) {
    listEl.innerHTML = `<div class="card-compact"><p class="muted">${lang === "hi" ? "अभी कोई वीडियो उपलब्ध नहीं है।" : "No farming videos available right now."}</p></div>`;
    return;
  }

  listEl.innerHTML = videosFeedCache
    .map((v, idx) => {
      const title = lang === "en" ? (v.title_en || v.title_hi) : (v.title_hi || v.title_en);
      const playerId = `yt-player-${idx}-${v.id.slice(0, 8)}`;
      const thumbUrl = `https://img.youtube.com/vi/${escapeAttr(v.youtube_video_id)}/hqdefault.jpg`;

      return `
        <div class="card-compact stack-sm">
          <div id="${playerId}">
            <button
              type="button"
              onclick="playEmbeddedVideo('${escapeAttr(playerId)}', '${escapeAttr(v.youtube_video_id)}', '${escapeAttr(title)}')"
              style="all:unset; cursor:pointer; display:block; width:100%; position:relative;"
            >
              <img
                src="${thumbUrl}"
                alt="${escapeAttr(title)}"
                style="width:100%; max-height:220px; object-fit:cover; border-radius:10px; border:1px solid var(--border); display:block;"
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

async function toggleNotifyMe(productId) {
  const already = isProductNotified(productId);
  const nextState = !already;

  if (nextState) localNotifiedProducts.add(productId);
  else localNotifiedProducts.delete(productId);
  saveJsonArray(LOCAL_NOTIFY_KEY, Array.from(localNotifiedProducts));

  if (currentSession && currentSession.user && hasDb()) {
    if (nextState) {
      await db.from("product_interest").upsert(
        { product_id: productId, user_id: currentSession.user.id },
        { onConflict: "product_id,user_id" }
      );
      remoteNotifiedProducts.add(productId);
    } else {
      await db
        .from("product_interest")
        .delete()
        .eq("product_id", productId)
        .eq("user_id", currentSession.user.id);
      remoteNotifiedProducts.delete(productId);
    }
  }

  renderProductsList();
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

      const imgHtml = p.image_url
        ? `<img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(name)}" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
        : `<div style="width:64px;height:64px;border-radius:10px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.5rem;flex-shrink:0;">📦</div>`;

      return `
        <div class="card-compact stack-sm">
          <div class="row" style="align-items:flex-start;">
            ${imgHtml}
            <div style="flex:1;">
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
              style="min-height:42px; padding:0 16px; font-size:0.92rem;"
              onclick="toggleNotifyMe('${escapeAttr(p.id)}')"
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
  document.getElementById("videos-list")?.parentElement?.classList.toggle("hidden", !showVideos);

  // Support card
  const supportCard = document.getElementById("support-help-card");
  const supportRow = document.getElementById("support-links-row");
  if (supportCard && supportRow) {
    const phone = (remoteAppControls.support_phone || "").trim();
    const waDigits = (remoteAppControls.support_whatsapp || "").replace(/\D/g, "");
    const buttons = [];
    if (phone) {
      buttons.push(
        `<a href="tel:${escapeAttr(phone)}" class="btn btn-outline" style="flex:1; min-width:140px; text-decoration:none;">📞 ${escapeHtml(phone)}</a>`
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
  const land = document.getElementById("elig-land")?.value;
  const bank = document.getElementById("elig-bank")?.value;
  const tax = document.getElementById("elig-tax")?.value;
  const resultEl = document.getElementById("eligibility-result");
  if (!resultEl) return;

  const lang = getLang();
  const isHi = lang === "hi";
  const reasons = [];

  if (land !== "yes") {
    reasons.push(isHi ? "कृषि भूमि आवश्यक है।" : "Agricultural land ownership is required.");
  }
  if (bank !== "yes") {
    reasons.push(isHi ? "बैंक खाते का आधार e-KYC पूरा होना चाहिए।" : "Bank account must have Aadhaar e-KYC completed.");
  }
  if (tax === "yes") {
    reasons.push(isHi ? "आयकरदाता होने पर कई केंद्र/राज्य लाभों में अपात्रता हो सकती है।" : "Income taxpayers may be excluded from certain schemes.");
  }

  resultEl.classList.remove("hidden");
  if (reasons.length === 0) {
    resultEl.innerHTML = `
      <span class="badge badge-up" style="margin-bottom:6px;">✓ ${isHi ? "संभावित पात्र" : "Likely Eligible"}</span>
      <p style="font-size:0.92rem;">${isHi ? "आप किसान योजनाओं (जैसे PM-KISAN व फसल/उपार्जन पंजीयन) के लिए प्राथमिक शर्तें पूरी करते हैं। पोर्टल टैब में आवश्यक दस्तावेज़ देखें।" : "You meet the basic criteria for key farmer schemes. Check required documents under the Schemes tab."}</p>
    `;
  } else {
    resultEl.innerHTML = `
      <span class="badge badge-accent" style="margin-bottom:6px;">! ${isHi ? "ध्यान दें" : "Check Requirements"}</span>
      <ul style="padding-left:18px; font-size:0.92rem;">${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
    `;
  }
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
      const cName = m.crops ? (lang === "en" ? (m.crops.name_en || m.crops.name_hi) : (m.crops.name_hi || m.crops.name_en)) : (m.variety || "Crop");
      return `${cName} @ ${m.mandi_name}: ₹${m.modal_price}/qtl (${m.price_date})`;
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
    const hi = (m.crops?.name_hi || "").toLowerCase();
    const en = (m.crops?.name_en || "").toLowerCase();
    const mandi = (m.mandi_name || "").toLowerCase();
    const variety = (m.variety || "").toLowerCase();
    return (hi && q.includes(hi)) || (en && q.includes(en)) || (mandi && q.includes(mandi)) || (variety && q.includes(variety));
  });

  if (matchingMandi.length > 0 || mentionsMandi) {
    const rows = (matchingMandi.length > 0 ? matchingMandi : mandiFeedCache).slice(0, 3);
    if (rows.length > 0) {
      const rateLines = rows.map((r) => {
        const cName = r.crops ? (isHi ? (r.crops.name_hi || r.crops.name_en) : (r.crops.name_en || r.crops.name_hi)) : (r.variety || "Crop");
        return `• ${cName} — ${r.mandi_name} (${r.district}): ₹${Number(r.modal_price)}/qtl (${r.min_price}–${r.max_price}) [${r.price_date}]`;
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
        if (!error && data && typeof data.reply === "string" && data.reply.trim()) {
          return data.reply.trim();
        }
      } catch {
        // fall through to local guidance
      }
    }

    // 2. Direct Google Gemini REST API (when enabled by admin)
    if (provider === "gemini" && cfg.client_direct && cfg.api_key) {
      try {
        const modelName = cfg.model || "gemini-2.5-flash";
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.api_key)}`;
        const contents = [
          ...recentHistory.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.text }]
          })),
          { role: "user", parts: [{ text: question }] }
        ];
        const res = await fetch(url, {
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
        }
      } catch {
        // fall through to local guidance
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
        const res = await fetch(endpoint, {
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
        }
      } catch {
        // fall through to local guidance
      }
    }

    // 4. Custom JSON Webhook (when enabled by admin)
    if (provider === "custom_webhook" && cfg.client_direct && isSafeHttpUrl(cfg.endpoint)) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
        const res = await fetch(cfg.endpoint, {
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
        }
      } catch {
        // fall through to local guidance
      }
    }
  }

  return buildLocalAssistantReply(question);
}

function openAiDrawer() {
  ensureAiWelcomeMessage();
  renderAiMessages();
  const backdrop = document.getElementById("ai-drawer-backdrop");
  if (backdrop) {
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
  }
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("ai-chat-input")?.focus(), 220);
}

function closeAiDrawer() {
  if (activeSpeechRecognition) {
    try { activeSpeechRecognition.stop(); } catch { /* ignore */ }
    activeSpeechRecognition = null;
  }
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");

  const backdrop = document.getElementById("ai-drawer-backdrop");
  if (backdrop) {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }
  document.body.style.overflow = "";
}

async function handleAiQuestionSubmit(rawText) {
  const text = (rawText || "").trim();
  if (!text || aiGenerating) return;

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
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: reply });
  } catch {
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: buildLocalAssistantReply(text) });
  } finally {
    aiGenerating = false;
    if (sendBtn) sendBtn.disabled = false;
    renderAiMessages();
  }
}

window.onNativeVoiceResult = function (transcript) {
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");
  const text = String(transcript || "").trim();
  if (text) {
    handleAiQuestionSubmit(text);
  }
};

window.onNativeVoiceError = function () {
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

  setBanner("ai-voice-status", `🎤 ${t("ai.listening", lang)}`, "badge-up");

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    if (inputEl && transcript) {
      inputEl.value = transcript;
      handleAiQuestionSubmit(transcript);
      inputEl.value = "";
    }
  };

  recognition.onerror = () => {
    setBanner(
      "ai-voice-status",
      lang === "hi" ? "आवाज़ स्पष्ट नहीं सुनाई दी। कृपया दोबारा प्रयास करें या लिखें।" : "Couldn't capture speech clearly. Try again or type.",
      "badge-accent"
    );
  };

  recognition.onend = () => {
    activeSpeechRecognition = null;
    setTimeout(() => {
      if (voiceStatus && !voiceStatus.textContent.includes(t("ai.mic_unsupported", getLang()))) {
        voiceStatus.classList.add("hidden");
      }
    }, 1500);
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

async function initKisanGApp() {
  applyTranslations();
  switchTab("home");
  registerServiceWorker();
  syncProfileFormFromPrefs();
  syncOfflineBanner();

  window.addEventListener("online", () => {
    syncOfflineBanner();
    loadPublicAppSettings();
    loadWeather(true);
    loadCropsFeed();
    loadNewsFeed();
    loadMandiFeed();
    loadSchemesAndLinks();
    loadVideosAndProducts();
  });
  window.addEventListener("offline", syncOfflineBanner);

  // Bottom navigation tabs
  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  // Quick tiles & header location chip
  document.querySelectorAll("[data-tab-target]").forEach((el) => {
    el.addEventListener("click", () => switchTab(el.getAttribute("data-tab-target")));
  });

  const eligBtn = document.getElementById("open-eligibility-btn");
  if (eligBtn) {
    eligBtn.addEventListener("click", () => {
      switchTab("account");
      document.getElementById("eligibility-checker-card")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const prodTileBtn = document.getElementById("open-products-tile-btn");
  if (prodTileBtn) {
    prodTileBtn.addEventListener("click", () => {
      switchTab("videos");
      document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
    });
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

  // Mandi search, mandi filter, refresh & saved toggle
  const mandiFilterSelect = document.getElementById("mandi-filter-select");
  if (mandiFilterSelect) {
    mandiFilterSelect.addEventListener("change", () => {
      selectedMandiFilter = mandiFilterSelect.value;
      if (selectedMandiFilter && remoteMandiApiConfig.enabled && navigator.onLine) {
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
      await loadPublicAppSettings();
      await loadMandiFeed();
      mandiRefreshBtn.disabled = false;
    });
  }

  const mandiSavedBtn = document.getElementById("mandi-saved-toggle");
  if (mandiSavedBtn) {
    mandiSavedBtn.addEventListener("click", () => {
      mandiOnlySaved = !mandiOnlySaved;
      mandiSavedBtn.classList.toggle("active", mandiOnlySaved);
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
      closeSchemeSheet();
      closeAiDrawer();
    }
  });

  // Eligibility checker button
  const checkEligBtn = document.getElementById("check-eligibility-btn");
  if (checkEligBtn) checkEligBtn.addEventListener("click", evaluateEligibility);

  // Onboarding controls
  const stateSelect = document.getElementById("state-select");
  if (stateSelect) {
    stateSelect.addEventListener("change", () => {
      farmerPrefs.state = stateSelect.value;
      farmerPrefs.district = "";
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      populateDistrictDropdown(farmerPrefs.state, "");
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
      loadWeather(true);
      selectedMandiFilter = "";
      loadMandiFeed();
      renderSchemesList();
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

  const saveProfileBtn = document.getElementById("save-profile-btn");
  if (saveProfileBtn) saveProfileBtn.addEventListener("click", saveFarmerProfile);

  // OTP controls
  const sendOtpBtn = document.getElementById("send-otp-btn");
  const verifyOtpBtn = document.getElementById("verify-otp-btn");
  const changePhoneBtn = document.getElementById("change-phone-btn");
  const logoutFarmerBtn = document.getElementById("farmer-logout-btn");
  const phoneInput = document.getElementById("otp-phone-input");
  const otpInput = document.getElementById("otp-code-input");

  if (hasDb() && sendOtpBtn && verifyOtpBtn) {
    const { data: { session } } = await db.auth.getSession();
    renderOtpAuthState(session);
    if (session?.user) await hydrateProfileFromSupabase(session.user);

    if (phoneInput) {
      phoneInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          sendOtpBtn.click();
        }
      });
    }
    if (otpInput) {
      otpInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          verifyOtpBtn.click();
        }
      });
    }

    db.auth.onAuthStateChange(async (_event, nextSession) => {
      renderOtpAuthState(nextSession);
      if (nextSession?.user) {
        await hydrateProfileFromSupabase(nextSession.user);
        await loadVideosAndProducts();
      }
    });

    sendOtpBtn.addEventListener("click", async () => {
      setBanner("otp-status-banner", "");
      const e164 = normalizeIndianPhone(phoneInput.value);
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
      const { error } = await db.auth.signInWithOtp({ phone: e164 });
      sendOtpBtn.disabled = false;

      if (error) {
        setBanner("otp-status-banner", error.message, "badge-down");
        return;
      }

      pendingE164Phone = e164;
      renderOtpAuthState(null);
      setBanner("otp-status-banner", `${t("account.otp_sent")} (${e164})`, "badge-up");
      if (otpInput) otpInput.focus();
    });

    verifyOtpBtn.addEventListener("click", async () => {
      setBanner("otp-status-banner", "");
      const token = (otpInput.value || "").replace(/\D/g, "").trim();
      if (!pendingE164Phone || token.length < 4) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi" ? "कृपया सही OTP दर्ज करें।" : "Please enter the OTP code.",
          "badge-down"
        );
        return;
      }

      verifyOtpBtn.disabled = true;
      const { data, error } = await db.auth.verifyOtp({
        phone: pendingE164Phone,
        token,
        type: "sms"
      });
      verifyOtpBtn.disabled = false;

      if (error) {
        setBanner("otp-status-banner", error.message, "badge-down");
        return;
      }

      otpInput.value = "";
      setBanner(
        "otp-status-banner",
        getLang() === "hi" ? "सफलतापूर्वक लॉग इन हो गया!" : "Logged in successfully!",
        "badge-up"
      );
      renderOtpAuthState(data.session);
      if (data.session?.user) {
        await hydrateProfileFromSupabase(data.session.user);
        await loadVideosAndProducts();
      }
    });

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
        pendingE164Phone = "";
        remoteNotifiedProducts = new Set();
        await db.auth.signOut();
        setBanner("otp-status-banner", "");
        renderOtpAuthState(null);
        renderProductsList();
      });
    }
  }

  // Load Admin-managed Settings & Crops first so live Mandi API matches crops & settings immediately
  await Promise.all([loadPublicAppSettings(), loadCropsFeed()]);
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
