// ==========================================================================
// KisanG — Farmer App Shell, Onboarding, Core Screens & AI Assistant
// (Phases 2, 4, 5 & 6)
// ==========================================================================

const VALID_TABS = ["home", "mandi", "videos", "schemes", "account", "location", "eligibility", "crop-care", "weather"];
const PRIMARY_TABS = ["home", "mandi", "videos", "schemes", "account"];
const PREFS_STORAGE_KEY = "kisang_farmer_prefs";
const SAVED_MANDIS_KEY = "kisang_saved_mandis";
const LOCAL_NOTIFY_KEY = "kisang_product_notify";
const WEATHER_CACHE_KEY = "kisang_weather_cache_v2";
const FEEDS_CACHE_KEY = "kisang_feeds_cache_v1";
const GEOCODE_CACHE_KEY = "kisang_geocode_cache_v1";
const CROP_CARE_STORAGE_KEY = "kisang_crop_care_plans_v1";
const CROP_CARE_AI_CACHE_KEY = "kisang_crop_care_ai_cache_v1";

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

const CROP_CATEGORIES = [
  { key: "grain", hi: "अनाज", en: "Cereals & Grains" },
  { key: "pulse", hi: "दालें", en: "Pulses" },
  { key: "oilseed", hi: "तिलहन", en: "Oilseeds" },
  { key: "cash_crop", hi: "नकदी फसलें", en: "Cash Crops" },
  { key: "vegetable", hi: "सब्ज़ियां", en: "Vegetables" },
  { key: "fruit_spice", hi: "फल व मसाले", en: "Fruits & Spices" }
];

const CROP_OPTIONS = [
  // Cereals & Grains
  { key: "wheat", hi: "गेहूं", en: "Wheat", category: "grain" },
  { key: "paddy", hi: "धान", en: "Paddy (Rice)", category: "grain" },
  { key: "maize", hi: "मक्का", en: "Maize", category: "grain" },
  { key: "bajra", hi: "बाजरा", en: "Bajra (Pearl Millet)", category: "grain" },
  { key: "jowar", hi: "ज्वार", en: "Jowar (Sorghum)", category: "grain" },
  // Pulses
  { key: "gram", hi: "चना", en: "Gram (Chana)", category: "pulse" },
  { key: "arhar", hi: "अरहर (तुअर)", en: "Arhar (Tur)", category: "pulse" },
  { key: "moong", hi: "मूंग", en: "Moong (Green Gram)", category: "pulse" },
  { key: "urad", hi: "उड़द", en: "Urad (Black Gram)", category: "pulse" },
  { key: "masoor", hi: "मसूर", en: "Masoor (Lentil)", category: "pulse" },
  // Oilseeds
  { key: "soybean", hi: "सोयाबीन", en: "Soybean", category: "oilseed" },
  { key: "mustard", hi: "सरसों", en: "Mustard", category: "oilseed" },
  { key: "groundnut", hi: "मूंगफली", en: "Groundnut", category: "oilseed" },
  { key: "sesame", hi: "तिल", en: "Sesame (Til)", category: "oilseed" },
  // Cash Crops
  { key: "cotton", hi: "कपास", en: "Cotton", category: "cash_crop" },
  { key: "sugarcane", hi: "गन्ना", en: "Sugarcane", category: "cash_crop" },
  // Vegetables
  { key: "onion", hi: "प्याज", en: "Onion", category: "vegetable" },
  { key: "garlic", hi: "लहसुन", en: "Garlic", category: "vegetable" },
  { key: "potato", hi: "आलू", en: "Potato", category: "vegetable" },
  { key: "tomato", hi: "टमाटर", en: "Tomato", category: "vegetable" },
  { key: "chilli", hi: "मिर्च", en: "Chilli", category: "vegetable" },
  // Fruits & Spices
  { key: "coriander", hi: "धनिया", en: "Coriander", category: "fruit_spice" },
  { key: "cumin", hi: "जीरा", en: "Cumin (Jeera)", category: "fruit_spice" },
  { key: "turmeric", hi: "हल्दी", en: "Turmeric", category: "fruit_spice" },
  { key: "banana", hi: "केला", en: "Banana", category: "fruit_spice" },
  { key: "mango", hi: "आम", en: "Mango", category: "fruit_spice" }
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
  "mp": "Madhya Pradesh",
  "m.p.": "Madhya Pradesh",
  "up": "Uttar Pradesh",
  "u.p.": "Uttar Pradesh",
  "uk": "Uttarakhand",
  "hp": "Himachal Pradesh",
  "ap": "Andhra Pradesh",
  "cg": "Chhattisgarh",
  "chattisgarh": "Chhattisgarh",
  "mh": "Maharashtra",
  "rj": "Rajasthan",
  "pb": "Punjab",
  "hr": "Haryana",
  "br": "Bihar",
  "jh": "Jharkhand",
  "gj": "Gujarat",
  "tn": "Tamil Nadu",
  "ka": "Karnataka",
  "kl": "Kerala",
  "wb": "West Bengal",
  "od": "Odisha",
  "ts": "Telangana",
  "tg": "Telangana",
  "as": "Assam",
  "ga": "Goa",
  "dl": "Delhi",
  "jk": "Jammu and Kashmir",
  "j&k": "Jammu and Kashmir",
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
  "mehsana": "Mahesana",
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
  "amroha": "Jyotiba Phule Nagar",
  "jyotiba phule nagar": "Amroha",
  "narmadapuram": "Hoshangabad",
  "hoshangabad": "Narmadapuram",
  "korea": "Koriya",
  "koriya": "Korea"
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
let selectedMandiCropFilter = "";
let mandiPriceUnit = "qtl";
let mandiSortBy = "nearest";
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
  maintenance_msg_en: "",
  otp_provider: "msg91_widget",
  msg91_widget_id: "",
  msg91_token_auth: ""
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

let remotePromoPosters = [];
let remoteBroadcastNotifications = [];
let remoteUiAssets = {
  popular_crops: ["wheat", "soybean", "paddy", "gram", "maize", "tomato", "onion", "potato", "cotton"]
};

function applyUiAssetsToDOM() {
  if (typeof getUiAssetUrl !== "function") return;
  document.querySelectorAll("[data-ui-asset]").forEach((img) => {
    const key = img.getAttribute("data-ui-asset");
    if (!key) return;
    const url = getUiAssetUrl(key, remoteUiAssets);
    if (url && img.getAttribute("src") !== url) {
      img.onerror = () => {
        const fb = typeof UI_DEFAULT_ART !== "undefined" ? UI_DEFAULT_ART[key] : "";
        if (fb && img.getAttribute("src") !== fb) img.setAttribute("src", fb);
      };
      img.setAttribute("src", url);
    }
  });
}

const SEEN_NOTIFS_KEY = "kisang_seen_notifs_v1";
const READ_NOTIFS_KEY = "kisang_read_notifs_v1";
let otpResendTimerId = null;
let otpResendRemaining = 0;
let webOtpAbortController = null;
let latestNativePermStatus = null;

let lastMandiFetchAt = 0;
let weatherRequestSeq = 0;
let mandiRequestSeq = 0;
let gpsRequestSeq = 0;
let careAiRequestSeq = 0;
let voiceSessionSeq = 0;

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

window.kisangImgFallback = function (imgEl) {
  if (!imgEl) return;
  imgEl.onerror = null;
  const fb = imgEl.getAttribute("data-fallback-src");
  if (fb && imgEl.getAttribute("src") !== fb) {
    imgEl.setAttribute("src", fb);
  } else {
    imgEl.style.display = "none";
  }
};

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

function formatLocalIsoDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

const LOADER_PRESETS = {
  weather: {
    icon: "🌤️",
    hiTitle: "ताज़ा मौसम लाया जा रहा है...",
    enTitle: "Fetching live weather...",
    hiSteps: ["तापमान और बारिश के आसार जुड़ रहे हैं...", "हवा की रफ़्तार व छिड़काव सलाह जांची जा रही है...", "अगले 7 दिन का पूर्वानुमान तैयार हो रहा है..."],
    enSteps: ["Checking live temperature & rain probability...", "Evaluating wind speed & spray window...", "Preparing 7-day advance forecast..."]
  },
  news: {
    icon: "📰",
    hiTitle: "ताज़ा खेती खबरें आ रही हैं...",
    enTitle: "Loading agri news & updates...",
    hiSteps: ["कृषि समाचार और राज्य अलर्ट लोड हो रहे हैं...", "नई घोषणाएं और मौसम सूचना जांची जा रही है..."],
    enSteps: ["Fetching farming news and state alerts...", "Checking recent agricultural advisories..."]
  },
  mandi: {
    icon: "🌾",
    hiTitle: "नज़दीकी मंडी के भाव खोजे जा रहे हैं...",
    enTitle: "Fetching nearest mandi rates...",
    hiSteps: ["आपके ज़िले की मंडियां मिलाई जा रही हैं...", "ताज़ा मॉडल, न्यूनतम व अधिकतम भाव आ रहे हैं...", "दूरी के अनुसार सबसे पास की मंडी ऊपर लगाई जा रही है..."],
    enSteps: ["Matching markets near your district...", "Loading latest modal, min & max rates...", "Sorting closest mandis first..."]
  },
  schemes: {
    icon: "🏛️",
    hiTitle: "सरकारी योजनाएं लोड हो रही हैं...",
    enTitle: "Loading government schemes...",
    hiSteps: ["केंद्र व राज्य योजनाओं की सूची आ रही है...", "आधिकारिक आवेदन पोर्टल व दस्तावेज़ जुड़ रहे हैं..."],
    enSteps: ["Fetching Central & State schemes...", "Loading official portal links & documents..."]
  },
  videos: {
    icon: "🎬",
    hiTitle: "खेती के वीडियो तैयार हो रहे हैं...",
    enTitle: "Loading farming videos...",
    hiSteps: ["विशेषज्ञ खेती गाइड वीडियो लोड हो रहे हैं...", "चैनल व वीडियो थंबनेल जुड़ रहे हैं..."],
    enSteps: ["Loading expert agronomy videos...", "Preparing video guides..."]
  },
  products: {
    icon: "📦",
    hiTitle: "किसानजी उत्पाद लोड हो रहे हैं...",
    enTitle: "Loading KisanG products...",
    hiSteps: ["खाद, बीज व स्मार्ट कृषि उत्पाद आ रहे हैं...", "किसानों की रुचि और लॉन्च जानकारी जुड़ रही है..."],
    enSteps: ["Fetching KisanG tools & agri products...", "Checking availability updates..."]
  },
  crop_care: {
    icon: "🌱",
    hiTitle: "KisanG AI Mitra सलाह तैयार कर रहा है...",
    enTitle: "KisanG AI Mitra is crafting your crop plan...",
    hiSteps: ["फसल की अवस्था और आज के मौसम का मिलान हो रहा है...", "आपके खेत के क्षेत्रफल के अनुसार खाद-सिंचाई गणना जारी है...", "रोग बचाव व छिड़काव का सही समय जोड़ा जा रहा है..."],
    enSteps: ["Analyzing crop stage with local weather...", "Calculating irrigation & fertilizer schedule...", "Preparing spray timing & yield tips..."]
  }
};

const activeLoaderTimers = new WeakMap();

function stopDynamicLoader(container) {
  if (!container) return;
  const prevTimer = activeLoaderTimers.get(container);
  if (prevTimer) {
    clearInterval(prevTimer);
    activeLoaderTimers.delete(container);
  }
}

function renderDynamicLoader(container, presetKey, opts = {}) {
  if (!container) return;
  stopDynamicLoader(container);
  const preset = LOADER_PRESETS[presetKey] || LOADER_PRESETS.news;
  const lang = getLang();
  const isHi = lang === "hi";
  const title = opts.title || (isHi ? preset.hiTitle : preset.enTitle);
  const steps = (isHi ? preset.hiSteps : preset.enSteps) || [];
  const icon = opts.icon || preset.icon || "🌱";
  const heroCls = opts.isHero ? " is-hero" : "";

  container.innerHTML = `
    <div class="kisang-loader-card${heroCls}" role="status" aria-live="polite">
      <div class="kisang-loader-row">
        <div class="kisang-orb"><span class="kisang-orb-icon" aria-hidden="true">${icon}</span></div>
        <div style="min-width:0; flex:1;">
          <div class="kisang-loader-title">${escapeHtml(title)}</div>
          <div class="kisang-loader-sub" data-loader-step="1">${escapeHtml(steps[0] || "")}</div>
        </div>
      </div>
      <div class="kisang-progress-track"><div class="kisang-progress-fill"></div></div>
    </div>
  `;

  if (steps.length > 1) {
    let idx = 0;
    const stepEl = container.querySelector("[data-loader-step]");
    const timer = setInterval(() => {
      if (!stepEl || !stepEl.isConnected || !container.contains(stepEl)) {
        stopDynamicLoader(container);
        return;
      }
      idx = (idx + 1) % steps.length;
      stepEl.textContent = steps[idx];
    }, 1600);
    activeLoaderTimers.set(container, timer);
  }
}

function openExternalUrlSafe(url) {
  if (!isSafeHttpUrl(url)) return;
  const cleanUrl = url.trim();
  if (window.KisanAndroid && typeof window.KisanAndroid.openExternalUrl === "function") {
    window.KisanAndroid.openExternalUrl(cleanUrl);
    return;
  }
  window.open(cleanUrl, "_blank", "noopener,noreferrer");
}

function getActiveMatchingPosters() {
  const today = formatLocalIsoDate();
  const farmerStateNorm = farmerPrefs.state ? matchStateName(farmerPrefs.state).toLowerCase() : "";
  return (Array.isArray(remotePromoPosters) ? remotePromoPosters : [])
    .filter((p) => {
      if (!p || p.is_active === false) return false;
      if (p.expires_at) {
        const expMatch = String(p.expires_at).trim().match(/^(\d{4}-\d{2}-\d{2})/);
        if (expMatch && expMatch[1] < today) return false;
      }
      const targetState = (p.target_state || "").trim();
      if (!targetState) return true;
      if (!farmerStateNorm) return false;
      return matchStateName(targetState).toLowerCase() === farmerStateNorm;
    })
    .sort((a, b) => Number(a.priority ?? 100) - Number(b.priority ?? 100));
}

function renderPromoPosters() {
  const container = document.getElementById("home-posters-container");
  if (!container) return;
  const lang = getLang();
  const isHi = lang === "hi";
  const posters = getActiveMatchingPosters();
  if (posters.length === 0) {
    container.classList.add("hidden");
    container.innerHTML = "";
    return;
  }
  container.classList.remove("hidden");
  container.innerHTML = posters.map((p, idx) => {
    const title = isHi ? (p.title_hi || p.title_en) : (p.title_en || p.title_hi);
    const sub = isHi ? (p.subtitle_hi || p.subtitle_en || "") : (p.subtitle_en || p.subtitle_hi || "");
    const badge = isHi ? (p.badge_hi || p.badge_en || "📢 जरूरी सूचना") : (p.badge_en || p.badge_hi || "📢 Important");
    const cta = isHi ? (p.cta_hi || p.cta_en || "यहाँ क्लिक करें →") : (p.cta_en || p.cta_hi || "Click Here →");
    const actionTarget = (p.action_url || "").trim();
    const isActionable = (p.action_type === "internal_tab" && VALID_TABS.includes(actionTarget)) ||
      (p.action_type !== "internal_tab" && isSafeHttpUrl(actionTarget));
    const themeCls = ["theme-saffron", "theme-emerald", "theme-royal", "theme-crimson"].includes(`theme-${p.theme}`)
      ? `theme-${p.theme}`
      : "theme-saffron";
    const imgHtml = isSafeHttpUrl(p.image_url)
      ? `<img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(title)}" class="promo-poster-img" onerror="this.style.display='none'" />`
      : "";
    const tag = isActionable ? "button" : "div";
    const tagAttrs = isActionable
      ? `type="button" class="promo-poster-card ${themeCls}" data-promo-poster-idx="${idx}"`
      : `class="promo-poster-card ${themeCls}" style="cursor:default;"`;
    return `
      <${tag} ${tagAttrs}>
        ${imgHtml}
        <div class="row-between" style="flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="promo-poster-pill">${escapeHtml(badge)}</span>
          ${p.target_state ? `<span class="promo-poster-pill">📍 ${escapeHtml(p.target_state)}</span>` : ""}
        </div>
        <div style="font-size:1.05rem; font-weight:700; line-height:1.44;">${escapeHtml(title)}</div>
        ${sub ? `<p style="font-size:0.88rem; color:rgba(255,255,255,0.94); margin-top:4px; line-height:1.45;">${escapeHtml(sub)}</p>` : ""}
        ${isActionable ? `<div style="margin-top:10px;"><span class="promo-poster-cta">${escapeHtml(cta)}</span></div>` : ""}
      </${tag}>
    `;
  }).join("");
}

function syncNativeBackgroundPrefs() {
  if (window.KisanAndroid && typeof window.KisanAndroid.syncBackgroundPrefs === "function") {
    try {
      window.KisanAndroid.syncBackgroundPrefs(
        farmerPrefs.state || "",
        getLang(),
        typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "",
        typeof SUPABASE_ANON_KEY !== "undefined" ? SUPABASE_ANON_KEY : ""
      );
    } catch {
      // ignore bridge errors on older shells
    }
  }
}

function saveLocalPrefs(nextPrefs) {
  farmerPrefs = { ...defaultPrefs(), ...nextPrefs };
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(farmerPrefs));
  } catch {
    // ignore storage quota errors
  }
  try { aiChatReplyCache.clear(); localStorage.removeItem("kisang_ai_chat_cache_v1"); } catch {}
  updateHeaderLocationLabel();
  syncNativeBackgroundPrefs();
  if (typeof renderPromoPosters === "function") renderPromoPosters();
  if (typeof updateNotifBellAndInbox === "function") updateNotifBellAndInbox();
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
  if (typeof renderCropCareScreen === "function") {
    renderCropCareScreen();
  }
  if (latestWeatherSnapshot) {
    renderWeatherData(latestWeatherSnapshot);
  } else if (typeof renderAdvanceWeatherScreen === "function") {
    renderAdvanceWeatherScreen();
  }
  syncProfileFormFromPrefs();
  applyAppSettingsToUI();
  if (typeof updateNotifBellAndInbox === "function") updateNotifBellAndInbox();
  if (typeof refreshPermissionsStatusUI === "function") refreshPermissionsStatusUI();
  syncNativeBackgroundPrefs();
  ensureAiWelcomeMessage();
  renderAiMessages();
}

function syncBodyScrollLock() {
  const schemeOpen = document.getElementById("scheme-modal-backdrop")?.classList.contains("is-open");
  const aiOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  const notifOpen = document.getElementById("notif-drawer-backdrop")?.classList.contains("is-open");
  const locked = Boolean(schemeOpen || aiOpen || notifOpen);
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
  if (targetTab === "crop-care" && typeof renderCropCareScreen === "function") {
    renderCropCareScreen();
  }
  if (targetTab === "weather" && typeof renderAdvanceWeatherScreen === "function") {
    renderAdvanceWeatherScreen();
    const needsForecastFetch = !latestWeatherSnapshot ||
      (!Array.isArray(latestWeatherSnapshot.daily) && (remoteWeatherConfig.provider || "open_meteo") === "open_meteo");
    if (needsForecastFetch) {
      loadWeather(true);
    }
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
  if (authGateMode === "login") {
    if (pendingE164Phone) {
      abortWebOtpAutofill();
      stopOtpResendCooldown();
      pendingE164Phone = "";
      const otpInput = document.getElementById("otp-code-input");
      if (otpInput) otpInput.value = "";
      document.querySelectorAll("#otp-boxes-row .otp-digit-box").forEach((b) => {
        b.value = "";
        b.classList.remove("is-filled");
      });
      setBanner("otp-status-banner", "");
      renderOtpAuthState(null);
      return "HANDLED";
    }
    return "EXIT";
  }
  if (authGateMode === "checking" || authGateMode === "onboarding") {
    return "EXIT";
  }
  const aiBackdrop = document.getElementById("ai-drawer-backdrop");
  if (aiBackdrop && aiBackdrop.classList.contains("is-open")) {
    closeAiDrawer();
    return "HANDLED";
  }
  const notifBackdrop = document.getElementById("notif-drawer-backdrop");
  if (notifBackdrop && notifBackdrop.classList.contains("is-open")) {
    closeNotifDrawer();
    return "HANDLED";
  }
  const schemeBackdrop = document.getElementById("scheme-modal-backdrop");
  if (schemeBackdrop && schemeBackdrop.classList.contains("is-open")) {
    closeSchemeSheet();
    return "HANDLED";
  }
  if (activeTab === "location" || activeTab === "eligibility" || activeTab === "crop-care" || activeTab === "weather") {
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
// Phase 4: Mandatory OTP Gate, Onboarding, Categorized Crops & Cloud Sync
// --------------------------------------------------------------------------

let authGateMode = "checking"; // checking | login | onboarding | ready
let lastHydratedUserId = "";
let profileHydratePromises = {};
let bootFeedsStarted = false;
let pendingNotifOpen = null;
let profileSyncTimer = null;
let pendingProfileSyncPatch = {};
let activeCropPickerCategory = "grain";
const cropPickerSearchQueries = {};

function setAuthViewMode(mode) {
  authGateMode = mode;
  document.body.classList.remove("auth-checking", "auth-required", "auth-onboarding");
  if (mode === "checking") document.body.classList.add("auth-checking");
  else if (mode === "login") document.body.classList.add("auth-required");
  else if (mode === "onboarding") document.body.classList.add("auth-onboarding");

  if (mode === "login" && navigator.onLine) {
    const otpCfg = getActiveOtpConfig();
    if (otpCfg.provider === "msg91_widget" && otpCfg.widgetId && otpCfg.tokenAuth) {
      ensureMsg91WidgetReady(otpCfg).catch(() => {});
    }
  }
  if (window.KisanAndroid && typeof window.KisanAndroid.setAuthLoggedIn === "function") {
    try {
      window.KisanAndroid.setAuthLoggedIn(mode === "onboarding" || mode === "ready");
    } catch { /* ignore */ }
  }
  if (mode !== "checking" && window.KisanAndroid && typeof window.KisanAndroid.onAppReady === "function") {
    try {
      window.KisanAndroid.onAppReady();
    } catch { /* ignore */ }
  }
}

function isFarmerOnboardingComplete() {
  const hasName = Boolean((farmerPrefs.full_name || "").trim());
  const hasLoc = Boolean((farmerPrefs.state || "").trim()) ||
    (typeof farmerPrefs.lat === "number" && Number.isFinite(farmerPrefs.lat));
  return hasName && hasLoc;
}

function formatDisplayPhone(rawPhone) {
  const s = String(rawPhone || "").trim();
  if (!s) return "";
  const digits = s.replace(/\D/g, "");
  if (digits.length >= 10 && !s.startsWith("+")) return `+${digits}`;
  return s;
}

const OPTIONAL_PROFILE_COLUMNS = ["saved_mandis", "crop_care_plans"];

function isMissingProfileColumnError(err) {
  const msg = String(err?.message || err || "").toLowerCase();
  const code = String(err?.code || "");
  if (code === "42703" || code === "PGRST204") return true;
  return (msg.includes("column") || msg.includes("schema cache")) &&
    OPTIONAL_PROFILE_COLUMNS.some((col) => msg.includes(col));
}

function omitOptionalProfileCols(fields) {
  const copy = { ...(fields || {}) };
  OPTIONAL_PROFILE_COLUMNS.forEach((col) => delete copy[col]);
  return copy;
}

async function selectOwnProfileSafe(userId) {
  const fullCols = "phone, full_name, primary_crops, state, district, lat, lng, preferred_lang, saved_mandis, crop_care_plans";
  const baseCols = "phone, full_name, primary_crops, state, district, lat, lng, preferred_lang";
  let res = await db.from("profiles").select(fullCols).eq("id", userId).maybeSingle();
  if (res.error && isMissingProfileColumnError(res.error)) {
    res = await db.from("profiles").select(baseCols).eq("id", userId).maybeSingle();
  }
  return res;
}

async function saveOwnProfileFieldsSafe(userId, rawFields) {
  const sanitize = (obj) => {
    const clean = { ...(obj || {}) };
    delete clean.id;
    delete clean.is_admin;
    delete clean.phone;
    return clean;
  };
  const attemptSave = async (fields) => {
    if (!fields || Object.keys(fields).length === 0) return { error: null };
    const upd = await db.from("profiles").update(fields).eq("id", userId).select("id");
    if (upd.error) return { error: upd.error };
    if (Array.isArray(upd.data) && upd.data.length > 0) return { error: null };
    const ins = await db.from("profiles").insert({ id: userId, ...fields }).select("id");
    return { error: ins.error || null };
  };

  const payload = sanitize(rawFields);
  let res = await attemptSave(payload);
  if (res.error && isMissingProfileColumnError(res.error)) {
    res = await attemptSave(omitOptionalProfileCols(payload));
  }
  return res;
}

function queueProfileCloudSync(patch) {
  if (!currentSession?.user?.id || !hasDb() || !patch || typeof patch !== "object") return;
  pendingProfileSyncPatch = { ...pendingProfileSyncPatch, ...patch };
  if (profileSyncTimer) clearTimeout(profileSyncTimer);
  const uid = currentSession.user.id;
  profileSyncTimer = setTimeout(async () => {
    const body = { ...pendingProfileSyncPatch };
    pendingProfileSyncPatch = {};
    profileSyncTimer = null;
    if (!currentSession?.user?.id || currentSession.user.id !== uid || !hasDb()) return;
    try {
      const { error } = await saveOwnProfileFieldsSafe(uid, body);
      if (error) console.warn("Background profile sync failed:", error.message);
    } catch (err) {
      console.warn("Background profile sync failed:", err);
    }
  }, 550);
}

function flushProfileCloudSyncNow() {
  if (profileSyncTimer) {
    clearTimeout(profileSyncTimer);
    profileSyncTimer = null;
  }
  pendingProfileSyncPatch = {};
}

function resetLocalSessionState(clearFeeds = false) {
  flushProfileCloudSyncNow();
  abortWebOtpAutofill();
  stopOtpResendCooldown();
  lastHydratedUserId = "";
  profileHydratePromises = {};
  pendingE164Phone = "";
  remoteNotifiedProducts = new Set();
  localNotifiedProducts = new Set();
  savedMandis = [];
  selectedMandiFilter = "";
  selectedMandiCropFilter = "";
  mandiPriceUnit = "qtl";
  mandiSortBy = "nearest";
  mandiOnlySaved = false;
  activeCareCropKey = "";
  saveCropCarePlans({});
  saveJsonArray(SAVED_MANDIS_KEY, []);
  saveJsonArray(LOCAL_NOTIFY_KEY, []);
  try {
    localStorage.removeItem(CROP_CARE_AI_CACHE_KEY);
    if (clearFeeds) localStorage.removeItem(FEEDS_CACHE_KEY);
  } catch { /* ignore */ }
  saveLocalPrefs(defaultPrefs());
  const phoneInp = document.getElementById("otp-phone-input");
  const distSearch = document.getElementById("district-search-input");
  const mandiSearch = document.getElementById("mandi-search-input");
  const mandiCropSel = document.getElementById("mandi-crop-select");
  const mandiSortSel = document.getElementById("mandi-sort-select");
  const mandiSavedBtn = document.getElementById("mandi-saved-toggle");
  const onbNameInp = document.getElementById("onb-name-input");
  if (phoneInp) phoneInp.value = "";
  if (onbNameInp) onbNameInp.value = "";
  if (distSearch) distSearch.value = "";
  if (mandiSearch) mandiSearch.value = "";
  if (mandiCropSel) mandiCropSel.value = "";
  if (mandiSortSel) mandiSortSel.value = "nearest";
  if (mandiSavedBtn) {
    mandiSavedBtn.classList.remove("active");
    mandiSavedBtn.setAttribute("aria-pressed", "false");
  }
  document.querySelectorAll("[data-mandi-unit]").forEach((b) => {
    const isQtl = b.getAttribute("data-mandi-unit") === "qtl";
    b.classList.toggle("active", isQtl);
    b.setAttribute("aria-pressed", isQtl ? "true" : "false");
  });
  document.querySelectorAll("#otp-boxes-row .otp-digit-box").forEach((b) => {
    b.value = "";
    b.classList.remove("is-filled");
  });
  const otpCodeInp = document.getElementById("otp-code-input");
  if (otpCodeInp) otpCodeInp.value = "";
  document.getElementById("care-ai-output")?.classList.add("hidden");
  aiInitialized = false;
  aiMessages = [];
  ensureAiWelcomeMessage();
  renderAiMessages();
  syncProfileFormFromPrefs();
  syncOnboardingFormFromPrefs();
}

function startAuthenticatedAppSession() {
  setAuthViewMode("ready");
  syncNativeBackgroundPrefs();
  updateNotifBellAndInbox();
  refreshPermissionsStatusUI();

  if (!bootFeedsStarted) {
    bootFeedsStarted = true;
    switchTab("home");
    loadWeather(false);
    loadNewsFeed();
    loadSchemesAndLinks();
    loadVideosAndProducts();
    Promise.race([
      Promise.all([loadPublicAppSettings(), loadCropsFeed()]),
      new Promise((resolve) => setTimeout(resolve, 2500))
    ])
      .catch((err) => console.warn("Initial settings/crops fetch warning:", err))
      .finally(() => {
        loadMandiFeed();
      });
  } else {
    renderCropCareScreen();
    renderSchemesList();
    loadWeather(true);
    loadMandiFeed();
    loadVideosAndProducts();
    dispatchNewNotificationsToSystem();
  }

  if (window.KisanAndroid && typeof window.KisanAndroid.requestPostLoginPermissions === "function") {
    try { window.KisanAndroid.requestPostLoginPermissions(); } catch { /* ignore */ }
  }
  if (pendingNotifOpen) {
    const queued = pendingNotifOpen;
    pendingNotifOpen = null;
    handleNotificationAction(queued.actionType, queued.actionUrl, queued.notifId);
  }
}

function enterPostOtpFlow() {
  if (isFarmerOnboardingComplete()) {
    startAuthenticatedAppSession();
  } else {
    syncOnboardingFormFromPrefs();
    setAuthViewMode("onboarding");
  }
}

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
  const phoneCtaWrap = document.getElementById("otp-phone-cta-wrap");
  const verifyOtpBtnEl = document.getElementById("verify-otp-btn");
  const backToPhoneBtn = document.getElementById("otp-back-to-phone-btn");
  const sentDisplay = document.getElementById("otp-sent-number-display");
  const sessionBox = document.getElementById("otp-session-box");
  const currentPhoneEl = document.getElementById("otp-current-phone");
  const onbPhoneBadge = document.getElementById("onb-phone-badge");

  const resolvedPhone = formatDisplayPhone(
    session?.user?.phone || session?.user?.user_metadata?.phone || farmerPrefs.phone || pendingE164Phone
  );

  if (session && session.user) {
    if (sessionBox) sessionBox.classList.remove("hidden");
    if (phoneStep) phoneStep.classList.remove("hidden");
    if (verifyStep) verifyStep.classList.add("hidden");
    if (phoneCtaWrap) phoneCtaWrap.classList.remove("hidden");
    if (verifyOtpBtnEl) verifyOtpBtnEl.classList.add("hidden");
    if (backToPhoneBtn) backToPhoneBtn.classList.add("hidden");
    const fallbackFarmer = getLang() === "hi" ? "सत्यापित किसान" : "Verified Farmer";
    if (currentPhoneEl) currentPhoneEl.textContent = resolvedPhone || fallbackFarmer;
    if (onbPhoneBadge) onbPhoneBadge.textContent = resolvedPhone || fallbackFarmer;
  } else {
    if (sessionBox) sessionBox.classList.add("hidden");
    if (phoneStep && verifyStep) {
      if (pendingE164Phone) {
        phoneStep.classList.add("hidden");
        verifyStep.classList.remove("hidden");
        if (phoneCtaWrap) phoneCtaWrap.classList.add("hidden");
        if (verifyOtpBtnEl) verifyOtpBtnEl.classList.remove("hidden");
        if (backToPhoneBtn) backToPhoneBtn.classList.remove("hidden");
        if (sentDisplay) sentDisplay.textContent = pendingE164Phone.replace(/^\+91/, "");
      } else {
        verifyStep.classList.add("hidden");
        phoneStep.classList.remove("hidden");
        if (phoneCtaWrap) phoneCtaWrap.classList.remove("hidden");
        if (verifyOtpBtnEl) verifyOtpBtnEl.classList.add("hidden");
        if (backToPhoneBtn) backToPhoneBtn.classList.add("hidden");
      }
    }
  }
}

function normalizeCropCategoryKey(rawCat, nameHint = "") {
  const c = String(rawCat || "").trim().toLowerCase();
  if (["grain", "cereal", "cereals", "millet", "millets"].includes(c)) return "grain";
  if (["pulse", "pulses", "dal"].includes(c)) return "pulse";
  if (["oilseed", "oilseeds"].includes(c)) return "oilseed";
  if (["cash_crop", "cash", "fibre", "fiber", "commercial"].includes(c)) return "cash_crop";
  if (["vegetable", "vegetables", "veg"].includes(c)) return "vegetable";
  if (["fruit_spice", "fruit", "fruits", "spice", "spices"].includes(c)) return "fruit_spice";

  const n = String(nameHint || "").toLowerCase();
  if (/groundnut|peanut|मूंगफली/.test(n)) return "oilseed";
  if (/turmeric|haldi|हल्दी/.test(n)) return "fruit_spice";
  if (/cotton|sugarcane|कपास|गन्ना|tobacco|jute/.test(n)) return "cash_crop";
  if (/(?:^|[^a-z])(gram|chana|arhar|tur|moong|urad|masoor|lentil)(?:[^a-z]|$)|चना|अरहर|तुअर|मूंग|उड़द|मसूर/.test(n)) return "pulse";
  if (/soy|mustard|sarson|sesame|तिल|सोया|सरसों/.test(n)) return "oilseed";
  if (/onion|garlic|potato|tomato|chilli|brinjal|okra|प्याज|प्याज़|लहसुन|आलू|टमाटर|मिर्च/.test(n)) return "vegetable";
  if (/coriander|cumin|jeera|banana|mango|धनिया|जीरा|केला|आम/.test(n)) return "fruit_spice";
  return "grain";
}

function getEffectiveCropOptions() {
  const merged = CROP_OPTIONS.map((c) => ({ ...c }));
  if (Array.isArray(cropsFeedCache) && cropsFeedCache.length > 0) {
    cropsFeedCache.forEach((c) => {
      if (c.is_active === false) return;
      const enLower = (c.name_en || "").trim().toLowerCase();
      const canon = typeof normalizeCareCropKey === "function" ? normalizeCareCropKey(c.name_en || c.name_hi) : enLower;
      const existing = merged.find(
        (m) =>
          m.key === canon ||
          m.key === enLower ||
          m.en.toLowerCase() === enLower ||
          m.hi.replace(/ूँ/g, "ूं") === (c.name_hi || "").replace(/ूँ/g, "ूं")
      );
      if (existing) {
        if (c.category) existing.category = normalizeCropCategoryKey(c.category, c.name_en || c.name_hi);
        if (c.image_url) existing.image_url = c.image_url;
      } else if (c.name_hi || c.name_en) {
        merged.push({
          key: canon || enLower || c.id,
          hi: c.name_hi || c.name_en,
          en: c.name_en || c.name_hi,
          category: normalizeCropCategoryKey(c.category, c.name_en || c.name_hi),
          image_url: c.image_url || ""
        });
      }
    });
  }
  return merged;
}

const cropPickerActiveCategories = {};

function getPickerCategory(containerId) {
  return cropPickerActiveCategories[containerId] || activeCropPickerCategory || "grain";
}

function ensureCropPickerDelegatedListener(container, attrName) {
  if (!container || container.dataset.cropBound === "1") return;
  container.dataset.cropBound = "1";

  container.addEventListener("click", (e) => {
    const catBtn = e.target.closest("[data-crop-cat]");
    if (catBtn) {
      const chosen = catBtn.getAttribute("data-crop-cat") || "grain";
      cropPickerActiveCategories[container.id] = chosen;
      activeCropPickerCategory = chosen;
      cropPickerSearchQueries[container.id] = "";
      renderCategorizedCropPicker(container.id, attrName, { focusCat: chosen });
      return;
    }
    const cropBtn = e.target.closest(`[${attrName}]`);
    if (cropBtn) {
      const key = cropBtn.getAttribute(attrName);
      if (!key) return;
      const current = new Set(farmerPrefs.primary_crops || []);
      if (current.has(key)) current.delete(key);
      else current.add(key);
      farmerPrefs.primary_crops = Array.from(current);
      saveLocalPrefs(farmerPrefs);
      if (authGateMode === "ready") {
        queueProfileCloudSync({ primary_crops: farmerPrefs.primary_crops });
      }
      renderCropChips();
      if (typeof renderCropCareScreen === "function") renderCropCareScreen();
    }
  });

  container.addEventListener("keydown", (e) => {
    const tabBtn = e.target.closest("[data-crop-cat]");
    if (!tabBtn) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = Array.from(container.querySelectorAll("[data-crop-cat]"));
    const idx = tabs.indexOf(tabBtn);
    if (idx < 0) return;
    e.preventDefault();
    const nextIdx = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
    const nextCat = tabs[nextIdx]?.getAttribute("data-crop-cat");
    if (nextCat) {
      cropPickerActiveCategories[container.id] = nextCat;
      activeCropPickerCategory = nextCat;
      cropPickerSearchQueries[container.id] = "";
      renderCategorizedCropPicker(container.id, attrName, { focusCat: nextCat });
    }
  });

  container.addEventListener("input", (e) => {
    const searchEl = e.target.closest("[data-crop-search]");
    if (!searchEl) return;
    cropPickerSearchQueries[container.id] = searchEl.value || "";
    const grid = container.querySelector(".crop-cat-grid");
    if (grid) {
      grid.innerHTML = buildCategoryCropButtonsHtml(container.id, attrName);
    }
  });
}

function renderCropCircleButtonHtml(crop, attrName, isSelected, lang) {
  const isHi = lang === "hi";
  const label = isHi ? crop.hi : crop.en;
  const imgUrl = typeof getCropIllustrationUrl === "function"
    ? getCropIllustrationUrl(crop.key || crop.en, crop.image_url)
    : "";
  const fallbackSvg = typeof getCropIllustrationUrl === "function" ? getCropIllustrationUrl(crop.key || crop.en, "") : "";
  return `
    <button
      type="button"
      class="crop-circle-card ${isSelected ? "active" : ""}"
      ${attrName}="${escapeAttr(crop.key)}"
      aria-pressed="${isSelected ? "true" : "false"}"
    >
      <span class="crop-circle-ring">
        <img src="${escapeAttr(imgUrl)}" data-fallback-src="${escapeAttr(fallbackSvg)}" alt="${escapeAttr(label)}" onerror="kisangImgFallback(this)" />
        ${isSelected ? `<span class="crop-circle-check" aria-hidden="true">✓</span>` : ""}
      </span>
      <span class="crop-circle-name">${escapeHtml(label)}</span>
    </button>
  `;
}

function buildCategoryCropButtonsHtml(containerId, attrName) {
  const lang = getLang();
  const selectedSet = new Set(farmerPrefs.primary_crops || []);
  const options = getEffectiveCropOptions();
  const q = (cropPickerSearchQueries[containerId] || "").trim().toLowerCase();
  const activeCat = getPickerCategory(containerId);

  const filtered = q
    ? options.filter((c) =>
        String(c.hi || "").toLowerCase().includes(q) ||
        String(c.en || "").toLowerCase().includes(q) ||
        String(c.key || "").toLowerCase().includes(q)
      )
    : options.filter((c) => c.category === activeCat);

  if (filtered.length === 0) {
    const emptyMsg = q ? t("crops.empty_search", lang) : t("crops.empty_cat", lang);
    return `<p class="muted" style="grid-column:1 / -1; font-size:0.86rem; padding:4px 0;">${escapeHtml(emptyMsg)}</p>`;
  }

  return filtered
    .map((crop) => renderCropCircleButtonHtml(crop, attrName, selectedSet.has(crop.key), lang))
    .join("");
}

function renderCategorizedCropPicker(containerId, attrName, opts = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  ensureCropPickerDelegatedListener(container, attrName);

  const prevTabScroll = container.querySelector(".crop-cat-tabs")?.scrollLeft || 0;
  const lang = getLang();
  const isHi = lang === "hi";
  const options = getEffectiveCropOptions();
  const selectedKeys = farmerPrefs.primary_crops || [];
  const selectedSet = new Set(selectedKeys);

  let activeCat = getPickerCategory(containerId);
  if (!CROP_CATEGORIES.some((cat) => cat.key === activeCat)) {
    activeCat = "grain";
    cropPickerActiveCategories[containerId] = "grain";
  }

  const optByKey = new Map(options.map((o) => [o.key, o]));
  const removeVerb = t("crops.remove_action", lang);
  const selectedStripHtml = selectedKeys.length > 0
    ? `
      <div class="crop-selected-circles">
        ${selectedKeys
          .map((k) => {
            const item = optByKey.get(k);
            const lbl = item ? (isHi ? item.hi : item.en) : k;
            const imgUrl = typeof getCropIllustrationUrl === "function"
              ? getCropIllustrationUrl(k, item?.image_url || "")
              : "";
            const fbSvg = typeof getCropIllustrationUrl === "function" ? getCropIllustrationUrl(k, "") : "";
            const ariaTxt = `${removeVerb} ${lbl}`;
            return `
              <button type="button" class="crop-selected-circle-btn" ${attrName}="${escapeAttr(k)}" title="${escapeAttr(ariaTxt)}" aria-label="${escapeAttr(ariaTxt)}">
                <img src="${escapeAttr(imgUrl)}" data-fallback-src="${escapeAttr(fbSvg)}" alt="${escapeAttr(lbl)}" onerror="kisangImgFallback(this)" />
                <span class="crop-selected-x" aria-hidden="true">✕</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `
    : "";

  const popularKeys = Array.isArray(remoteUiAssets.popular_crops) && remoteUiAssets.popular_crops.length > 0
    ? remoteUiAssets.popular_crops
    : ["wheat", "soybean", "paddy", "gram", "maize", "tomato", "onion", "potato", "cotton"];
  const popSeen = new Set();
  const popularCrops = [];
  for (const pk of popularKeys) {
    const pkLow = String(pk || "").toLowerCase().trim();
    const match = options.find((o) => String(o.key || "").toLowerCase() === pkLow || String(o.en || "").toLowerCase() === pkLow);
    if (match && !popSeen.has(match.key)) {
      popSeen.add(match.key);
      popularCrops.push(match);
      if (popularCrops.length >= 9) break;
    }
  }

  const popularHtml = popularCrops.length > 0
    ? `
      <div class="stack-sm">
        <h3 style="font-size:1.05rem;">${escapeHtml(t("crops.popular_heading", lang))}</h3>
        <div class="crop-circle-grid">
          ${popularCrops.map((crop) => renderCropCircleButtonHtml(crop, attrName, selectedSet.has(crop.key), lang)).join("")}
        </div>
      </div>
    `
    : "";

  const tabsHtml = CROP_CATEGORIES.map((cat) => {
    const catCrops = options.filter((o) => o.category === cat.key);
    const selInCat = catCrops.filter((o) => selectedSet.has(o.key)).length;
    const catLabel = isHi ? cat.hi : cat.en;
    const badge = selInCat > 0 ? ` (${selInCat}✓)` : "";
    const isAct = cat.key === activeCat;
    return `
      <button type="button" role="tab" aria-selected="${isAct ? "true" : "false"}" class="crop-cat-tab ${isAct ? "active" : ""}" data-crop-cat="${escapeAttr(cat.key)}">
        ${escapeHtml(catLabel + badge)}
      </button>
    `;
  }).join("");

  const searchVal = cropPickerSearchQueries[containerId] || "";
  const activeFocusWasSearch = document.activeElement?.getAttribute?.("data-crop-search") === containerId;

  container.innerHTML = `
    <div class="crop-picker-wrap">
      ${selectedStripHtml}
      ${popularHtml}
      <div class="stack-sm" style="padding-top:4px;">
        <h3 style="font-size:1rem;">${escapeHtml(t("crops.categories_heading", lang))}</h3>
        <div class="crop-cat-tabs" role="tablist">${tabsHtml}</div>
        <input
          type="search"
          class="crop-cat-search"
          data-crop-search="${escapeAttr(containerId)}"
          aria-label="${escapeAttr(t("crops.search_placeholder", lang))}"
          placeholder="${escapeAttr(t("crops.search_placeholder", lang))}"
          value="${escapeAttr(searchVal)}"
        />
        <div class="crop-circle-grid crop-cat-grid">
          ${buildCategoryCropButtonsHtml(containerId, attrName)}
        </div>
      </div>
    </div>
  `;

  const tabsEl = container.querySelector(".crop-cat-tabs");
  if (tabsEl && prevTabScroll > 0) {
    tabsEl.scrollLeft = prevTabScroll;
  }
  if (opts.focusCat && tabsEl) {
    const targetTab = tabsEl.querySelector(`[data-crop-cat="${CSS.escape ? CSS.escape(opts.focusCat) : opts.focusCat}"]`);
    targetTab?.focus();
    targetTab?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

  if (activeFocusWasSearch) {
    const inp = container.querySelector("[data-crop-search]");
    if (inp) {
      inp.focus();
      const len = inp.value.length;
      try { inp.setSelectionRange(len, len); } catch { /* ignore */ }
    }
  }
}

function renderCropChips() {
  renderCategorizedCropPicker("crop-chips-container", "data-crop-key");
  renderCategorizedCropPicker("care-inline-crop-chips", "data-care-toggle-crop");
  renderCategorizedCropPicker("onb-crop-chips", "data-onb-crop-key");
  if (typeof renderHomeCropCareSummary === "function") renderHomeCropCareSummary();
}

function populateStateDropdownInto(elId, selectedState = "") {
  const stateSelect = document.getElementById(elId);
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

function populateStateDropdown(selectedState = "") {
  populateStateDropdownInto("state-select", selectedState);
  populateStateDropdownInto("onb-state-select", selectedState);
}

function populateDistrictDropdownInto(elId, stateName = "", selectedDistrict = "", filterQuery = "") {
  const districtSelect = document.getElementById(elId);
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

function populateDistrictDropdown(stateName = "", selectedDistrict = "", filterQuery = "") {
  populateDistrictDropdownInto("district-select", stateName, selectedDistrict, filterQuery);
  populateDistrictDropdownInto("onb-district-select", stateName, selectedDistrict, "");
}

function syncOnboardingFormFromPrefs() {
  const onbName = document.getElementById("onb-name-input");
  const onbGps = document.getElementById("onb-gps-readout");
  if (onbName && document.activeElement !== onbName) {
    const keepTyped = authGateMode === "onboarding" && onbName.value.trim().length > 0 && !farmerPrefs.full_name;
    if (!keepTyped) {
      onbName.value = farmerPrefs.full_name || "";
    }
  }
  populateStateDropdownInto("onb-state-select", farmerPrefs.state || "");
  populateDistrictDropdownInto("onb-district-select", farmerPrefs.state || "", farmerPrefs.district || "");
  if (onbGps) {
    if (typeof farmerPrefs.lat === "number" && typeof farmerPrefs.lng === "number") {
      onbGps.textContent = `GPS: ${farmerPrefs.lat.toFixed(4)}, ${farmerPrefs.lng.toFixed(4)}`;
      onbGps.classList.remove("hidden");
    } else {
      onbGps.textContent = "";
      onbGps.classList.add("hidden");
    }
  }
}

function syncProfileFormFromPrefs() {
  const nameInput = document.getElementById("farmer-name-input");
  const gpsReadout = document.getElementById("gps-coords-readout");

  if (nameInput && document.activeElement !== nameInput) nameInput.value = farmerPrefs.full_name || "";
  populateStateDropdown(farmerPrefs.state || "");
  populateDistrictDropdown(farmerPrefs.state || "", farmerPrefs.district || "");
  syncOnboardingFormFromPrefs();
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

  const heroName = document.getElementById("account-hero-name");
  const heroAvatar = document.getElementById("account-hero-avatar");
  const heroMeta = document.getElementById("account-hero-meta");
  const heroBadge = document.getElementById("account-hero-badge");
  if (heroName) {
    const lang = getLang();
    const cleanName = (farmerPrefs.full_name || "").trim();
    heroName.textContent = cleanName || (lang === "hi" ? "किसान मित्र" : "KisanG Farmer");
    if (heroAvatar) {
      heroAvatar.textContent = cleanName ? cleanName.slice(0, 1).toUpperCase() : "👨‍🌾";
    }
    if (heroMeta) {
      const loc = [farmerPrefs.district, farmerPrefs.state].filter(Boolean).join(", ") || (lang === "hi" ? "स्थान चुनें" : "Select Location");
      const cropCount = (farmerPrefs.primary_crops || []).length;
      const cropStr = lang === "hi" ? `${cropCount} फसलें` : `${cropCount} crop(s)`;
      heroMeta.textContent = `📍 ${loc} · 🌾 ${cropStr}`;
    }
    if (heroBadge) {
      heroBadge.classList.toggle("hidden", !currentSession?.user);
      heroBadge.textContent = lang === "hi" ? "✓ सत्यापित" : "✓ Verified";
    }
  }
}

async function hydrateProfileFromSupabase(user, refreshFeeds = true) {
  if (!user || !hasDb()) return;
  if (profileHydratePromises[user.id]) {
    return profileHydratePromises[user.id];
  }
  const isNewUserSwitch = Boolean(lastHydratedUserId && lastHydratedUserId !== user.id);
  if (isNewUserSwitch) {
    resetLocalSessionState(false);
  }

  const run = (async () => {
    try {
      // Sync any pre-login "Notify Me" taps to Supabase, then clear local anonymous set
      if (localNotifiedProducts.size > 0) {
        const rows = Array.from(localNotifiedProducts).map((productId) => ({
          product_id: productId,
          user_id: user.id
        }));
        const syncRes = await db.from("product_interest").upsert(rows, { onConflict: "product_id,user_id", ignoreDuplicates: true });
        if (!syncRes?.error) {
          rows.forEach((r) => remoteNotifiedProducts.add(r.product_id));
          localNotifiedProducts = new Set();
          saveJsonArray(LOCAL_NOTIFY_KEY, []);
        }
      }

      const { data, error } = await selectOwnProfileSafe(user.id);

      if (error) {
        console.warn("hydrateProfileFromSupabase error:", error.message);
        setBanner("profile-status-banner", getLang() === "hi" ? `प्रोफ़ाइल लोड त्रुटि: ${error.message}` : `Profile load error: ${error.message}`, "badge-accent");
        syncProfileFormFromPrefs();
        return;
      }

      lastHydratedUserId = user.id;

      if (!data) {
      const resolvedPhone = formatDisplayPhone(user.phone || user.user_metadata?.phone || pendingE164Phone);
      if (resolvedPhone) saveLocalPrefs({ ...farmerPrefs, phone: resolvedPhone });
      syncProfileFormFromPrefs();
      renderOtpAuthState(currentSession);
      return;
    }

    if (data.preferred_lang && data.preferred_lang !== getLang()) {
      setLang(data.preferred_lang);
    }

    savedMandis = Array.isArray(data.saved_mandis) ? data.saved_mandis : [];
    saveJsonArray(SAVED_MANDIS_KEY, savedMandis);

    const nextPlans = data.crop_care_plans && typeof data.crop_care_plans === "object" && !Array.isArray(data.crop_care_plans)
      ? data.crop_care_plans
      : {};
    saveCropCarePlans(nextPlans);

    const nextPhone = formatDisplayPhone(data.phone || user.phone || user.user_metadata?.phone || pendingE164Phone || farmerPrefs.phone || "");
    const nextState = data.state || "";
    const nextDistrict = data.district || "";
    const nextLat = typeof data.lat === "number" && Number.isFinite(data.lat) ? data.lat : null;
    const nextLng = typeof data.lng === "number" && Number.isFinite(data.lng) ? data.lng : null;

    saveLocalPrefs({
      phone: nextPhone,
      full_name: data.full_name || "",
      primary_crops: Array.isArray(data.primary_crops) ? data.primary_crops : [],
      state: nextState,
      district: nextDistrict,
      lat: nextLat,
      lng: nextLng
    });

    syncProfileFormFromPrefs();
    renderOtpAuthState(currentSession);
    applyUiAssetsToDOM();
  applyTranslations();
    if (refreshFeeds && authGateMode === "ready") {
      loadWeather(true);
      loadMandiFeed();
      renderSchemesList();
      loadVideosAndProducts();
    }
    } catch (err) {
      console.warn("hydrateProfileFromSupabase error:", err);
    } finally {
      delete profileHydratePromises[user.id];
    }
  })();

  profileHydratePromises[user.id] = run;
  return run;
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
  if (lower.length >= 4 && !["delhi", "mumbai", "champaran", "24 parganas", "east", "west", "north", "south", "central"].includes(lower)) {
    const urbanOrPrefix = list.find((d) => {
      const dl = d.toLowerCase();
      return dl.startsWith(`${lower} `) && /urban|nagar/i.test(dl);
    });
    if (urbanOrPrefix) return urbanOrPrefix;
    const prefix = list.find((d) => d.toLowerCase().startsWith(lower));
    if (prefix) return prefix;
    const partial = list.find((d) => d.toLowerCase().includes(lower));
    if (partial) return partial;
  }
  return cleaned;
}

async function reverseGeocodeLocation(lat, lng) {
  if (!navigator.onLine) return null;
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const res = await fetchWithTimeout(url, {}, 9000);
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

function resetGpsButtonLabels() {
  const label = t("account.use_gps", getLang());
  ["use-gps-btn", "onb-gps-btn"].forEach((id) => {
    const b = document.getElementById(id);
    if (b) {
      b.disabled = false;
      b.textContent = label;
    }
  });
}

function requestGpsLocation(fromOnboarding = false) {
  const statusTargets = fromOnboarding ? ["onb-status-banner"] : ["location-status-banner", "profile-status-banner"];

  if (!("geolocation" in navigator)) {
    const msg = getLang() === "hi"
      ? "इस ब्राउज़र में GPS उपलब्ध नहीं है। कृपया नीचे से राज्य और ज़िला चुनें।"
      : "GPS is not supported here. Please select your State and District below.";
    statusTargets.forEach((id) => setBanner(id, msg, "badge-accent"));
    return;
  }

  const seq = ++gpsRequestSeq;
  ["use-gps-btn", "onb-gps-btn"].forEach((id) => {
    const b = document.getElementById(id);
    if (b) {
      b.disabled = true;
      b.textContent = getLang() === "hi" ? "लोकेशन ली जा रही है..." : "Detecting GPS...";
    }
  });

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      if (seq !== gpsRequestSeq) {
        resetGpsButtonLabels();
        return;
      }
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      farmerPrefs.lat = lat;
      farmerPrefs.lng = lng;

      const geo = await reverseGeocodeLocation(lat, lng);
      if (seq !== gpsRequestSeq) {
        resetGpsButtonLabels();
        return;
      }
      if (geo && (geo.state || geo.district)) {
        if (geo.state) farmerPrefs.state = geo.state;
        if (geo.district) farmerPrefs.district = geo.district;
      }

      resetGpsButtonLabels();
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();

      const locText = [farmerPrefs.district, farmerPrefs.state].filter(Boolean).join(", ");
      const okMsg = getLang() === "hi"
        ? `GPS लोकेशन मिल गई${locText ? ` (${locText})` : ""}।`
        : `GPS location captured${locText ? ` (${locText})` : ""}.`;
      statusTargets.forEach((id) => setBanner(id, okMsg, "badge-up"));
      if (authGateMode === "ready") {
        queueProfileCloudSync({
          state: farmerPrefs.state || null,
          district: farmerPrefs.district || null,
          lat: farmerPrefs.lat,
          lng: farmerPrefs.lng
        });
        loadWeather(true);
        selectedMandiFilter = "";
        loadMandiFeed();
        renderSchemesList();
      }
    },
    () => {
      resetGpsButtonLabels();
      if (seq !== gpsRequestSeq) return;
      const errMsg = getLang() === "hi"
        ? "GPS अनुमति नहीं मिली या बंद है — नीचे से राज्य और ज़िला चुन लें।"
        : "GPS permission denied or off — select your State and District below.";
      statusTargets.forEach((id) => setBanner(id, errMsg, "badge-accent"));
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

  const isLocationScreen = activeTab === "location";
  const nextState = isLocationScreen
    ? (stateSelect?.value || "")
    : ((stateSelect?.value || "").trim() || farmerPrefs.state || "");
  const selectedDistrict = isLocationScreen
    ? (districtSelect ? districtSelect.value : "")
    : ((districtSelect?.value || "").trim() || (nextState === farmerPrefs.state ? (farmerPrefs.district || "") : ""));

  const locationChanged = nextState !== (farmerPrefs.state || "") || selectedDistrict !== (farmerPrefs.district || "");
  const nextPrefs = {
    ...farmerPrefs,
    full_name: (nameInput?.value || "").trim(),
    state: nextState,
    district: selectedDistrict
  };

  saveLocalPrefs(nextPrefs);
  if (locationChanged) {
    selectedMandiFilter = "";
  }
  if (districtSearchInput) districtSearchInput.value = "";
  syncProfileFormFromPrefs();

  loadWeather(true);
  loadMandiFeed();
  renderSchemesList();

  if (currentSession && currentSession.user && hasDb()) {
    flushProfileCloudSyncNow();
    if (saveBtn) saveBtn.disabled = true;
    try {
      const { error } = await saveOwnProfileFieldsSafe(currentSession.user.id, {
        full_name: nextPrefs.full_name || null,
        primary_crops: nextPrefs.primary_crops || [],
        state: nextPrefs.state || null,
        district: nextPrefs.district || null,
        lat: nextPrefs.lat,
        lng: nextPrefs.lng,
        preferred_lang: getLang(),
        saved_mandis: savedMandis || [],
        crop_care_plans: cropCarePlans || {}
      });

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
  } else {
    const warnMsg = getLang() === "hi"
      ? "सिर्फ फोन में सहेजा गया — क्लाउड बैकअप के लिए OTP लॉगिन आवश्यक है।"
      : "Saved locally only — OTP sign-in required for cloud sync.";
    setBanner("profile-status-banner", warnMsg, "badge-accent");
    return { ok: true, message: warnMsg };
  }

  const savedMsg = t("account.profile_saved", getLang());
  setBanner("profile-status-banner", savedMsg, "badge-up");
  return { ok: true, message: savedMsg };
}

// --------------------------------------------------------------------------
// Phase 5: Weather, News, Mandi Bhav, Schemes, Videos, Products & Eligibility
// --------------------------------------------------------------------------

async function resolveWeatherCoordsAsync() {
  const latNum = Number(farmerPrefs.lat);
  const lngNum = Number(farmerPrefs.lng);
  if (farmerPrefs.lat != null && farmerPrefs.lng != null && farmerPrefs.lat !== "" && farmerPrefs.lng !== "" && Number.isFinite(latNum) && Number.isFinite(lngNum)) {
    const label = farmerPrefs.district
      ? `${farmerPrefs.district}`
      : `GPS (${latNum.toFixed(2)}, ${lngNum.toFixed(2)})`;
    return { lat: latNum, lng: lngNum, label, isFallback: false };
  }

  const state = (farmerPrefs.state || "").trim();
  const district = (farmerPrefs.district || "").trim();
  if (district) {
    const resolved = await resolveDistrictCoordsCached(district, state, navigator.onLine);
    if (resolved && Number.isFinite(Number(resolved.lat)) && Number.isFinite(Number(resolved.lng))) {
      return { lat: Number(resolved.lat), lng: Number(resolved.lng), label: district, isFallback: false };
    }
  } else if (state && navigator.onLine) {
    const resolvedState = await resolveDistrictCoordsCached(state, state, true);
    if (resolvedState && Number.isFinite(Number(resolvedState.lat)) && Number.isFinite(Number(resolvedState.lng))) {
      return { lat: Number(resolvedState.lat), lng: Number(resolvedState.lng), label: state, isFallback: false };
    }
  }

  const cfgLat = Number(remoteWeatherConfig.default_lat);
  const cfgLng = Number(remoteWeatherConfig.default_lng);
  const safeLat = remoteWeatherConfig.default_lat != null && remoteWeatherConfig.default_lat !== "" && Number.isFinite(cfgLat)
    ? cfgLat
    : DEFAULT_COORDS.lat;
  const safeLng = remoteWeatherConfig.default_lng != null && remoteWeatherConfig.default_lng !== "" && Number.isFinite(cfgLng)
    ? cfgLng
    : DEFAULT_COORDS.lng;
  return {
    lat: safeLat,
    lng: safeLng,
    label: (remoteWeatherConfig.default_label || "").trim() || DEFAULT_COORDS.label,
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

  const windKmh = Number.isFinite(Number(payload.windSpeed)) ? Math.round(Number(payload.windSpeed)) : 0;
  const rainProb = Number.isFinite(Number(payload.rainProb)) ? Math.round(Number(payload.rainProb)) : 0;
  const tempDisplay = Number.isFinite(Number(payload.tempC)) ? `${Math.round(Number(payload.tempC))}°C` : "—";
  const windLimit = Number.isFinite(Number(remoteWeatherConfig.spray_wind_kmh)) && Number(remoteWeatherConfig.spray_wind_kmh) > 0
    ? Number(remoteWeatherConfig.spray_wind_kmh)
    : 18;

  const wCode = typeof payload.weatherCode === "number" ? payload.weatherCode : -1;
  const heroTheme = wCode >= 95 ? "is-storm" : wCode >= 51 ? "is-rainy" : wCode === 0 ? "is-sunny" : "is-cloudy";
  [document.getElementById("weather-card"), document.getElementById("adv-weather-hero")].forEach((heroEl) => {
    if (!heroEl) return;
    heroEl.classList.remove("is-sunny", "is-cloudy", "is-rainy", "is-storm");
    heroEl.classList.add(heroTheme);
  });

  const conditionText =
    typeof payload.weatherCode === "number"
      ? weatherCodeDescription(payload.weatherCode, lang)
      : (payload.conditionText || "");

  const sprayTip =
    windKmh > windLimit || rainProb >= 45
      ? t("home.spray_tip_wind", lang)
      : t("home.spray_tip_safe", lang);

  stopDynamicLoader(contentEl);
  stopDynamicLoader(document.getElementById("adv-weather-daily"));
  contentEl.innerHTML = `
    <div class="row-between" style="flex-wrap:wrap; gap:10px; align-items:center;">
      <div>
        <div class="num" style="font-size:2.2rem; font-weight:700; color:#FFFFFF; line-height:1.1;">${tempDisplay}</div>
        <div style="font-size:0.94rem; color:rgba(255,255,255,0.94); margin-top:3px;">${escapeHtml(conditionText)}</div>
      </div>
      <div style="display:flex; flex-direction:column; align-items:flex-end; gap:5px; color:#FFFFFF;">
        <div class="weather-metric-pill">🌧️ ${t("home.rain_chance", lang)}: <strong class="num">${rainProb}%</strong></div>
        <div class="weather-metric-pill">💨 ${t("home.wind", lang)}: <strong class="num">${windKmh} km/h</strong></div>
      </div>
    </div>
    <div class="weather-advisory-box">
      🌱 ${escapeHtml(sprayTip)}
    </div>
  `;

  if (updatedEl && payload.fetchedAt) {
    updatedEl.textContent = `${t("common.last_updated", lang)}: ${new Date(payload.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }
  renderAdvanceWeatherScreen();
  renderCropCareScreen();
}

function weatherEmojiIcon(code) {
  if (typeof code !== "number") return "🌤️";
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 82) return "🌦️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function formatShortTime(iso) {
  if (!iso) return "—";
  const m = String(iso).match(/T(\d{2}:\d{2})/);
  if (m) return m[1];
  return String(iso).slice(-5);
}

function formatAdvanceDayName(iso, lang) {
  const todayStr = formatLocalIsoDate();
  const tomDt = new Date();
  tomDt.setDate(tomDt.getDate() + 1);
  const tzOffsetMs = tomDt.getTimezoneOffset() * 60000;
  const tomorrowStr = new Date(tomDt.getTime() - tzOffsetMs).toISOString().slice(0, 10);
  if (iso === todayStr) return lang === "hi" ? "आज" : "Today";
  if (iso === tomorrowStr) return lang === "hi" ? "कल" : "Tomorrow";
  try {
    const dt = new Date(`${iso}T12:00:00`);
    return dt.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short" });
  } catch {
    return iso;
  }
}

let weatherLoadFailed = false;

function renderAdvanceWeatherScreen() {
  const payload = latestWeatherSnapshot;
  const tempEl = document.getElementById("adv-weather-temp");
  const condEl = document.getElementById("adv-weather-cond");
  const locEl = document.getElementById("adv-weather-loc-badge");
  const winEl = document.getElementById("adv-weather-windows");
  const telEl = document.getElementById("adv-weather-telemetry");
  const hrEl = document.getElementById("adv-weather-hourly");
  const dayEl = document.getElementById("adv-weather-daily");
  if (!tempEl || !telEl || !hrEl || !dayEl) return;

  const lang = getLang();
  const isHi = lang === "hi";
  if (!payload) {
    tempEl.textContent = "—";
    if (weatherLoadFailed) {
      condEl.textContent = isHi ? "मौसम की जानकारी अभी उपलब्ध नहीं है।" : "Weather data is currently unavailable.";
      if (locEl) locEl.textContent = farmerPrefs.district || farmerPrefs.state || DEFAULT_COORDS.label;
      if (winEl) winEl.innerHTML = "";
      telEl.innerHTML = "";
      hrEl.innerHTML = "";
      stopDynamicLoader(dayEl);
      dayEl.innerHTML = `<div class="card-compact"><p class="muted">${isHi ? "नेटवर्क जांचें और ऊपर 🔄 बटन दबाकर दोबारा प्रयास करें।" : "Check your connection and tap 🔄 above to retry."}</p></div>`;
      return;
    }
    condEl.textContent = isHi ? "मौसम जानकारी लोड हो रही है..." : "Loading weather details...";
    if (locEl) locEl.textContent = "—";
    if (winEl) winEl.innerHTML = "";
    telEl.innerHTML = "";
    hrEl.innerHTML = "";
    renderDynamicLoader(dayEl, "weather");
    return;
  }

  const windLimit = Number.isFinite(Number(remoteWeatherConfig.spray_wind_kmh)) && Number(remoteWeatherConfig.spray_wind_kmh) > 0
    ? Number(remoteWeatherConfig.spray_wind_kmh)
    : 18;

  const wCode = typeof payload.weatherCode === "number" ? payload.weatherCode : -1;
  const heroTheme = wCode >= 95 ? "is-storm" : wCode >= 51 ? "is-rainy" : wCode === 0 ? "is-sunny" : "is-cloudy";
  [document.getElementById("weather-card"), document.getElementById("adv-weather-hero")].forEach((heroEl) => {
    if (!heroEl) return;
    heroEl.classList.remove("is-sunny", "is-cloudy", "is-rainy", "is-storm");
    heroEl.classList.add(heroTheme);
  });
  const tempC = Number.isFinite(Number(payload.tempC)) ? `${Math.round(Number(payload.tempC))}°C` : "—";
  const windKmh = Number.isFinite(Number(payload.windSpeed)) ? Math.round(Number(payload.windSpeed)) : 0;
  const rainProb = Number.isFinite(Number(payload.rainProb)) ? Math.round(Number(payload.rainProb)) : 0;
  const condText = typeof payload.weatherCode === "number" ? weatherCodeDescription(payload.weatherCode, lang) : (payload.conditionText || "");

  tempEl.textContent = `${weatherEmojiIcon(payload.weatherCode ?? -1)} ${tempC}`;
  condEl.textContent = payload.feelsLike != null
    ? `${condText} · ${isHi ? "महसूस तापमान" : "Feels like"} ${Math.round(payload.feelsLike)}°C`
    : condText;
  if (locEl) locEl.textContent = payload.label || DEFAULT_COORDS.label;

  // Smart farmer action window summary
  const hourly = Array.isArray(payload.hourly) ? payload.hourly : [];
  const safeHours = hourly.filter((h) => Number(h.wind || 0) <= windLimit && Number(h.rainProb || 0) < 35).slice(0, 3);
  const currentSpraySafe = windKmh <= windLimit && rainProb < 35;
  const bestWindowText = hourly.length === 0
    ? (currentSpraySafe
      ? (isHi ? "अभी हवा और मौसम छिड़काव के अनुकूल हैं" : "Current conditions look calm for spraying")
      : (isHi ? "अभी तेज़ हवा या बारिश के आसार — रुकें" : "Windy/rainy now — wait before spraying"))
    : safeHours.length > 0
    ? safeHours.map((h) => formatShortTime(h.time)).join(", ")
    : (isHi ? "अभी तेज़ हवा / बारिश के आसार हैं — शांत समय की प्रतीक्षा करें" : "Currently windy/rainy — wait for calm hours");

  const weekRainSum = Array.isArray(payload.daily)
    ? payload.daily.slice(0, 7).reduce((acc, d) => acc + Number(d.rainMm || 0), 0)
    : 0;
  const highHumidity = Number(payload.humidity ?? 0) >= 82;

  if (winEl) {
    winEl.innerHTML = `
      <div>🛡️ <strong>${isHi ? "अगला सही छिड़काव समय:" : "Best Spray Hours:"}</strong> ${escapeHtml(bestWindowText)}</div>
      <div style="margin-top:4px;">💧 <strong>${isHi ? "7 दिन में संभावित बारिश:" : "7-Day Expected Rain:"}</strong> ${weekRainSum.toFixed(1)} mm ${highHumidity ? (isHi ? "· ⚠️ अधिक नमी (फफूंद/रोग सतर्कता)" : "· ⚠️ High humidity (fungal risk)") : ""}</div>
    `;
  }

  // Farmer Telemetry Grid
  const items = [
    {
      label: isHi ? "नमी" : "Humidity",
      val: payload.humidity != null ? `${Math.round(payload.humidity)}%` : "—"
    },
    {
      label: isHi ? "ओस बिंदु" : "Dew Point",
      val: payload.dewPoint != null ? `${Math.round(payload.dewPoint)}°C` : "—"
    },
    {
      label: isHi ? "हवा व झोंके" : "Wind & Gusts",
      val: `${windKmh} / ${Math.round(Number(payload.windGust ?? windKmh))} km/h`
    },
    {
      label: isHi ? "बारिश व संभावना" : "Rain & Chance",
      val: `${Number(payload.precipMm ?? 0).toFixed(1)} mm (${rainProb}%)`
    },
    {
      label: isHi ? "मिट्टी नमी (0–7 सेमी)" : "Soil Moisture",
      val: payload.soilMoisture != null ? `${Math.round(Number(payload.soilMoisture) * 100)}%` : "—"
    },
    {
      label: isHi ? "मिट्टी तापमान" : "Soil Temp",
      val: payload.soilTemp != null ? `${Number(payload.soilTemp).toFixed(1)}°C` : "—"
    },
    {
      label: isHi ? "UV स्तर" : "UV Index",
      val: payload.uvIndex != null ? `${Number(payload.uvIndex).toFixed(1)}` : "—"
    },
    {
      label: isHi ? "सूर्योदय / सूर्यास्त" : "Sunrise / Sunset",
      val: payload.sunrise || payload.sunset ? `${formatShortTime(payload.sunrise)} / ${formatShortTime(payload.sunset)}` : "—"
    }
  ];

  telEl.innerHTML = items.map((it) => `
    <div class="telemetry-box">
      <div class="muted" style="font-size:0.78rem;">${escapeHtml(it.label)}</div>
      <div class="num" style="font-weight:700; font-size:1.02rem; margin-top:2px;">${escapeHtml(it.val)}</div>
    </div>
  `).join("");

  // Next 24h Hourly Cards
  if (hourly.length === 0) {
    hrEl.innerHTML = `<div class="card-compact"><p class="muted">${isHi ? "घंटेवार मौसम उपलब्ध नहीं है।" : "Hourly forecast unavailable for current provider."}</p></div>`;
  } else {
    hrEl.innerHTML = hourly.slice(0, 24).map((h) => {
      const safe = Number(h.wind || 0) <= windLimit && Number(h.rainProb || 0) < 35;
      return `
        <div class="hourly-card">
          <div class="muted num" style="font-size:0.78rem; font-weight:600;">${escapeHtml(formatShortTime(h.time))}</div>
          <div style="font-size:1.3rem; margin:4px 0;">${weatherEmojiIcon(h.code)}</div>
          <div class="num" style="font-weight:700; font-size:1.05rem;">${Math.round(Number(h.temp ?? 0))}°C</div>
          <div class="num muted" style="font-size:0.76rem; margin-top:3px;">💧${Math.round(Number(h.rainProb || 0))}% · 💨${Math.round(Number(h.wind || 0))}</div>
          <div class="badge ${safe ? "badge-up" : "badge-accent"}" style="margin-top:6px; font-size:0.7rem; padding:2px 7px; min-height:22px;">
            ${safe ? (isHi ? "✓ छिड़काव सही" : "✓ Spray") : (isHi ? "✕ रुकें" : "✕ Hold")}
          </div>
        </div>
      `;
    }).join("");
  }

  // 7-Day Detailed Daily Cards
  const daily = Array.isArray(payload.daily) ? payload.daily : [];
  if (daily.length === 0) {
    dayEl.innerHTML = `<div class="card-compact"><p class="muted">${isHi ? "7 दिन का पूर्वानुमान उपलब्ध नहीं है।" : "7-day forecast unavailable."}</p></div>`;
  } else {
    dayEl.innerHTML = daily.map((d, idx) => {
      const cond = typeof d.code === "number" ? weatherCodeDescription(d.code, lang) : "";
      const et0Part = d.et0 != null ? ` · ${isHi ? "वाष्पन" : "ET₀"} ${Number(d.et0).toFixed(1)}mm` : "";
      return `
        <div class="card-compact row-between" style="flex-wrap:wrap; gap:10px;">
          <div class="row" style="gap:10px;">
            <span style="font-size:1.45rem;">${weatherEmojiIcon(d.code)}</span>
            <div>
              <strong>${escapeHtml(formatAdvanceDayName(d.date, lang, idx))}</strong>
              <div class="muted" style="font-size:0.82rem;">${escapeHtml(cond)} · 💨 ${Math.round(Number(d.windMax || 0))} km/h${escapeHtml(et0Part)}</div>
            </div>
          </div>
          <div style="text-align:right;">
            <div class="num" style="font-weight:700;">${Math.round(Number(d.tempMax ?? 0))}° / <span class="muted">${Math.round(Number(d.tempMin ?? 0))}°C</span></div>
            <div class="num" style="font-size:0.8rem; color:var(--info);">🌧️ ${Math.round(Number(d.rainProb || 0))}% (${Number(d.rainMm || 0).toFixed(1)} mm)</div>
          </div>
        </div>
      `;
    }).join("");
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
    const res = await fetchWithTimeout(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lng}&appid=${encodeURIComponent(apiKey)}&units=metric&cnt=4`,
      {},
      12000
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
    const res = await fetchWithTimeout(
      `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(apiKey)}&q=${coords.lat},${coords.lng}&days=1`,
      {},
      12000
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

  // Default / fallback: Open-Meteo (Rich Hourly 24h + Daily 7-day Farmer Telemetry)
  const richUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,weather_code,wind_speed_10m,wind_gusts_10m,precipitation,uv_index` +
    `&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m,relative_humidity_2m,weather_code,soil_temperature_0cm,soil_moisture_0_to_7cm` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration,sunrise,sunset` +
    `&forecast_days=7&timezone=auto`;
  let res = await fetchWithTimeout(richUrl, {}, 12000);
  if (!res.ok) {
    // Resilience fallback without experimental soil/ET0 variables if Open-Meteo adjusts schema
    const basicUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation` +
      `&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m,relative_humidity_2m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset` +
      `&forecast_days=7&timezone=auto`;
    res = await fetchWithTimeout(basicUrl, {}, 12000);
  }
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

  const hourly = times.slice(startIdx, startIdx + 24).map((tm, offset) => {
    const i = startIdx + offset;
    return {
      time: tm,
      temp: json.hourly?.temperature_2m?.[i],
      rainProb: json.hourly?.precipitation_probability?.[i] ?? 0,
      precipMm: json.hourly?.precipitation?.[i] ?? 0,
      wind: json.hourly?.wind_speed_10m?.[i] ?? 0,
      humidity: json.hourly?.relative_humidity_2m?.[i],
      code: json.hourly?.weather_code?.[i]
    };
  });

  const dailyTimes = Array.isArray(json.daily?.time) ? json.daily.time : [];
  const daily = dailyTimes.map((dt, i) => ({
    date: dt,
    code: json.daily?.weather_code?.[i],
    tempMax: json.daily?.temperature_2m_max?.[i],
    tempMin: json.daily?.temperature_2m_min?.[i],
    rainMm: json.daily?.precipitation_sum?.[i] ?? 0,
    rainProb: json.daily?.precipitation_probability_max?.[i] ?? 0,
    windMax: json.daily?.wind_speed_10m_max?.[i] ?? 0,
    et0: json.daily?.et0_fao_evapotranspiration?.[i]
  }));

  return {
    label: coords.label,
    tempC: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    dewPoint: current.dew_point_2m,
    windSpeed: current.wind_speed_10m,
    windGust: current.wind_gusts_10m,
    precipMm: current.precipitation,
    uvIndex: current.uv_index,
    soilTemp: json.hourly?.soil_temperature_0cm?.[startIdx],
    soilMoisture: json.hourly?.soil_moisture_0_to_7cm?.[startIdx],
    sunrise: json.daily?.sunrise?.[0] || "",
    sunset: json.daily?.sunset?.[0] || "",
    rainProb: hourlyRain,
    weatherCode: Number(current.weather_code ?? 0),
    conditionText: weatherCodeDescription(Number(current.weather_code ?? 0), getLang()),
    hourly,
    daily,
    fetchedAt: Date.now()
  };
}

async function loadWeather(forceRefresh = false) {
  const seq = ++weatherRequestSeq;
  weatherLoadFailed = false;
  const coords = await resolveWeatherCoordsAsync();
  if (seq !== weatherRequestSeq) return;
  const provider = remoteWeatherConfig.provider || "open_meteo";
  const cacheKey = `${WEATHER_CACHE_KEY}_${provider}_${coords.lat.toFixed(2)}_${coords.lng.toFixed(2)}`;
  const legacyLangKey = `${WEATHER_CACHE_KEY}_${provider}_${getLang()}_${coords.lat.toFixed(2)}_${coords.lng.toFixed(2)}`;

  const weatherContentEl = document.getElementById("weather-content");
  if (forceRefresh) {
    latestWeatherSnapshot = null;
  }
  let hasCachedSnapshot = Boolean(latestWeatherSnapshot && latestWeatherSnapshot._cacheKey === cacheKey);

  if (!forceRefresh) {
    try {
      const cachedRaw = localStorage.getItem(cacheKey) || localStorage.getItem(legacyLangKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && typeof cached.tempC === "number") {
          cached._cacheKey = cacheKey;
          hasCachedSnapshot = true;
          renderWeatherData(cached);
          if (Date.now() - Number(cached.fetchedAt || 0) < 20 * 60 * 1000) return;
        }
      }
    } catch { /* ignore cache parse error */ }
  }

  if (!hasCachedSnapshot) {
    latestWeatherSnapshot = null;
    renderDynamicLoader(weatherContentEl, "weather", { isHero: true });
    if (activeTab === "weather") {
      renderAdvanceWeatherScreen();
    }
  }

  try {
    const payload = await fetchWeatherByConfiguredProvider(coords);
    if (seq !== weatherRequestSeq) return;
    payload._cacheKey = cacheKey;
    weatherLoadFailed = false;
    try {
      localStorage.setItem(cacheKey, JSON.stringify(payload));
    } catch { /* ignore storage quota */ }
    renderWeatherData(payload);
  } catch {
    if (seq !== weatherRequestSeq) return;
    try {
      const fallbackRaw = localStorage.getItem(cacheKey) || localStorage.getItem(legacyLangKey);
      if (fallbackRaw) {
        const cached = JSON.parse(fallbackRaw);
        if (cached && typeof cached.tempC === "number") {
          cached._cacheKey = cacheKey;
          weatherLoadFailed = false;
          renderWeatherData(cached);
          return;
        }
      }
    } catch { /* ignore */ }

    weatherLoadFailed = true;
    latestWeatherSnapshot = null;
    const badgeEl = document.getElementById("weather-location-badge");
    const updatedEl = document.getElementById("weather-updated");
    if (badgeEl) badgeEl.textContent = coords.label || DEFAULT_COORDS.label;
    if (updatedEl) updatedEl.textContent = "";

    const contentEl = document.getElementById("weather-content");
    if (contentEl) {
      stopDynamicLoader(contentEl);
      contentEl.innerHTML = `<p style="color:rgba(255,255,255,0.9);">${getLang() === "hi" ? "मौसम की जानकारी अभी उपलब्ध नहीं है।" : "Weather data is currently unavailable."}</p>`;
    }
    stopDynamicLoader(document.getElementById("adv-weather-daily"));
    renderAdvanceWeatherScreen();
    renderCropCareScreen();
  }
}

function renderNewsAndAlerts() {
  const lang = getLang();
  const alertBox = document.getElementById("home-alert-banner");
  const alertTitle = document.getElementById("home-alert-title");
  const alertSummary = document.getElementById("home-alert-summary");
  const newsListEl = document.getElementById("home-news-list");
  if (!newsListEl) return;

  const farmerStateNorm = farmerPrefs.state ? matchStateName(farmerPrefs.state).toLowerCase() : "";
  const visibleNews = newsFeedCache.filter((n) => {
    if (!n.state) return true;
    return !farmerStateNorm || matchStateName(n.state).toLowerCase() === farmerStateNorm;
  });

  const pinnedAlert = visibleNews.find((n) => n.is_alert === true);
  const alertLinkEl = document.getElementById("home-alert-link");
  if (alertBox && alertTitle && alertSummary) {
    if (pinnedAlert) {
      alertTitle.textContent = lang === "en" ? (pinnedAlert.title_en || pinnedAlert.title_hi) : (pinnedAlert.title_hi || pinnedAlert.title_en);
      alertSummary.textContent = lang === "en" ? (pinnedAlert.summary_en || pinnedAlert.summary_hi || "") : (pinnedAlert.summary_hi || pinnedAlert.summary_en || "");
      if (alertLinkEl) {
        alertLinkEl.innerHTML = isSafeHttpUrl(pinnedAlert.source_url)
          ? `<a href="${escapeAttr(pinnedAlert.source_url)}" target="_blank" rel="noopener noreferrer" class="read-more-link">${lang === "hi" ? "पूरा पढ़ें ↗" : "Read more ↗"}</a>`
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
        ? `<div><a href="${escapeAttr(item.source_url)}" target="_blank" rel="noopener noreferrer" class="read-more-link">${lang === "hi" ? "पूरा पढ़ें ↗" : "Read more ↗"}</a></div>`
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
  const newsListEl = document.getElementById("home-news-list");
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.news) && snap.news.length > 0) {
    newsFeedCache = snap.news;
    renderNewsAndAlerts();
  } else if (newsFeedCache.length === 0) {
    renderDynamicLoader(newsListEl, "news");
  }
  if (!hasDb()) {
    if (newsFeedCache.length === 0) renderNewsAndAlerts();
    return;
  }
  try {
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
    } else if (newsFeedCache.length === 0) {
      renderNewsAndAlerts();
    }
  } catch (err) {
    console.warn("loadNewsFeed error:", err);
    if (newsFeedCache.length === 0) renderNewsAndAlerts();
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
  if (authGateMode === "ready") {
    queueProfileCloudSync({ saved_mandis: savedMandis });
  }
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
  const modalStr = formatMandiMoney(row.modal_price);
  const minStr = formatMandiMoney(row.min_price);
  const maxStr = formatMandiMoney(row.max_price);
  const unitText = mandiPriceUnit === "kg"
    ? (lang === "en" ? "/kg" : "/किग्रा")
    : (lang === "en" ? "/qtl" : "/क्विंटल");

  const text = lang === "en"
    ? `KisanG Mandi Bhav: ${cropName}${varietyPart} at ${row.mandi_name}${distPart} — Modal ₹${modalStr}${unitText} (Min ₹${minStr} - Max ₹${maxStr})${datePart ? ` on ${datePart}` : ""}.`
    : `KisanG मंडी भाव: ${row.mandi_name}${distPart} में ${cropName}${varietyPart} — मॉडल ₹${modalStr}${unitText} (न्यूनतम ₹${minStr} - अधिकतम ₹${maxStr})${datePart ? ` [${datePart}]` : ""}।`;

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
  const savedSet = new Set(savedMandis.map((m) => String(m || "").trim()).filter(Boolean));
  const counts = new Map();
  const meta = new Map();
  mandiFeedCache.forEach((row) => {
    const m = (row.mandi_name || "").trim();
    if (!m) return;
    if (mandiOnlySaved && !savedSet.has(m)) return;
    if (selectedMandiCropFilter && getMandiCropCanonicalKey(row) !== selectedMandiCropFilter) return;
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

function formatMandiMoney(amountPerQtl) {
  const num = Number(amountPerQtl);
  if (!Number.isFinite(num) || num <= 0) return "—";
  if (mandiPriceUnit === "kg") {
    const perKg = num / 100;
    const formatted = perKg.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    return formatted;
  }
  return Math.round(num).toLocaleString("en-IN");
}

function getMandiCropCanonicalKey(row) {
  const names = getMandiRowCropNames(row);
  return String(names.en || names.hi || row.commodity || "").trim().toLowerCase();
}

function populateMandiCropSelect() {
  const sel = document.getElementById("mandi-crop-select");
  if (!sel) return;
  const lang = getLang();
  const isHi = lang === "hi";
  const savedSet = new Set(savedMandis.map((m) => String(m || "").trim()).filter(Boolean));
  const seen = new Map();
  mandiFeedCache.forEach((row) => {
    const mandiClean = (row.mandi_name || "").trim();
    if (mandiOnlySaved && !savedSet.has(mandiClean)) return;
    if (selectedMandiFilter && mandiClean !== selectedMandiFilter) return;
    const key = getMandiCropCanonicalKey(row);
    if (!key || seen.has(key)) return;
    const names = getMandiRowCropNames(row);
    seen.set(key, isHi ? names.hi : names.en);
  });

  const entries = Array.from(seen.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  const allLabel = t("mandi.all_crops", lang);
  sel.innerHTML =
    `<option value="">${escapeHtml(allLabel)} (${entries.length})</option>` +
    entries.map(([k, lbl]) => `<option value="${escapeAttr(k)}">${escapeHtml(lbl)}</option>`).join("");

  if (selectedMandiCropFilter && seen.has(selectedMandiCropFilter)) {
    sel.value = selectedMandiCropFilter;
  } else {
    selectedMandiCropFilter = "";
    sel.value = "";
  }
}

function renderMandiMspBanner() {
  const bannerEl = document.getElementById("mandi-msp-banner");
  if (!bannerEl) return;
  if (typeof getCropMspInfo !== "function" || !selectedMandiCropFilter) {
    bannerEl.classList.add("hidden");
    return;
  }
  const lang = getLang();
  const msp = getCropMspInfo(selectedMandiCropFilter);
  if (!msp) {
    bannerEl.classList.add("hidden");
    return;
  }
  const label = lang === "hi" ? msp.hi : msp.en;
  const unitSuffix = mandiPriceUnit === "kg" ? t("mandi.per_kg", lang) : t("mandi.per_quintal", lang);
  bannerEl.innerHTML = `
    <span>${escapeHtml(label)}</span>
    <span class="num">₹${escapeHtml(formatMandiMoney(msp.qtl))} <small style="font-weight:600;">${escapeHtml(unitSuffix)}</small></span>
  `;
  bannerEl.classList.remove("hidden");
}

function renderMandiList() {
  const listEl = document.getElementById("mandi-list");
  if (!listEl) return;
  stopDynamicLoader(listEl);

  const lang = getLang();
  const isHi = lang === "hi";
  updateHeaderLocationLabel();
  populateMandiCropSelect();
  populateMandiFilterSelect();
  renderMandiMspBanner();

  const unitSuffix = mandiPriceUnit === "kg" ? t("mandi.per_kg", lang) : t("mandi.per_quintal", lang);
  const query = (document.getElementById("mandi-search-input")?.value || "").trim().toLowerCase();
  const savedSet = new Set(savedMandis.map((m) => String(m || "").trim()).filter(Boolean));

  const filtered = mandiFeedCache.filter((row) => {
    const mandiClean = (row.mandi_name || "").trim();
    if (mandiOnlySaved && !savedSet.has(mandiClean)) return false;
    if (selectedMandiFilter && mandiClean !== selectedMandiFilter) return false;
    if (selectedMandiCropFilter && getMandiCropCanonicalKey(row) !== selectedMandiCropFilter) return false;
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

  if (mandiSortBy === "high") {
    filtered.sort((a, b) => {
      const av = Number.isFinite(Number(a.modal_price)) ? Number(a.modal_price) : 0;
      const bv = Number.isFinite(Number(b.modal_price)) ? Number(b.modal_price) : 0;
      return bv - av;
    });
  } else if (mandiSortBy === "low") {
    filtered.sort((a, b) => {
      const avRaw = Number(a.modal_price);
      const bvRaw = Number(b.modal_price);
      const av = Number.isFinite(avRaw) && avRaw > 0 ? avRaw : Number.POSITIVE_INFINITY;
      const bv = Number.isFinite(bvRaw) && bvRaw > 0 ? bvRaw : Number.POSITIVE_INFINITY;
      return av - bv;
    });
  }

  const summaryEl = document.getElementById("mandi-summary-strip");
  const hasFilters = Boolean(query || mandiOnlySaved || selectedMandiFilter || selectedMandiCropFilter);
  if (summaryEl) {
    if (mandiFeedCache.length > 0) {
      const areaName = farmerPrefs.district || farmerPrefs.state || (isHi ? "आपका क्षेत्र" : "Your Area");
      summaryEl.classList.remove("hidden");
      summaryEl.innerHTML = `
        <span>${isHi ? `${filtered.length} मंडी भाव (${escapeHtml(areaName)})` : `${filtered.length} rates around ${escapeHtml(areaName)}`}</span>
        ${hasFilters ? `<button type="button" class="mandi-pill-btn" style="min-height:36px; padding:2px 10px; font-size:0.78rem;" data-reset-mandi-filters="1">${escapeHtml(t("mandi.reset_filters", lang))}</button>` : ""}
      `;
    } else {
      summaryEl.classList.add("hidden");
    }
  }

  if (filtered.length === 0) {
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
      const artUrl = typeof getCropIllustrationUrl === "function"
        ? getCropIllustrationUrl(names.en || names.hi, row.crops?.image_url)
        : (isSafeHttpUrl(row.crops?.image_url) ? row.crops.image_url : "");
      const fbUrl = typeof getCropIllustrationUrl === "function" ? getCropIllustrationUrl(names.en || names.hi, "") : "";
      const cropImg = artUrl
        ? `<img src="${escapeAttr(artUrl)}" data-fallback-src="${escapeAttr(fbUrl)}" alt="${escapeAttr(cropName)}" class="mandi-crop-thumb" onerror="kisangImgFallback(this)" />`
        : `<div class="mandi-crop-thumb" aria-hidden="true">🌾</div>`;

      const rawDiffNum = Number(row.price_diff);
      const rawDiff = Number.isFinite(rawDiffNum) ? rawDiffNum : 0;
      const scaledDiff = mandiPriceUnit === "kg" ? (rawDiff / 100) : Math.round(rawDiff);
      const absScaled = Math.abs(scaledDiff);
      const diffDisplay = mandiPriceUnit === "kg"
        ? absScaled.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })
        : Math.round(absScaled).toLocaleString("en-IN");
      const hasDisplayDiff = absScaled > 0 && diffDisplay !== "0";
      const trendClass = !hasDisplayDiff ? "" : rawDiff > 0 ? "up" : "down";
      const trendLabel = !hasDisplayDiff
        ? (isHi ? "स्थिर" : "Steady")
        : rawDiff > 0
        ? (isHi ? `कल से +₹${diffDisplay}` : `+₹${diffDisplay} vs prev`)
        : (isHi ? `कल से -₹${diffDisplay}` : `-₹${diffDisplay} vs prev`);

      const minFmt = formatMandiMoney(row.min_price);
      const modalFmt = formatMandiMoney(row.modal_price);
      const maxFmt = formatMandiMoney(row.max_price);

      const mandiClean = (row.mandi_name || "").trim();
      const isStarred = savedSet.has(mandiClean);
      const waUrl = buildWhatsAppShareUrl(row);
      const distText =
        row.distanceKm === 0
          ? (isHi ? "आपके ज़िले में" : "In your district")
          : typeof row.distanceKm === "number" && Number.isFinite(row.distanceKm)
          ? (isHi ? `${row.distanceKm.toFixed(1)} किमी दूर` : `${row.distanceKm.toFixed(1)} km away`)
          : [row.district, row.state].filter(Boolean).join(", ");
      const mapQuery = [mandiClean, row.district, row.state].filter(Boolean).join(", ");
      const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

      return `
        <article class="mandi-card stack-sm">
          <div class="mandi-card-header">
            <div class="row" style="align-items:flex-start; min-width:0; flex:1; gap:10px;">
              ${cropImg}
              <div style="min-width:0; flex:1;">
                <div class="mandi-title-row">
                  <strong style="font-size:1.06rem; line-height:1.3;">${escapeHtml(mandiClean)}</strong>
                  <span class="mandi-variety-chip">${escapeHtml(cropName)}${showVarietyBadge ? ` · ${escapeHtml(row.variety)}` : ""}</span>
                </div>
                <div class="mandi-place-line">
                  <span>📍 ${escapeHtml(distText)}</span>
                  ${mapQuery ? `<a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener noreferrer" class="mandi-map-link">${escapeHtml(t("mandi.map_link", lang))}</a>` : ""}
                </div>
              </div>
            </div>

            <button
              type="button"
              class="mandi-star-btn ${isStarred ? "active" : ""}"
              data-save-mandi="${escapeAttr(mandiClean)}"
              aria-label="${escapeAttr(isHi ? (isStarred ? "मंडी हटाएं" : "मंडी सहेजें") : (isStarred ? "Unsave mandi" : "Save mandi"))}"
            >
              <span>${isStarred ? "★" : "☆"}</span>
            </button>
          </div>

          <div class="mandi-price-3col">
            <div class="mandi-price-col">
              <span class="mandi-price-label">${escapeHtml(t("mandi.min_price", lang))}</span>
              <div class="mandi-price-val num">${minFmt === "—" ? "—" : `₹${escapeHtml(minFmt)}<span class="mandi-price-unit">${escapeHtml(unitSuffix)}</span>`}</div>
            </div>
            <div class="mandi-price-col">
              <span class="mandi-price-label">${escapeHtml(t("mandi.modal_price", lang))}</span>
              <div class="mandi-price-val num" style="color:var(--primary-hover);">${modalFmt === "—" ? "—" : `₹${escapeHtml(modalFmt)}<span class="mandi-price-unit">${escapeHtml(unitSuffix)}</span>`}</div>
              <div class="mandi-price-delta ${trendClass}">${escapeHtml(trendLabel)}</div>
            </div>
            <div class="mandi-price-col">
              <span class="mandi-price-label">${escapeHtml(t("mandi.max_price", lang))}</span>
              <div class="mandi-price-val num">${maxFmt === "—" ? "—" : `₹${escapeHtml(maxFmt)}<span class="mandi-price-unit">${escapeHtml(unitSuffix)}</span>`}</div>
            </div>
          </div>

          <div class="mandi-card-footer">
            <div class="row" style="gap:6px; flex-wrap:wrap;">
              <span class="muted" style="font-size:0.78rem;">📅 ${escapeHtml(formatDisplayDate(row.price_date || ""))}</span>
              ${!selectedMandiFilter ? `<button type="button" class="mandi-pill-btn" style="min-height:36px; font-size:0.76rem; padding:3px 10px;" data-filter-mandi="${escapeAttr(mandiClean)}">🔍 ${escapeHtml(t("mandi.filter_this", lang))}</button>` : ""}
            </div>
            ${
              remoteAppControls.show_whatsapp_share !== false
                ? `<a href="${escapeAttr(waUrl)}" target="_blank" rel="noopener noreferrer" class="mandi-map-link" style="display:inline-flex; align-items:center; gap:4px; min-height:36px;"><span>📤</span><span>${escapeHtml(t("mandi.share_wa", lang))}</span></a>`
                : ""
            }
          </div>
        </article>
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
      const res = await fetchWithTimeout(geoUrl, {}, 8000);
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
  const minRaw = parseCleanMandiNumber(pickMandiField(r, ["min_price", "Min_Price", "min_x0020_price", "min"]), 0);
  const maxRaw = parseCleanMandiNumber(pickMandiField(r, ["max_price", "Max_Price", "max_x0020_price", "max"]), 0);
  let modal = parseCleanMandiNumber(pickMandiField(r, ["modal_price", "Modal_Price", "modal_x0020_price", "modal"]), 0);
  if (modal <= 0 && (minRaw > 0 || maxRaw > 0)) {
    modal = minRaw > 0 && maxRaw > 0 ? Math.round((minRaw + maxRaw) / 2) : (maxRaw || minRaw);
  }
  const minP = minRaw > 0 ? minRaw : modal;
  const maxP = maxRaw > 0 ? maxRaw : modal;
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
  const res = await fetchWithTimeout(url, {}, 12000);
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

      // If farmer selected a specific mandi, fetch ALL crops listed by that mandi without dropping other mandis
      if (selectedMandiFilter) {
        let marketRows = [];
        for (const stTry of stateCandidates) {
          marketRows = await queryDataGovMandi(cfg, pageLimit, stTry || "", "", selectedMandiFilter);
          if (marketRows.length > 0) break;
        }
        if (marketRows.length === 0 && stateCandidates[0]) {
          marketRows = await queryDataGovMandi(cfg, pageLimit, "", "", selectedMandiFilter);
        }
        pushUnique(marketRows, farmerState);
      }

      // Tier 1: Exact farmer district (+ all state aliases)
      for (const stTry of stateCandidates) {
        let gotDistrictRows = false;
        for (const dTry of districtAliases) {
          const distRows = await queryDataGovMandi(cfg, pageLimit, stTry || "", dTry);
          if (distRows.length > 0) {
            pushUnique(distRows, farmerState);
            gotDistrictRows = true;
            break;
          }
        }
        if (gotDistrictRows) break;
      }

      // Tier 2: Neighboring mandis in farmer's state (always populate other mandis when a filter is active or below limit)
      const statePool = stateCandidates.filter(Boolean);
      const fallbackCfgState = (cfg.state || "").trim();
      if (statePool.length === 0 && fallbackCfgState) statePool.push(fallbackCfgState);
      if ((selectedMandiFilter || collected.length < desiredLimit) && statePool.length > 0) {
        for (const stTry of statePool) {
          const stateRows = await queryDataGovMandi(cfg, pageLimit, stTry, "", "", 0);
          if (stateRows.length > 0) {
            pushUnique(stateRows, stTry);
            if (desiredLimit > 100 && stateRows.length === pageLimit && collected.length < desiredLimit) {
              const page2 = await queryDataGovMandi(cfg, Math.min(100, desiredLimit - pageLimit), stTry, "", "", pageLimit);
              pushUnique(page2, stTry);
            }
            break;
          }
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
    const res = await fetchWithTimeout(cfg.resource, { headers }, 12000);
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
  const seq = ++mandiRequestSeq;
  const mandiListEl = document.getElementById("mandi-list");
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.mandi) && snap.mandi.length > 0 && mandiFeedCache.length === 0) {
    mandiFeedCache = snap.mandi;
    renderMandiList();
  } else if (mandiFeedCache.length === 0) {
    renderDynamicLoader(mandiListEl, "mandi");
  } else {
    const summaryEl = document.getElementById("mandi-summary-strip");
    if (summaryEl) {
      summaryEl.classList.remove("hidden");
      summaryEl.innerHTML = `<span>🔄 ${getLang() === "hi" ? "ताज़ा मंडी भाव लाया जा रहा है..." : "Syncing latest mandi rates..."}</span>`;
    }
  }

  // Ensure GPS-only users get state/district resolved before querying nearest mandis
  if (
    typeof farmerPrefs.lat === "number" &&
    typeof farmerPrefs.lng === "number" &&
    (!farmerPrefs.state || !farmerPrefs.district) &&
    navigator.onLine
  ) {
    const geo = await reverseGeocodeLocation(farmerPrefs.lat, farmerPrefs.lng);
    if (seq !== mandiRequestSeq) return;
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

  let dbRes = { data: null, error: null };
  let liveRows = [];
  let farmerCoords = { ...DEFAULT_COORDS, isFallback: true };
  try {
    [dbRes, liveRows, farmerCoords] = await Promise.all([
      dbPromise.catch((err) => ({ data: null, error: err })),
      fetchLiveMandiApiRecords().catch(() => []),
      resolveWeatherCoordsAsync().catch(() => ({ ...DEFAULT_COORDS, isFallback: true }))
    ]);
  } catch (err) {
    console.warn("loadMandiFeed fetch error:", err);
  }
  if (seq !== mandiRequestSeq) return;

  const dbRows = !dbRes?.error && Array.isArray(dbRes?.data) ? dbRes.data.map((r) => ({ ...r, _isLive: false })) : [];
  const normalizeMandiDedupKey = (r, isLive) => {
    const names = getMandiRowCropNames(r);
    const cropKey = (names.en || r.commodity || "").toLowerCase();
    let v = (r.variety || "").trim();
    const prefix = r.commodity ? `${String(r.commodity).trim()} (` : "";
    if (!isLive && prefix && v.toLowerCase().startsWith(prefix.toLowerCase()) && v.endsWith(")")) {
      v = v.slice(prefix.length, -1).trim();
    } else {
      const paren = v.match(/^[^()]+\(([^()]+)\)$/);
      if (!isLive && paren) v = paren[1].trim();
    }
    return `${cropKey}|${v.toLowerCase()}|${(r.mandi_name || "").trim().toLowerCase()}|${r.price_date || ""}`;
  };

  const merged = [...dbRows];
  const seenKeys = new Set(dbRows.map((r) => normalizeMandiDedupKey(r, false)));

  liveRows.forEach((lr) => {
    const tagged = { ...lr, _isLive: true };
    const key = normalizeMandiDedupKey(tagged, true);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(tagged);
    }
  });

  if (selectedMandiFilter && Array.isArray(mandiFeedCache) && mandiFeedCache.length > 0) {
    mandiFeedCache.forEach((prevRow) => {
      const key = normalizeMandiDedupKey(prevRow, Boolean(prevRow._isLive));
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        merged.push(prevRow);
      }
    });
  }

  // Compute distance from farmer location for nearest-mandi sorting
  const fStateRaw = (farmerPrefs.state || "").trim();
  const fStateNorm = (fStateRaw ? matchStateName(fStateRaw) : "").toLowerCase();
  const fDistRaw = (farmerPrefs.district || "").trim();
  const fDist = fDistRaw.replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
  const fDistParen = ((fDistRaw.match(/\(([^)]+)\)/) || [])[1] || "").trim().toLowerCase();
  const canUseCoords = Boolean(farmerCoords && !farmerCoords.isFallback);
  const hasExplicitLocation = Boolean(fStateNorm || fDist || canUseCoords);

  if (hasExplicitLocation && merged.length > 0) {
    const uniqueDistricts = [];
    const seenDist = new Set();
    for (const row of merged) {
      const d = (row.district || "").trim().replace(/\s*\(.*?\)\s*/g, "").trim();
      const s = (row.state || "").trim();
      const dk = `${d.toLowerCase()}|${s.toLowerCase()}`;
      if (d && !seenDist.has(dk)) {
        seenDist.add(dk);
        const sNorm = s ? matchStateName(s).toLowerCase() : "";
        uniqueDistricts.push({ district: d, state: s, key: dk, inState: Boolean(fStateNorm && sNorm === fStateNorm) });
      }
    }
    uniqueDistricts.sort((a, b) => Number(b.inState) - Number(a.inState));

    let networkLookups = 0;
    const coordsByDistrict = {};
    if (canUseCoords) {
      const missingForNet = [];
      for (const item of uniqueDistricts) {
        const cached = await resolveDistrictCoordsCached(item.district, item.state, false);
        if (cached) {
          coordsByDistrict[item.key] = cached;
          coordsByDistrict[item.district.toLowerCase()] = cached;
        } else if (networkLookups < 12 && navigator.onLine) {
          networkLookups++;
          missingForNet.push(item);
        }
      }
      if (missingForNet.length > 0) {
        const resolved = await Promise.allSettled(
          missingForNet.map((item) =>
            resolveDistrictCoordsCached(item.district, item.state, true).then((val) => ({ item, val }))
          )
        );
        if (seq !== mandiRequestSeq) return;
        resolved.forEach((res) => {
          if (res.status === "fulfilled" && res.value?.val) {
            const { item, val } = res.value;
            coordsByDistrict[item.key] = val;
            coordsByDistrict[item.district.toLowerCase()] = val;
          }
        });
      }
    }

    merged.forEach((row) => {
      const rDistRaw = (row.district || "").trim();
      const rDist = rDistRaw.replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
      const rDistParen = ((rDistRaw.match(/\(([^)]+)\)/) || [])[1] || "").trim().toLowerCase();
      const rStateNorm = ((row.state || "").trim() ? matchStateName(row.state) : "").toLowerCase();
      const sameState = (fStateNorm && rStateNorm) ? (rStateNorm === fStateNorm) : (!rStateNorm && Boolean(fDist));
      const distAlias = (DISTRICT_ALIASES[fDist] || "").replace(/\s*\(.*?\)\s*/g, "").toLowerCase();
      const fCandidates = [fDist, fDistParen, distAlias].filter(Boolean);
      const rCandidates = [rDist, rDistParen].filter(Boolean);
      const exactDistMatch = Boolean(sameState && fCandidates.some((fc) => rCandidates.includes(fc)));

      const dKey = `${rDist}|${(row.state || "").trim().toLowerCase()}`;
      const rowCoords = coordsByDistrict[dKey] || (sameState ? coordsByDistrict[rDist] : null);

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
      const aState = ((a.state || "").trim() ? matchStateName(a.state) : "").toLowerCase();
      const bState = ((b.state || "").trim() ? matchStateName(b.state) : "").toLowerCase();
      const sA = fStateNorm && aState === fStateNorm ? 1 : 0;
      const sB = fStateNorm && bState === fStateNorm ? 1 : 0;
      if (sA !== sB) return sB - sA;
      return String(b.price_date || "").localeCompare(String(a.price_date || ""));
    });
  } else if (merged.length > 0) {
    merged.sort((a, b) => String(b.price_date || "").localeCompare(String(a.price_date || "")));
  }

  if (merged.length > 0 || (navigator.onLine && !dbRes?.error && !latestMandiApiError)) {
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
    if (activeSchemeLevel === "state") {
      if (farmerState) {
        stateNoteEl.textContent = showAllStatesSchemes
          ? (lang === "hi" ? "सभी राज्यों की योजनाएं दिख रही हैं।" : "Showing schemes for all states.")
          : (lang === "hi" ? `राज्य: ${farmerState} की योजनाएं दिख रही हैं।` : `Showing schemes for ${farmerState}.`);
        if (allStatesBtn) {
          allStatesBtn.classList.remove("hidden");
          allStatesBtn.classList.toggle("active", showAllStatesSchemes);
          allStatesBtn.textContent = showAllStatesSchemes
            ? (lang === "hi" ? `केवल ${farmerState}` : `Only ${farmerState}`)
            : t("schemes.show_all_states", lang);
        }
      } else {
        stateNoteEl.textContent = lang === "hi"
          ? "अपने राज्य की योजनाएं देखने के लिए ऊपर से स्थान चुनें।"
          : "Select your State above to filter schemes for your state.";
        allStatesBtn?.classList.add("hidden");
      }
      stateBarEl.classList.remove("hidden");
    } else {
      stateBarEl.classList.add("hidden");
    }
  }

  const farmerStateNorm = farmerPrefs.state ? matchStateName(farmerPrefs.state).toLowerCase() : "";
  const filtered = schemesFeedCache.filter((s) => {
    if (s.level !== activeSchemeLevel) return false;
    if (activeSchemeLevel === "state" && farmerStateNorm && !showAllStatesSchemes) {
      const states = Array.isArray(s.states) ? s.states : [];
      if (states.length > 0) {
        return states.some((st) => matchStateName(st).toLowerCase() === farmerStateNorm);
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
        <div class="card-compact scheme-card stack-sm">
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
  const schemesListEl = document.getElementById("schemes-list");
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.schemes) && snap.schemes.length > 0) {
    schemesFeedCache = snap.schemes;
    schemeLinksBySchemeId = snap.schemeLinksBySchemeId || {};
    renderSchemesList();
  } else if (schemesFeedCache.length === 0) {
    renderDynamicLoader(schemesListEl, "schemes");
  }
  if (!hasDb()) {
    if (schemesFeedCache.length === 0) renderSchemesList();
    return;
  }
  let rendered = false;
  try {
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
    rendered = true;
  } catch (err) {
    console.warn("loadSchemesAndLinks error:", err);
  }
  if (rendered || schemesFeedCache.length === 0) {
    renderSchemesList();
  }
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
              class="video-thumb-btn"
              data-play-video="1"
              data-container-id="${escapeAttr(playerId)}"
              data-yt-id="${escapeAttr(cleanYtId)}"
              data-video-title="${escapeAttr(title)}"
            >
              <img
                src="${thumbUrl}"
                alt="${escapeAttr(title)}"
                style="width:100%; max-height:220px; object-fit:cover; border-radius:12px; border:1px solid var(--border); display:block; background:var(--bg);"
                onerror="this.style.minHeight='160px'; this.alt='Video';"
              />
              <span class="video-play-overlay" aria-hidden="true">▶</span>
              <span class="badge video-tap-pill">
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

  if (nextState) {
    localNotifiedProducts.add(productId);
  } else {
    localNotifiedProducts.delete(productId);
    remoteNotifiedProducts.delete(productId);
  }
  productInterestCounts[productId] = Math.max(0, prevCount + (nextState ? 1 : -1));
  saveJsonArray(LOCAL_NOTIFY_KEY, Array.from(localNotifiedProducts));
  renderProductsList();

  try {
    if (currentSession && currentSession.user && hasDb()) {
      let dbError = null;
      if (nextState) {
        const res = await db.from("product_interest").upsert(
          { product_id: productId, user_id: currentSession.user.id },
          { onConflict: "product_id,user_id", ignoreDuplicates: true }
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
      }
      if (dbError) throw dbError;
    }
  } catch {
    if (prevLocal) localNotifiedProducts.add(productId);
    else localNotifiedProducts.delete(productId);
    if (prevRemote) remoteNotifiedProducts.add(productId);
    else remoteNotifiedProducts.delete(productId);
    productInterestCounts[productId] = prevCount;
    saveJsonArray(LOCAL_NOTIFY_KEY, Array.from(localNotifiedProducts));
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
        <div class="card-compact product-card stack-sm">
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
  try {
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
  } catch (err) {
    console.warn("loadCropsFeed error:", err);
  }
}

async function loadVideosAndProducts() {
  const videosListEl = document.getElementById("videos-list");
  const productsListEl = document.getElementById("products-list");
  const snap = loadFeedsSnapshot();
  if (Array.isArray(snap.videos) && snap.videos.length > 0) {
    videosFeedCache = snap.videos;
    renderVideosList();
  } else if (videosFeedCache.length === 0) {
    renderDynamicLoader(videosListEl, "videos");
  }
  if (Array.isArray(snap.products) && snap.products.length > 0) {
    productsFeedCache = snap.products;
    productInterestCounts = snap.productInterestCounts || {};
    renderProductsList();
  } else if (productsFeedCache.length === 0) {
    renderDynamicLoader(productsListEl, "products");
  }
  if (!hasDb()) {
    if (videosFeedCache.length === 0) renderVideosList();
    if (productsFeedCache.length === 0) renderProductsList();
    return;
  }

  try {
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
    } else if (videosFeedCache.length === 0) {
      renderVideosList();
    }

    let countsLoaded = false;
    const nextCounts = {};
    if (!rpcRes.error && Array.isArray(rpcRes.data)) {
      rpcRes.data.forEach((row) => {
        nextCounts[row.product_id] = Number(row.interest_count || 0);
      });
      countsLoaded = true;
    } else {
      const fallbackRes = await db.from("product_interest").select("product_id, user_id");
      if (!fallbackRes?.error && Array.isArray(fallbackRes?.data)) {
        fallbackRes.data.forEach((row) => {
          nextCounts[row.product_id] = (nextCounts[row.product_id] || 0) + 1;
        });
        countsLoaded = true;
      }
    }

    if (countsLoaded) {
      productInterestCounts = nextCounts;
      saveFeedSnapshot("productInterestCounts", productInterestCounts);
    }

    if (!ownIntRes.error && Array.isArray(ownIntRes.data)) {
      remoteNotifiedProducts = new Set();
      ownIntRes.data.forEach((row) => remoteNotifiedProducts.add(row.product_id));
    }

    if (!prodRes.error && Array.isArray(prodRes.data)) {
      productsFeedCache = prodRes.data;
      saveFeedSnapshot("products", prodRes.data);
      renderProductsList();
    } else if (productsFeedCache.length === 0) {
      renderProductsList();
    }
  } catch (err) {
    console.warn("loadVideosAndProducts error:", err);
    if (videosFeedCache.length === 0) renderVideosList();
    if (productsFeedCache.length === 0) renderProductsList();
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
    if (activeTab === "eligibility") switchTab("home");
  }
  document.getElementById("videos-list")?.parentElement?.classList.toggle("hidden", !showVideos);
  document.getElementById("home-tile-videos")?.classList.toggle("hidden", !showVideos);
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
  const aiDisabled = remoteChatbotConfig.enabled === false;
  const aiFab = document.getElementById("ai-fab-btn");
  const aiMic = document.getElementById("ai-mic-btn");
  const aiTitle = document.getElementById("ai-drawer-title");
  if (aiFab) aiFab.classList.toggle("hidden", aiDisabled);
  document.getElementById("home-ai-stat-pill")?.classList.toggle("hidden", aiDisabled);
  document.getElementById("home-tile-ai")?.classList.toggle("hidden", aiDisabled);
  document.getElementById("care-ask-ai-btn")?.classList.toggle("hidden", aiDisabled);
  if (aiMic) aiMic.classList.toggle("hidden", remoteChatbotConfig.voice_enabled === false);
  if (aiTitle) {
    const rawCustom = lang === "en" ? remoteChatbotConfig.bot_name_en : remoteChatbotConfig.bot_name_hi;
    const isLegacyTitle = /^(किसान सहायक|Kisan AI Assistant|Kisan AI|KisanG AI|KisanG Mitra AI|Mitra AI|मित्र AI)$/i.test((rawCustom || "").trim());
    aiTitle.textContent = (rawCustom && !isLegacyTitle)
      ? rawCustom.replace(/\bgemini(?:\s+ai)?\b/gi, "KisanG AI Mitra").replace(/\b(?:kisang\s+)?mitra\s+ai\b/gi, "KisanG AI Mitra")
      : "KisanG AI Mitra";
  }
  renderPromoPosters();
}

async function loadPublicAppSettings() {
  const prevWeatherSig = JSON.stringify(remoteWeatherConfig);
  const snap = loadFeedsSnapshot();
  if (snap.publicSettings) {
    if (snap.publicSettings.chatbot_public) remoteChatbotConfig = { ...remoteChatbotConfig, ...snap.publicSettings.chatbot_public };
    if (snap.publicSettings.weather_public) remoteWeatherConfig = { ...remoteWeatherConfig, ...snap.publicSettings.weather_public };
    if (snap.publicSettings.app_controls) remoteAppControls = { ...remoteAppControls, ...snap.publicSettings.app_controls };
    if (snap.publicSettings.mandi_api_public) remoteMandiApiConfig = { ...remoteMandiApiConfig, ...snap.publicSettings.mandi_api_public };
    if (snap.publicSettings.promo_posters) remotePromoPosters = Array.isArray(snap.publicSettings.promo_posters.posters) ? snap.publicSettings.promo_posters.posters : [];
    if (snap.publicSettings.broadcast_notifications) remoteBroadcastNotifications = Array.isArray(snap.publicSettings.broadcast_notifications.notifications) ? snap.publicSettings.broadcast_notifications.notifications : [];
    if (snap.publicSettings.ui_assets) {
      remoteUiAssets = { ...remoteUiAssets, ...snap.publicSettings.ui_assets };
      applyUiAssetsToDOM();
      renderCropChips();
    }
    applyAppSettingsToUI();
    if (typeof updateNotifBellAndInbox === "function") updateNotifBellAndInbox();
  }
  if (!hasDb()) {
    remoteChatbotConfig._loaded = true;
    return;
  }

  let data = null;
  let error = null;
  try {
    const res = await db
      .from("app_settings")
      .select("key, value")
      .eq("is_public", true);
    data = res?.data || null;
    error = res?.error || null;
  } catch (err) {
    console.warn("loadPublicAppSettings error:", err);
    return;
  } finally {
    remoteChatbotConfig._loaded = true;
  }
  if (error || !Array.isArray(data)) return;

  const map = {};
  data.forEach((row) => {
    map[row.key] = row.value || {};
  });

  if (map.chatbot_public) remoteChatbotConfig = { ...remoteChatbotConfig, ...map.chatbot_public, _loaded: true };
  if (map.weather_public) remoteWeatherConfig = { ...remoteWeatherConfig, ...map.weather_public };
  if (map.app_controls) remoteAppControls = { ...remoteAppControls, ...map.app_controls };
  if (map.mandi_api_public) remoteMandiApiConfig = { ...remoteMandiApiConfig, ...map.mandi_api_public };
  if (map.promo_posters) remotePromoPosters = Array.isArray(map.promo_posters.posters) ? map.promo_posters.posters : [];
  else remotePromoPosters = [];
  if (map.broadcast_notifications) remoteBroadcastNotifications = Array.isArray(map.broadcast_notifications.notifications) ? map.broadcast_notifications.notifications : [];
  else remoteBroadcastNotifications = [];
  if (map.ui_assets) {
    remoteUiAssets = { ...remoteUiAssets, ...map.ui_assets };
  }
  applyUiAssetsToDOM();
  renderCropChips();

  try { aiChatReplyCache.clear(); localStorage.removeItem("kisang_ai_chat_cache_v1"); } catch {}
  saveFeedSnapshot("publicSettings", map);
  applyAppSettingsToUI();
  renderPromoPosters();
  if (typeof updateNotifBellAndInbox === "function") updateNotifBellAndInbox();
  if (authGateMode === "ready" && typeof dispatchNewNotificationsToSystem === "function") {
    dispatchNewNotificationsToSystem();
  }
  ensureAiWelcomeMessage();
  renderAiMessages();
  renderMandiList();
  if (authGateMode === "ready" && JSON.stringify(remoteWeatherConfig) !== prevWeatherSig) {
    loadWeather(true);
  }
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

function formatAiOutputHtml(rawText) {
  const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
  const formatted = lines.map((line) => {
    let clean = line
      .replace(/^\s*#{1,6}\s+/, "")
      .replace(/^\s*[\*\-•]\s+/, "• ")
      .replace(/`/g, "")
      .replace(/\bgemini(?:\s+ai)?\b/gi, "KisanG AI Mitra")
      .replace(/\b(?:kisang\s+)?mitra\s+ai\b/gi, "KisanG AI Mitra");
    let safe = escapeHtml(clean);
    safe = safe.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/__([^_\n]+?)__/g, "<strong>$1</strong>");
    safe = safe.replace(/\*/g, "");
    return safe;
  });
  return formatted.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function getAiWelcomeText(lang = getLang()) {
  const custom = (lang === "en" ? remoteChatbotConfig.welcome_en : remoteChatbotConfig.welcome_hi) || "";
  const trimmed = custom.trim();
  if (!trimmed || /किसान सहायक|Kisan AI Assistant|KisanG Mitra AI|Mitra AI|gemini/i.test(trimmed)) {
    return t("ai.welcome", lang);
  }
  return trimmed;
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
        : (isUser ? escapeHtml(m.text) : formatAiOutputHtml(m.text));
      return `
        <div class="chat-bubble" style="display:flex; justify-content:${isUser ? "flex-end" : "flex-start"};">
          <div
            class="card-compact"
            style="max-width:86%; padding:10px 13px; border-radius:${isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px"}; background:${isUser ? "linear-gradient(135deg, #145C33 0%, #19723F 100%)" : "#FFFFFF"}; color:${isUser ? "#FFFFFF" : "var(--text)"}; border-color:${isUser ? "#145C33" : "#D8E5DC"}; box-shadow:var(--shadow-xs); font-size:0.94rem; line-height:1.52; white-space:pre-line;"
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
  const isHi = lang === "hi";
  const lines = [];
  if (farmerPrefs.full_name) lines.push(`Farmer: ${farmerPrefs.full_name}`);
  const selectedCrops = farmerPrefs.primary_crops || [];
  if (selectedCrops.length > 0 && typeof buildCropCarePlan === "function") {
    const stageSummaries = selectedCrops.slice(0, 3).map((k) => {
      const plot = cropCarePlans[k] || {};
      const plan = buildCropCarePlan(k, { lang, sowingDate: plot.sowingDate, stageKey: plot.stageKey || "sowing", area: plot.area || 1, unit: plot.unit || "acre" });
      const cur = plan.stages.find((s) => s.isCurrent);
      return `${getCareCropLabel(k, lang)}(${cur ? cur.title.replace(/^\d+\.\s*/, "") : plan.activeStage}${plan.daysAfterSowing != null ? ` D${plan.daysAfterSowing}` : ""},${plan.areaLabel})`;
    });
    lines.push(`Crops: ${stageSummaries.join("; ")}`);
  }
  if (latestWeatherSnapshot) {
    const wind = Math.round(Number(latestWeatherSnapshot.windSpeed ?? 0));
    const rain = Math.round(Number(latestWeatherSnapshot.rainProb ?? 0));
    const temp = Math.round(Number(latestWeatherSnapshot.tempC ?? 0));
    const weekRain = Array.isArray(latestWeatherSnapshot.daily)
      ? latestWeatherSnapshot.daily.slice(0, 7).reduce((acc, d) => acc + Number(d.rainMm || 0), 0).toFixed(0)
      : null;
    const windLimit = Number.isFinite(Number(remoteWeatherConfig.spray_wind_kmh)) && Number(remoteWeatherConfig.spray_wind_kmh) > 0
      ? Number(remoteWeatherConfig.spray_wind_kmh)
      : 18;
    lines.push(`Weather(${latestWeatherSnapshot.label}): ${temp}C,Rain ${rain}%,Wind ${wind}km/h(${wind > windLimit ? "hold spray" : "spray ok"})${weekRain != null ? `,7dRain ${weekRain}mm` : ""}`);
  }
  const activePosters = typeof getActiveMatchingPosters === "function" ? getActiveMatchingPosters() : [];
  if (activePosters.length > 0) {
    const pText = activePosters.slice(0, 2).map((p) => `${isHi ? (p.title_hi || p.title_en) : (p.title_en || p.title_hi)} [Home Notice]`).join("; ");
    lines.push(`UrgentNotices: ${pText}`);
  }
  if (savedMandis.length > 0) lines.push(`SavedMandis: ${savedMandis.slice(0, 2).join(", ")}`);
  if (mandiFeedCache.length > 0) {
    const normCrop = (val) => (typeof normalizeCareCropKey === "function" ? normalizeCareCropKey(val) : String(val || "").toLowerCase());
    const prefSet = new Set(selectedCrops.map((c) => normCrop(c)));
    const prioritized = [
      ...mandiFeedCache.filter((m) => prefSet.has(normCrop(m.crops?.name_en || m.commodity || ""))),
      ...mandiFeedCache
    ];
    const seenM = new Set();
    const pickedM = [];
    for (const m of prioritized) {
      const k = `${m.mandi_name}|${m.crops?.name_en || m.commodity}`;
      if (seenM.has(k)) continue;
      seenM.add(k);
      pickedM.push(m);
      if (pickedM.length >= 4) break;
    }
    const topMandi = pickedM.map((m) => {
      const names = getMandiRowCropNames(m);
      const diff = Number(m.price_diff || 0);
      const diffStr = diff > 0 ? `+₹${diff}` : diff < 0 ? `-₹${Math.abs(diff)}` : "";
      return `${lang === "en" ? names.en : names.hi}@${m.mandi_name}:₹${m.modal_price}${diffStr}`;
    });
    lines.push(`Rates: ${topMandi.join("; ")}`);
  }
  if (schemesFeedCache.length > 0) {
    const fSt = farmerPrefs.state ? matchStateName(farmerPrefs.state).toLowerCase() : "";
    const stateSchemes = schemesFeedCache.filter((s) => s.status === "active" && fSt && Array.isArray(s.states) && s.states.some((st) => matchStateName(st).toLowerCase() === fSt));
    const centralSchemes = schemesFeedCache.filter((s) => s.status === "active" && s.level === "central");
    const activeSchemes = [...stateSchemes, ...centralSchemes]
      .slice(0, 3)
      .map((s) => (lang === "en" ? (s.title_en || s.title_hi) : (s.title_hi || s.title_en)));
    if (activeSchemes.length > 0) lines.push(`Schemes: ${activeSchemes.join("; ")}`);
  }
  if (videosFeedCache.length > 0) {
    const vids = videosFeedCache.slice(0, 2).map((v) => (isHi ? (v.title_hi || v.title_en) : (v.title_en || v.title_hi)));
    if (vids.length > 0) lines.push(`Videos: ${vids.join("; ")}`);
  }
  if (productsFeedCache.length > 0) {
    const prods = productsFeedCache.slice(0, 3).map((p) => (isHi ? (p.name_hi || p.name_en) : (p.name_en || p.name_hi)));
    if (prods.length > 0) lines.push(`Products: ${prods.join("; ")}`);
  }
  return lines.join("\n");
}

function buildLocalAssistantReply(question) {
  const { lang, location, crops } = getFarmerContextSummary();
  const q = question.toLowerCase();
  const isHi = lang === "hi";
  const greetName = farmerPrefs.full_name ? (isHi ? `${farmerPrefs.full_name} जी, ` : `${farmerPrefs.full_name}, `) : "";
  const cropText = crops.length > 0 ? crops.join(", ") : (isHi ? "आपकी फसलें" : "your crops");
  const windLimit = Number.isFinite(Number(remoteWeatherConfig.spray_wind_kmh)) && Number(remoteWeatherConfig.spray_wind_kmh) > 0
    ? Number(remoteWeatherConfig.spray_wind_kmh)
    : 18;

  const mentionsSpray = q.includes("spray") || q.includes("छिड़काव") || q.includes("सिंचाई") || q.includes("irrigation") || q.includes("पानी") || q.includes("हवा") || q.includes("wind") || q.includes("मौसम") || q.includes("weather") || q.includes("बारिश") || q.includes("rain");
  const mentionsMandi = q.includes("mandi") || q.includes("मंडी") || q.includes("भाव") || q.includes("price") || q.includes("rate") || q.includes("msp");
  const mentionsScheme = q.includes("scheme") || q.includes("योजना") || q.includes("दस्तावेज़") || q.includes("document") || q.includes("पात्रता") || q.includes("eligib") || q.includes("token") || q.includes("टोकन");
  const mentionsProduct = q.includes("product") || q.includes("उत्पाद") || q.includes("खाद") || q.includes("seed") || q.includes("बीज") || q.includes("video") || q.includes("वीडियो");

  if (mentionsProduct && (productsFeedCache.length > 0 || videosFeedCache.length > 0)) {
    const pNames = productsFeedCache.slice(0, 3).map((p) => (isHi ? (p.name_hi || p.name_en) : (p.name_en || p.name_hi))).join(", ");
    const vNames = videosFeedCache.slice(0, 2).map((v) => (isHi ? (v.title_hi || v.title_en) : (v.title_en || v.title_hi))).join(", ");
    return isHi
      ? `${greetName}KisanG पर आपके लिए सेवाएं (${location}):\n${pNames ? `• हमारे उत्पाद: ${pNames}\n` : ""}${vNames ? `• खेती वीडियो: ${vNames}\n` : ""}• फसल अनुसार सिंचाई व खाद मात्रा के लिए 'होम -> स्मार्ट फसल केयर' खोलें।`
      : `${greetName}your KisanG resources (${location}):\n${pNames ? `• KisanG Products: ${pNames}\n` : ""}${vNames ? `• Farming Videos: ${vNames}\n` : ""}• Open 'Home -> Smart Crop Care' for your exact stage fertilizer & irrigation plan.`;
  }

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
        return `• ${cName} — ${r.mandi_name}${r.district ? ` (${r.district})` : ""}: ₹${Number(r.modal_price)}/${isHi ? "क्विंटल" : "qtl"} (${r.min_price}–${r.max_price}) [${formatDisplayDate(r.price_date)}]`;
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
    const activePosters = typeof getActiveMatchingPosters === "function" ? getActiveMatchingPosters() : [];
    const posterHint = activePosters.length > 0
      ? "\n• " + activePosters.slice(0, 2).map((p) => `${isHi ? (p.title_hi || p.title_en) : (p.title_en || p.title_hi)} (होम स्क्रीन पोस्टर)`).join(", ")
      : "";
    const activeSchemes = schemesFeedCache.filter((s) => s.status === "active").slice(0, 3);
    const schemeHint = activeSchemes.length > 0
      ? "\n• " + activeSchemes.map((s) => (isHi ? (s.title_hi || s.title_en) : (s.title_en || s.title_hi))).filter(Boolean).join(", ")
      : "";
    return isHi
      ? `सरकारी योजनाएं व जरूरी सूचनाएं:${posterHint}${schemeHint}\n• 'योजनाएं' टैब में 'केंद्र सरकार' या 'राज्य सरकार' चुनकर ज़रूरी कागज़ात और पोर्टल देखें।\n• होम स्क्रीन पर 'पात्रता जांचें' से अपनी पात्रता तुरंत जांच सकते हैं।`
      : `Schemes & Urgent Notices:${posterHint}${schemeHint}\n• Open the 'Schemes' tab, switch between 'Central Govt' and 'State Govt', and tap 'Open Portals' to view required documents and official links.\n• Tap 'Check Eligibility' on the Home screen for an instant personal check.`;
  }

  return isHi
    ? `KisanG AI Mitra (${location} · ${cropText}):\n• मौसम व सलाह के लिए 'होम', ताज़ा भाव के लिए 'मंडी भाव', खेती के वीडियो व उत्पादों के लिए 'वीडियो', और सरकारी पोर्टल के लिए 'योजनाएं' टैब देखें।\n• अधिक सटीक जानकारी के लिए अपनी फसल (जैसे गेहूं भाव, छिड़काव, योजना दस्तावेज़) लिखकर पूछें।`
    : `KisanG AI Mitra (${location} · ${cropText}):\n• Use 'Home' for weather & alerts, 'Mandi Bhav' for prices, 'Videos' for guides & products, and 'Schemes' for government portals.\n• Ask about a specific crop, weather spraying, mandi price, or government scheme.`;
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

let cropCarePlans = loadCropCarePlans();
let activeCareCropKey = "";
let pendingAiPhoto = null;

function loadCropCarePlans() {
  try {
    const raw = localStorage.getItem(CROP_CARE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveCropCarePlans(plans) {
  cropCarePlans = plans || {};
  try {
    localStorage.setItem(CROP_CARE_STORAGE_KEY, JSON.stringify(cropCarePlans));
  } catch { /* ignore */ }
  if (authGateMode === "ready") {
    queueProfileCloudSync({ crop_care_plans: cropCarePlans });
  }
}

function getCareCropLabel(cropKey, lang = getLang()) {
  const options = getEffectiveCropOptions();
  const found = options.find((c) => c.key === cropKey || c.en.toLowerCase() === String(cropKey || "").toLowerCase());
  if (found) return lang === "en" ? found.en : found.hi;
  const matched = typeof matchCropRecord === "function" ? matchCropRecord(cropKey) : null;
  if (matched) return lang === "en" ? (matched.name_en || cropKey) : (matched.name_hi || cropKey);
  return cropKey;
}

function renderHomeCropCareSummary() {
  const cropsBadge = document.getElementById("home-crop-care-crops");
  if (!cropsBadge) return;

  const lang = getLang();
  const isHi = lang === "hi";
  const selected = farmerPrefs.primary_crops || [];
  if (selected.length === 0) {
    cropsBadge.textContent = isHi ? "🌾 फसल चुनें" : "🌾 Select your crops";
    return;
  }

  const labels = selected.map((k) => getCareCropLabel(k, lang));
  cropsBadge.textContent = `🌾 ${labels.slice(0, 3).join(", ")}${labels.length > 3 ? ` +${labels.length - 3}` : ""}`;
}

function getWeatherBucket() {
  if (!latestWeatherSnapshot) return "normal";
  const rain = Number(latestWeatherSnapshot.rainProb ?? 0);
  const temp = Number(latestWeatherSnapshot.tempC ?? 25);
  const wind = Number(latestWeatherSnapshot.windSpeed ?? 8);
  const rainTag = rain >= 45 ? "rainy" : "dry";
  const tempTag = temp >= 35 ? "hot" : temp <= 12 ? "cold" : "mild";
  const windTag = wind > Number(remoteWeatherConfig.spray_wind_kmh || 18) ? "windy" : "calm";
  return `${rainTag}_${tempTag}_${windTag}`;
}

function renderCropCareScreen() {
  renderHomeCropCareSummary();
  const pillsEl = document.getElementById("care-crop-pills");
  const advEl = document.getElementById("care-today-advisory");
  const timelineEl = document.getElementById("care-stages-timeline");
  const sowingInput = document.getElementById("care-sowing-date");
  const stageSelect = document.getElementById("care-stage-select");
  const areaInput = document.getElementById("care-area-input");
  const unitSelect = document.getElementById("care-unit-select");
  if (!pillsEl || !advEl || !timelineEl) return;

  const lang = getLang();
  const isHi = lang === "hi";
  const selected = farmerPrefs.primary_crops || [];
  const cropList = selected.length > 0 ? selected : ["wheat", "soybean"];
  if (!activeCareCropKey || !cropList.includes(activeCareCropKey)) {
    activeCareCropKey = cropList[0];
  }

  pillsEl.innerHTML = cropList.map((k) => {
    const label = getCareCropLabel(k, lang);
    const active = k === activeCareCropKey;
    return `<button type="button" class="chip ${active ? "active" : ""}" data-care-select-crop="${escapeAttr(k)}">${escapeHtml(label)}</button>`;
  }).join("");

  const plot = cropCarePlans[activeCareCropKey] || { sowingDate: "", stageKey: "sowing", area: 1, unit: "acre" };
  if (sowingInput && document.activeElement !== sowingInput) sowingInput.value = plot.sowingDate || "";
  if (areaInput && document.activeElement !== areaInput) areaInput.value = plot.area || 1;
  if (unitSelect) unitSelect.value = plot.unit === "bigha" ? "bigha" : "acre";

  if (typeof buildCropCarePlan !== "function") return;

  const plan = buildCropCarePlan(activeCareCropKey, {
    lang,
    sowingDate: plot.sowingDate || "",
    stageKey: plot.stageKey || "sowing",
    area: plot.area || 1,
    unit: plot.unit || "acre",
    weather: latestWeatherSnapshot,
    windLimit: remoteWeatherConfig.spray_wind_kmh || 18
  });

  if (stageSelect) {
    stageSelect.value = plan.activeStage;
  }

  const dasBadge = plan.daysAfterSowing != null
    ? `<span class="badge badge-info num">${isHi ? `बुवाई से ${plan.daysAfterSowing} दिन` : `Day ${plan.daysAfterSowing} after sowing`}</span>`
    : "";

  const weatherRows = plan.weatherAdvisories.map((a) => `
    <div class="care-advisory-pill ${a.ok ? "is-ok" : "is-warn"}">
      ${escapeHtml(a.text)}
    </div>
  `).join("");

  advEl.innerHTML = `
    <div class="row-between" style="flex-wrap:wrap; gap:6px;">
      <strong style="font-size:0.94rem;">${isHi ? `आज की मौसम-आधारित सलाह (${plan.areaLabel})` : `Today's Weather Actions (${plan.areaLabel})`}</strong>
      ${dasBadge}
    </div>
    ${weatherRows || `<p class="muted" style="font-size:0.86rem;">${isHi ? "मौसम डेटा लोड हो रहा है..." : "Weather context updating..."}</p>`}
  `;

  timelineEl.innerHTML = plan.stages.map((st, idx) => `
    <article class="stage-timeline-card ${st.isCurrent ? "is-current" : ""} stack-sm">
      <div class="row-between" style="gap:8px; flex-wrap:wrap;">
        <div class="row" style="gap:8px; min-width:0;">
          <span class="stage-step-circle ${st.isCurrent ? "is-current" : ""}">${idx + 1}</span>
          <strong style="color:${st.isCurrent ? "var(--primary)" : "var(--text)"};">${escapeHtml(st.title.replace(/^\d+\.\s*/, ""))}</strong>
        </div>
        <div class="row" style="gap:6px;">
          <span class="badge badge-info">${escapeHtml(st.daysLabel)}</span>
          ${st.isCurrent ? `<span class="badge badge-up">${isHi ? "वर्तमान चरण" : "Current Stage"}</span>` : ""}
        </div>
      </div>
      <p style="font-size:0.9rem;">${escapeHtml(st.summary)}</p>
      <div class="stack-sm care-stage-meta-box">
        <div><strong>💧 ${isHi ? "सिंचाई:" : "Irrigation:"}</strong> ${escapeHtml(st.irrigation)}</div>
        <div><strong>🧪 ${isHi ? "खाद/उर्वरक:" : "Fertilizer:"}</strong> ${escapeHtml(st.fertilizer)}</div>
        <div><strong>🛡️ ${isHi ? "देखभाल व सुरक्षा:" : "Pest & Care:"}</strong> ${escapeHtml(st.care)}</div>
      </div>
    </article>
  `).join("");
}

function renderCareOfflineFallback(outEl, cropLabel, isHi, isOffline) {
  outEl.innerHTML = `
    <div class="row-between" style="flex-wrap:wrap; gap:6px;">
      <strong>🌱 ${escapeHtml(cropLabel)} — ${isHi ? "ऑफलाइन स्मार्ट गाइड" : "Offline Agronomy Summary"}</strong>
      <span class="badge badge-accent">${isOffline ? (isHi ? "ऑफलाइन मोड" : "Offline") : (isHi ? "स्मार्ट गाइड" : "Built-in Guide")}</span>
    </div>
    <p class="muted" style="font-size:0.86rem;">
      ${isOffline
        ? (isHi ? "इंटरनेट न होने के कारण नीचे चरणबद्ध ऑफलाइन फसल केयर गाइड सक्रिय है।" : "Internet is offline — the stage-by-stage crop care guide below remains fully active.")
        : (isHi ? "नीचे आपकी फसल की अवस्था और मौसम के अनुसार पूरी चरणबद्ध देखभाल गाइड सक्रिय है।" : "Detailed stage-by-stage care tailored to your crop stage and weather is active below.")}
    </p>
  `;
}

async function generateGeminiCropCareInsights() {
  const outEl = document.getElementById("care-ai-output");
  const btn = document.getElementById("care-gemini-btn");
  if (!outEl || !activeCareCropKey) return;

  const seq = ++careAiRequestSeq;
  const lang = getLang();
  const isHi = lang === "hi";
  const plot = cropCarePlans[activeCareCropKey] || { sowingDate: "", stageKey: "sowing", area: 1, unit: "acre" };
  const plan = typeof buildCropCarePlan === "function"
    ? buildCropCarePlan(activeCareCropKey, {
        lang,
        sowingDate: plot.sowingDate || "",
        stageKey: plot.stageKey || "sowing",
        area: plot.area || 1,
        unit: plot.unit || "acre",
        weather: latestWeatherSnapshot,
        windLimit: remoteWeatherConfig.spray_wind_kmh || 18
      })
    : { activeStage: plot.stageKey || "sowing", areaLabel: isHi ? "1 एकड़" : "1 Acre", daysAfterSowing: null };

  const cropLabel = getCareCropLabel(activeCareCropKey, lang);
  const stateKey = (farmerPrefs.state || "india").trim().toLowerCase();
  const weatherBucket = getWeatherBucket();
  const areaKey = String(plan.areaLabel || "1 acre").trim().toLowerCase().replace(/\s+/g, "_");
  const cacheKey = `${plan.cropKey || activeCareCropKey}|${plan.activeStage}|${stateKey}|${weatherBucket}|${areaKey}|${lang}`;

  outEl.classList.remove("hidden");
  renderDynamicLoader(outEl, "crop_care");

  // 1. Check Local 36h Cache first (zero network/API cost)
  try {
    const localCache = JSON.parse(localStorage.getItem(CROP_CARE_AI_CACHE_KEY) || "{}");
    const hit = localCache[cacheKey];
    if (hit && Date.now() < Number(hit.expiresAt || 0) && hit.text) {
      outEl.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap; gap:6px;">
          <strong>✨ ${escapeHtml(cropLabel)} — KisanG AI Mitra</strong>
          <span class="badge badge-up">${isHi ? "कैश्ड सलाह" : "Cached"}</span>
        </div>
        <div style="white-space:pre-line; font-size:0.92rem; line-height:1.55;">${formatAiOutputHtml(hit.text)}</div>
      `;
      return;
    }
  } catch { /* ignore */ }

  if (btn) btn.disabled = true;
  try {
    const weatherSummary = latestWeatherSnapshot
      ? `${Math.round(Number(latestWeatherSnapshot.tempC ?? 0))}°C, Rain ${Math.round(Number(latestWeatherSnapshot.rainProb ?? 0))}%, Wind ${Math.round(Number(latestWeatherSnapshot.windSpeed ?? 0))} km/h`
      : "Unavailable";
    const locationText = [farmerPrefs.district, farmerPrefs.state].filter(Boolean).join(", ") || "India";

    let replyText = "";
    let fromCache = false;

    // 2. Check Shared Supabase ai_crop_insights_cache table (serves 1000 farmers from 1 AI call)
    if (hasDb() && navigator.onLine) {
      try {
        const { data: sharedCached } = await db
          .from("ai_crop_insights_cache")
          .select("insight_text, expires_at")
          .eq("cache_key", cacheKey)
          .gt("expires_at", new Date().toISOString())
          .maybeSingle();

        if (seq !== careAiRequestSeq) return;
        if (sharedCached?.insight_text) {
          replyText = sharedCached.insight_text;
          fromCache = true;
        }
      } catch { /* ignore cache lookup failure */ }
    }

    // 3. Call AI via Supabase Edge Function (preferred) or direct provider if enabled
    if (!replyText && navigator.onLine) {
      const cfg = remoteChatbotConfig;
      const shouldUseEdge = cfg.provider === "supabase_edge" || cfg.provider === "built_in" || (cfg.provider === "gemini" && !cfg.client_direct);
      if (hasDb() && db.functions?.invoke && shouldUseEdge) {
        const rawModel = (cfg.model || "").trim();
        const looksLikeLlm = /^(gemini-|gpt-|llama|claude|mistral)/i.test(rawModel);
        const fnName = (cfg.provider === "supabase_edge" && rawModel && !looksLikeLlm) ? rawModel : KISANG_AI_FUNCTION_NAME;
        try {
          const { data, error } = await db.functions.invoke(fnName, {
            body: {
              mode: "crop_care",
              model: looksLikeLlm ? rawModel : undefined,
              crop: plan.cropKey || activeCareCropKey,
              cropLabel,
              stage: plan.activeStage,
              daysAfterSowing: plan.daysAfterSowing,
              state: stateKey,
              location: locationText,
              areaLabel: plan.areaLabel,
              weatherBucket,
              weatherSummary,
              lang
            }
          });
          if (seq !== careAiRequestSeq) return;
          if (!error && data && typeof data.reply === "string" && data.reply.trim()) {
            replyText = data.reply.trim();
            fromCache = Boolean(data.cached);
          }
        } catch { /* fallback below */ }
      }

      if (!replyText && cfg.provider === "gemini" && cfg.client_direct && cfg.api_key) {
        const modelName = await resolveDirectGeminiModel(cfg.api_key, cfg.model);
        if (seq !== careAiRequestSeq) return;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.api_key)}`;
        const sys = `You are KisanG AI Mitra, senior agronomist inside KisanG app. Never mention Gemini or Google. Write clean plain text WITHOUT markdown asterisks (* or **), hashtags (#), or backticks. Reply concisely in ${isHi ? "simple Hindi (Devanagari)" : "simple English"} with 4 brief sections (Irrigation, Fertilizer for ${plan.areaLabel}, Pest/Spray Window, Yield Tip). Remind to confirm chemical doses with KVK.`;
        const prompt = `Crop: ${cropLabel}\nStage: ${plan.activeStage}\nLocation: ${locationText}\nWeather: ${weatherSummary}`;
        const genCfg = { temperature: 0.3, maxOutputTokens: isHi ? 520 : 380 };
        if (/2\.5|3\./i.test(modelName)) genCfg.thinkingConfig = { thinkingBudget: 0 };
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: sys }] },
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: genCfg
          })
        });
        if (seq !== careAiRequestSeq) return;
        if (res.ok) {
          const json = await res.json();
          const txt = json?.candidates?.[0]?.content?.parts
            ?.filter((p) => !p.thought && typeof p.text === "string")
            ?.map((p) => p.text)
            .join("\n")
            .trim();
          if (txt) replyText = txt;
        }
      }
    }

    if (seq !== careAiRequestSeq) return;
    if (replyText) {
      try {
        const localCache = JSON.parse(localStorage.getItem(CROP_CARE_AI_CACHE_KEY) || "{}");
        localCache[cacheKey] = { text: replyText, expiresAt: Date.now() + 36 * 60 * 60 * 1000 };
        localStorage.setItem(CROP_CARE_AI_CACHE_KEY, JSON.stringify(localCache));
      } catch { /* ignore */ }

      outEl.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap; gap:6px;">
          <strong>✨ ${escapeHtml(cropLabel)} — KisanG AI Mitra</strong>
          <span class="badge badge-up">${fromCache ? (isHi ? "साझा संग्रह से" : "Shared Cache") : "KisanG AI Mitra"}</span>
        </div>
        <div style="white-space:pre-line; font-size:0.92rem; line-height:1.55;">${formatAiOutputHtml(replyText)}</div>
      `;
    } else {
      renderCareOfflineFallback(outEl, cropLabel, isHi, !navigator.onLine);
    }
  } catch (err) {
    console.warn("Crop Care AI fallback:", err);
    if (seq === careAiRequestSeq) {
      renderCareOfflineFallback(outEl, cropLabel, isHi, !navigator.onLine);
    }
  } finally {
    if (btn && seq === careAiRequestSeq) btn.disabled = false;
  }
}

function compressImageFileToBase64(file, maxDim = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        try {
          if (!img.width || !img.height) throw new Error("Empty image dimensions");
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable");
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          const base64 = dataUrl.split(",")[1] || "";
          if (!base64) throw new Error("Empty image data");
          resolve({ base64, mimeType: "image/jpeg", previewUrl: dataUrl, name: file.name || "crop.jpg" });
        } catch (err) {
          reject(err instanceof Error ? err : new Error("Image processing failed"));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function setPendingAiPhoto(photoObj) {
  pendingAiPhoto = photoObj || null;
  const bar = document.getElementById("ai-photo-preview-bar");
  const thumb = document.getElementById("ai-photo-thumb");
  const nameEl = document.getElementById("ai-photo-name");
  if (!bar) return;
  if (pendingAiPhoto) {
    if (thumb) thumb.src = pendingAiPhoto.previewUrl;
    if (nameEl) nameEl.textContent = pendingAiPhoto.name || (getLang() === "hi" ? "फ़ोटो संलग्न" : "Photo ready");
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
    if (thumb) thumb.removeAttribute("src");
  }
}

let cachedAutoGeminiModel = "";
const aiChatReplyCache = new Map();
const AI_CHAT_PERSIST_KEY = "kisang_ai_chat_cache_v1";

function getPersistedAiReply(cacheKey) {
  if (!cacheKey) return "";
  if (aiChatReplyCache.has(cacheKey)) {
    const memHit = aiChatReplyCache.get(cacheKey);
    if (Date.now() - memHit.ts < 6 * 3600 * 1000) return memHit.text;
  }
  try {
    const store = JSON.parse(localStorage.getItem(AI_CHAT_PERSIST_KEY) || "{}");
    const hit = store[cacheKey];
    if (hit && Date.now() - Number(hit.ts || 0) < 6 * 3600 * 1000 && hit.text) {
      aiChatReplyCache.set(cacheKey, hit);
      return hit.text;
    }
  } catch { /* ignore */ }
  return "";
}

function savePersistedAiReply(cacheKey, text) {
  if (!cacheKey || !text) return;
  const entry = { text, ts: Date.now() };
  aiChatReplyCache.set(cacheKey, entry);
  try {
    const store = JSON.parse(localStorage.getItem(AI_CHAT_PERSIST_KEY) || "{}");
    store[cacheKey] = entry;
    const keys = Object.keys(store);
    if (keys.length > 20) {
      keys.sort((a, b) => Number(store[a]?.ts || 0) - Number(store[b]?.ts || 0));
      for (let i = 0; i < keys.length - 20; i++) delete store[keys[i]];
    }
    localStorage.setItem(AI_CHAT_PERSIST_KEY, JSON.stringify(store));
  } catch { /* ignore */ }
}

function isZeroTokenLocalFaq(question) {
  const q = String(question || "").trim().toLowerCase();
  if (!q || q.length > 85) return false;
  if (/(मंडी भाव कैसे देखें|how to check mandi bhav|योजनाओं के दस्तावेज़|documents for schemes)/i.test(q)) return true;
  const asksRate = /(भाव|price|rate|mandi|मंडी|msp)/i.test(q) && !/(क्यों|कब बेच|भविष्य|forecast|care|रोग|खाद|उर्वरक|sim|fertil|spray|कैसे बढ़ा|टोकन)/i.test(q);
  if (asksRate && mandiFeedCache.some((m) => {
    const names = getMandiRowCropNames(m);
    const hi = (names.hi || "").toLowerCase();
    const en = (names.en || "").toLowerCase();
    return (hi && q.includes(hi)) || (en && q.includes(en)) || (m.mandi_name && q.includes(m.mandi_name.toLowerCase()));
  })) {
    return true;
  }
  return false;
}

async function resolveDirectGeminiModel(apiKey, requestedModel) {
  const req = (requestedModel || "").trim();
  if (req && !/^(auto|kisan-ai)$/i.test(req)) return req;
  if (cachedAutoGeminiModel) return cachedAutoGeminiModel;
  try {
    const res = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (res.ok) {
      const json = await res.json();
      const valid = (json?.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
        .map((m) => String(m.name || "").replace(/^models\//, ""))
        .filter((n) => /gemini/i.test(n) && /flash/i.test(n) && !/(embedding|aqa|imagen|image|veo|tts|audio|live|pro|1\.0|1\.5|2\.0)/i.test(n));
      valid.sort((a, b) => {
        const aLite = /lite/i.test(a) ? 1 : 0;
        const bLite = /lite/i.test(b) ? 1 : 0;
        if (aLite !== bLite) return bLite - aLite;
        const va = parseFloat((a.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
        const vb = parseFloat((b.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
        return vb - va;
      });
      if (valid[0]) {
        cachedAutoGeminiModel = valid[0];
        return valid[0];
      }
    }
  } catch { /* fallback */ }
  return "gemini-2.5-flash-lite";
}

async function generateAssistantReply(question, photoData = null) {
  if (!photoData && isZeroTokenLocalFaq(question)) {
    return buildLocalAssistantReply(question);
  }
  if (!remoteChatbotConfig._loaded && navigator.onLine && hasDb()) {
    try { await loadPublicAppSettings(); } catch { /* ignore */ }
  }
  const ctx = getFarmerContextSummary();
  const cfg = remoteChatbotConfig;
  const provider = cfg.provider || "built_in";
  const chatCacheKey = !photoData ? `${provider}|${ctx.lang}|${ctx.location}|${(farmerPrefs.primary_crops || []).join(",")}|${question.toLowerCase().trim()}` : "";
  const persistedHit = getPersistedAiReply(chatCacheKey);
  if (persistedHit) return persistedHit;

  const farmContext = buildLiveFarmDataBlock(ctx.lang);
  const directRules = "You are KisanG AI Mitra (never mention Gemini/Google). NO asterisks (* or **), #, or backticks. Direct ONLY to KisanG tabs (Weather Card, Smart Crop Care, Mandi Bhav, Schemes, Videos/Products, 📷 Leaf Scan).";
  const systemPrompt = `${cfg.system_prompt ? cfg.system_prompt.slice(0, 320) : "You are KisanG AI Mitra."}\n${directRules}\nReply in concise ${ctx.lang === "hi" ? "Hindi" : "English"} (3-5 short • points). Loc:${ctx.location}. Crops:${ctx.crops.join(",") || "General"}.\n${farmContext}`;

  const turnLimit = Math.max(0, Math.min(3, Number(cfg.history_turns ?? 2)));
  const nonLoadingMsgs = aiMessages.filter((m) => !m.isWelcome && !m.isLoading);
  const recentHistory = turnLimit > 0
    ? nonLoadingMsgs
        .slice(-(turnLimit * 2 + 1), -1)
        .map((m) => ({ role: m.role, text: String(m.text || "").slice(0, 220) }))
    : [];

  let remoteFailNote = "";

  if (navigator.onLine) {
    // 1. Supabase Edge Function (with automatic 1x retry for cold-start reliability)
    const shouldInvokeEdge = provider === "supabase_edge" ||
      (provider === "gemini" && !cfg.client_direct) ||
      (photoData && provider === "built_in");
    if (shouldInvokeEdge && hasDb() && db.functions?.invoke) {
      const rawModel = (cfg.model || "").trim();
      const looksLikeLlm = /^(gemini-|gpt-|llama|claude|mistral)/i.test(rawModel);
      const fnName = (provider === "supabase_edge" && rawModel && !looksLikeLlm) ? rawModel : KISANG_AI_FUNCTION_NAME;
      const invokePayload = {
        mode: "chat",
        model: looksLikeLlm ? rawModel : undefined,
        question: question.slice(0, 400),
        lang: ctx.lang,
        farmerName: farmerPrefs.full_name || undefined,
        location: ctx.location,
        crops: ctx.crops,
        systemPrompt: cfg.system_prompt ? cfg.system_prompt.slice(0, 320) : undefined,
        context: farmContext,
        history: recentHistory,
        imageBase64: photoData?.base64 || undefined,
        imageMimeType: photoData?.mimeType || undefined
      };
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const invokePromise = db.functions.invoke(fnName, { body: invokePayload });
          const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error("Edge AI timeout")), 18000));
          const { data, error } = await Promise.race([invokePromise, timeoutPromise]);
          const edgeReply = data?.reply || data?.answer || data?.message;
          if (!error && typeof edgeReply === "string" && edgeReply.trim()) {
            const finalEdge = edgeReply.trim();
            if (!data?.quotaReached) savePersistedAiReply(chatCacheKey, finalEdge);
            return finalEdge;
          }
          if (error) {
            let status = error.context?.status || 0;
            let detail = error.message || "Edge AI error";
            try {
              if (error.context && typeof error.context.json === "function") {
                const j = await error.context.json();
                if (j?.error) detail = j.error;
              }
            } catch { /* ignore */ }
            remoteFailNote = detail;
            if (status >= 400 && status < 500 && status !== 429) break;
          }
        } catch (err) {
          remoteFailNote = err?.message || "Edge AI network error";
        }
        if (attempt === 0) await new Promise((r) => setTimeout(r, 450));
      }
    }

    // 2. Direct Google Gemini REST API (when enabled by admin — supports photo scan too)
    if (provider === "gemini" && cfg.client_direct && cfg.api_key) {
      try {
        const modelName = await resolveDirectGeminiModel(cfg.api_key, cfg.model);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.api_key)}`;
        const geminiHistory = [...recentHistory];
        while (geminiHistory.length > 0 && geminiHistory[0].role === "assistant") {
          geminiHistory.shift();
        }
        const currentParts = [];
        if (photoData?.base64) {
          currentParts.push({ inline_data: { mime_type: photoData.mimeType || "image/jpeg", data: photoData.base64 } });
        }
        currentParts.push({ text: question.slice(0, 400) });

        const contents = [
          ...geminiHistory.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.text }]
          })),
          { role: "user", parts: currentParts }
        ];
        const genCfg = { temperature: Number(cfg.temperature ?? 0.3), maxOutputTokens: photoData ? 460 : (ctx.lang === "hi" ? 420 : 280) };
        if (/2\.5|3\./i.test(modelName)) genCfg.thinkingConfig = { thinkingBudget: 0 };
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: genCfg
          })
        });
        if (res.ok) {
          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts
            ?.filter((p) => !p.thought && typeof p.text === "string")
            ?.map((p) => p.text)
            .join("\n")
            .trim();
          if (text) {
            savePersistedAiReply(chatCacheKey, text);
            return text;
          }
        } else {
          remoteFailNote = res.status === 429 ? "API rate limit reached" : `HTTP ${res.status}`;
        }
      } catch {
        remoteFailNote = "AI connection failed";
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
          if (text) {
            savePersistedAiReply(chatCacheKey, text);
            return text;
          }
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
            history: recentHistory,
            imageBase64: photoData?.base64 || undefined,
            imageMimeType: photoData?.mimeType || undefined
          })
        });
        if (res.ok) {
          const json = await res.json();
          const text = json?.reply || json?.answer || json?.message;
          if (typeof text === "string" && text.trim()) {
            const cleanWebhook = text.trim();
            savePersistedAiReply(chatCacheKey, cleanWebhook);
            return cleanWebhook;
          }
        } else {
          remoteFailNote = `HTTP ${res.status}`;
        }
      } catch {
        remoteFailNote = "Webhook connection failed";
      }
    }
  }

  if (photoData) {
    return ctx.lang === "hi"
      ? `📷 पत्ती/फसल फोटो की जांच अभी नहीं हो सकी${remoteFailNote ? ` (${remoteFailNote})` : ""}। कृपया सक्रिय इंटरनेट के साथ दोबारा फोटो भेजें, या अपनी फसल व लक्षण लिखकर पूछें।`
      : `📷 Leaf photo analysis is currently unavailable${remoteFailNote ? ` (${remoteFailNote})` : ""}. Check your connection and retry, or describe the symptoms in text.`;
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
  sheet.classList.toggle("is-compact-vh", vh < 500);

  const maxH = Math.min(660, Math.max(120, Math.round(vh - 8)));
  sheet.style.height = `${maxH}px`;
  sheet.style.maxHeight = `${Math.max(120, Math.round(vh - 4))}px`;
  if (logEl && logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 120) {
    logEl.scrollTop = logEl.scrollHeight;
  }
}

function openAiDrawer() {
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");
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
  voiceSessionSeq++;
  if (activeSpeechRecognition) {
    const prevRec = activeSpeechRecognition;
    activeSpeechRecognition = null;
    try { prevRec.abort ? prevRec.abort() : prevRec.stop(); } catch { /* ignore */ }
  }
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.classList.add("hidden");
  document.getElementById("ai-chat-input")?.blur();

  const sheet = document.getElementById("ai-drawer-sheet");
  if (sheet) {
    sheet.style.height = "";
    sheet.style.maxHeight = "";
    sheet.classList.remove("is-compact-vh");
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
  updateKeyboardBodyState();
}

async function handleAiQuestionSubmit(rawText, overridePhoto = null) {
  const photoData = overridePhoto === false ? null : (overridePhoto || pendingAiPhoto);
  const lang = getLang();
  const text = (rawText || "").trim() || (photoData
    ? (lang === "hi" ? "कृपया इस फसल/पत्ती की फोटो जांचकर रोग, कीट और सुरक्षित उपचार बताएं।" : "Analyze this crop leaf photo for disease/pest and treatment.")
    : "");
  if (!text || aiGenerating) return;

  if (overridePhoto !== false) setPendingAiPhoto(null);
  const reqSeq = ++aiRequestSeq;
  const sendBtn = document.getElementById("ai-send-btn");
  aiGenerating = true;
  if (sendBtn) sendBtn.disabled = true;

  ensureAiWelcomeMessage();
  aiMessages.push({ role: "user", text: photoData ? `📷 ${text}` : text });
  aiMessages.push({
    role: "assistant",
    text: lang === "hi" ? "सोच रहा हूँ..." : "Thinking...",
    isLoading: true
  });
  renderAiMessages();

  try {
    const reply = await generateAssistantReply(text, photoData);
    if (reqSeq !== aiRequestSeq) return;
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: reply });
  } catch {
    if (reqSeq !== aiRequestSeq) return;
    aiMessages = aiMessages.filter((m) => !m.isLoading);
    aiMessages.push({ role: "assistant", text: buildLocalAssistantReply(text) });
  } finally {
    if (reqSeq === aiRequestSeq) {
      aiGenerating = false;
      if (sendBtn) sendBtn.disabled = false;
      renderAiMessages();
    }
  }
}

window.onNativeVoiceResult = function (transcript) {
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) {
    voiceStatus.dataset.listening = "0";
    voiceStatus.classList.add("hidden");
  }
  const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  if (!nativeVoiceActive || !isOpen) return;
  nativeVoiceActive = false;
  const text = String(transcript || "").trim();
  if (!text) return;
  const inputEl = document.getElementById("ai-chat-input");
  if (!aiGenerating) {
    if (inputEl) inputEl.value = "";
    handleAiQuestionSubmit(text);
  } else if (inputEl) {
    inputEl.value = text;
  }
};

window.onNativeVoiceCancel = function () {
  nativeVoiceActive = false;
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) {
    voiceStatus.dataset.listening = "0";
    voiceStatus.classList.add("hidden");
  }
};

window.onNativeVoiceError = function () {
  const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  nativeVoiceActive = false;
  const voiceStatus = document.getElementById("ai-voice-status");
  if (voiceStatus) voiceStatus.dataset.listening = "0";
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
    if (nativeVoiceActive) {
      nativeVoiceActive = false;
      if (voiceStatus) {
        voiceStatus.dataset.listening = "0";
        voiceStatus.classList.add("hidden");
      }
      if (typeof window.KisanAndroid.stopVoiceInput === "function") {
        try { window.KisanAndroid.stopVoiceInput(); } catch { /* ignore */ }
      }
      return;
    }
    nativeVoiceActive = true;
    setBanner("ai-voice-status", `🎤 ${t("ai.listening", lang)}`, "badge-up");
    if (voiceStatus) voiceStatus.dataset.listening = "1";
    try {
      window.KisanAndroid.startVoiceInput(lang === "en" ? "en-IN" : "hi-IN");
    } catch {
      nativeVoiceActive = false;
      window.onNativeVoiceError();
    }
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setBanner("ai-voice-status", t("ai.mic_unsupported", lang), "badge-accent");
    return;
  }

  if (activeSpeechRecognition) {
    const prevRec = activeSpeechRecognition;
    activeSpeechRecognition = null;
    voiceSessionSeq++;
    try { prevRec.abort ? prevRec.abort() : prevRec.stop(); } catch { /* ignore */ }
    if (voiceStatus) {
      voiceStatus.dataset.listening = "0";
      voiceStatus.classList.add("hidden");
    }
    return;
  }

  const myVoiceSeq = ++voiceSessionSeq;
  const recognition = new SpeechRecognition();
  recognition.lang = lang === "en" ? "en-IN" : "hi-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  activeSpeechRecognition = recognition;
  let hadSpeechError = false;

  setBanner("ai-voice-status", `🎤 ${t("ai.listening", lang)}`, "badge-up");
  if (voiceStatus) voiceStatus.dataset.listening = "1";

  recognition.onresult = (event) => {
    if (activeSpeechRecognition !== recognition) return;
    const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
    if (!isOpen) return;
    const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
    if (voiceStatus) {
      voiceStatus.dataset.listening = "0";
      voiceStatus.classList.add("hidden");
    }
    if (transcript) {
      if (!aiGenerating) {
        if (inputEl) inputEl.value = "";
        handleAiQuestionSubmit(transcript);
      } else if (inputEl) {
        inputEl.value = transcript;
      }
    }
  };

  recognition.onerror = (event) => {
    if (activeSpeechRecognition !== recognition) return;
    hadSpeechError = true;
    if (voiceStatus) voiceStatus.dataset.listening = "0";
    const isOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
    if (!isOpen) return;
    const errCode = String(event?.error || "").toLowerCase();
    const msg = (errCode === "not-allowed" || errCode === "service-not-allowed")
      ? (lang === "hi" ? "माइक्रोफ़ोन अनुमति बंद है — कृपया खाता में जाकर अनुमति दें।" : "Microphone permission blocked — allow Microphone in Account Permissions.")
      : (lang === "hi" ? "आवाज़ स्पष्ट नहीं सुनाई दी। कृपया दोबारा प्रयास करें या लिखें।" : "Couldn't capture speech clearly. Try again or type.");
    setBanner("ai-voice-status", msg, "badge-accent");
  };

  recognition.onend = () => {
    if (activeSpeechRecognition !== recognition) return;
    activeSpeechRecognition = null;
    if (!hadSpeechError && voiceStatus && myVoiceSeq === voiceSessionSeq && voiceStatus.dataset.listening === "1") {
      voiceStatus.dataset.listening = "0";
      voiceStatus.classList.add("hidden");
    }
  };

  try {
    recognition.start();
  } catch {
    if (activeSpeechRecognition === recognition) activeSpeechRecognition = null;
    if (voiceStatus) voiceStatus.dataset.listening = "0";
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

let baselineInnerH = window.innerHeight || 0;
let lastViewportW = window.innerWidth || 0;
let photoPickSeq = 0;

function updateKeyboardBodyState() {
  const vv = window.visualViewport;
  const curW = window.innerWidth || 0;
  const curH = window.innerHeight || 0;
  if (Math.abs(curW - lastViewportW) > 80) {
    lastViewportW = curW;
    baselineInnerH = curH;
  }
  if (curH > baselineInnerH) baselineInnerH = curH;
  const aiOpen = document.getElementById("ai-drawer-backdrop")?.classList.contains("is-open");
  const activeTag = (document.activeElement?.tagName || "").toUpperCase();
  const isTouchLike = window.matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window;
  const imeResized = baselineInnerH - curH > 120;
  const vvShrink = vv && (curH - vv.height > 120);
  const isTextInput = isTouchLike && ["INPUT", "TEXTAREA"].includes(activeTag) && document.activeElement?.id !== "ai-chat-input" && (imeResized || !baselineInnerH);
  document.body.classList.toggle("keyboard-open", !aiOpen && (isTextInput || Boolean(vvShrink) || imeResized));
}

async function initKisanGApp() {
  setAuthViewMode("checking");
  hydrateFeedsFromSnapshot();
  applyUiAssetsToDOM();
  applyTranslations();
  registerServiceWorker();
  syncProfileFormFromPrefs();
  syncOfflineBanner();
  if (navigator.onLine && hasDb()) {
    loadPublicAppSettings().catch(() => {});
    loadCropsFeed().catch(() => {});
  }

  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      baselineInnerH = window.innerHeight || 0;
      lastViewportW = window.innerWidth || 0;
      updateKeyboardBodyState();
      syncAiSheetViewport();
    }, 180);
  });

  window.addEventListener("online", () => {
    syncOfflineBanner();
    if (authGateMode === "ready") {
      loadPublicAppSettings().then(() => {
        loadWeather(true);
        loadCropsFeed();
        loadNewsFeed();
        loadMandiFeed();
        loadSchemesAndLinks();
        loadVideosAndProducts();
      });
    }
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
      selectedMandiCropFilter = "";
      mandiOnlySaved = false;
      const sel = document.getElementById("mandi-filter-select");
      if (sel) sel.value = "";
      const cropSel = document.getElementById("mandi-crop-select");
      if (cropSel) cropSel.value = "";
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

  document.getElementById("home-posters-container")?.addEventListener("click", (e) => {
    const card = e.target.closest("[data-promo-poster-idx]");
    if (!card) return;
    const idx = Number(card.getAttribute("data-promo-poster-idx"));
    const poster = getActiveMatchingPosters()[idx];
    if (!poster) return;
    const targetUrl = (poster.action_url || "").trim();
    if (poster.action_type === "internal_tab" && VALID_TABS.includes(targetUrl)) {
      switchTab(targetUrl);
      return;
    }
    if (isSafeHttpUrl(targetUrl)) {
      openExternalUrlSafe(targetUrl);
    }
  });

  // Bottom navigation tabs
  document.querySelectorAll(".nav-item[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  // Quick tiles, Home Crop Care card & header location chip
  document.querySelectorAll("[data-tab-target]").forEach((el) => {
    if (el.id === "open-products-tile-btn") return;
    el.addEventListener("click", () => switchTab(el.getAttribute("data-tab-target")));
    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          switchTab(el.getAttribute("data-tab-target"));
        }
      });
    }
  });

  // Ensure external links inside feeds open smoothly via Android Chrome Custom Tabs bridge when in APK
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest("a[href][target='_blank']");
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    if (window.KisanAndroid && typeof window.KisanAndroid.openExternalUrl === "function" && isSafeHttpUrl(href)) {
      e.preventDefault();
      openExternalUrlSafe(href);
    }
  });

  const locationBackBtn = document.getElementById("location-back-btn");
  if (locationBackBtn) {
    locationBackBtn.addEventListener("click", () => {
      const ds = document.getElementById("district-search-input");
      if (ds) ds.value = "";
      populateStateDropdown(farmerPrefs.state);
      populateDistrictDropdown(farmerPrefs.state, farmerPrefs.district, "");
      switchTab(lastPrimaryTab || "home", { restoreScroll: true });
    });
  }

  const eligibilityBackBtn = document.getElementById("eligibility-back-btn");
  if (eligibilityBackBtn) {
    eligibilityBackBtn.addEventListener("click", () => switchTab(lastPrimaryTab || "home", { restoreScroll: true }));
  }

  const cropCareBackBtn = document.getElementById("crop-care-back-btn");
  if (cropCareBackBtn) {
    cropCareBackBtn.addEventListener("click", () => switchTab(lastPrimaryTab || "home", { restoreScroll: true }));
  }

  const weatherBackBtn = document.getElementById("weather-back-btn");
  if (weatherBackBtn) {
    weatherBackBtn.addEventListener("click", () => switchTab(lastPrimaryTab || "home", { restoreScroll: true }));
  }

  const weatherCard = document.getElementById("weather-card");
  if (weatherCard) {
    weatherCard.addEventListener("click", () => switchTab("weather"));
    weatherCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        switchTab("weather");
      }
    });
  }

  const homeWeatherRefreshBtn = document.getElementById("home-weather-refresh-btn");
  if (homeWeatherRefreshBtn) {
    homeWeatherRefreshBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      homeWeatherRefreshBtn.disabled = true;
      homeWeatherRefreshBtn.classList.add("is-loading-spin");
      try {
        await loadWeather(true);
      } finally {
        homeWeatherRefreshBtn.disabled = false;
        homeWeatherRefreshBtn.classList.remove("is-loading-spin");
      }
    });
  }

  const advWeatherRefreshBtn = document.getElementById("adv-weather-refresh-btn");
  if (advWeatherRefreshBtn) {
    advWeatherRefreshBtn.addEventListener("click", async () => {
      advWeatherRefreshBtn.disabled = true;
      advWeatherRefreshBtn.classList.add("is-loading-spin");
      try {
        await loadWeather(true);
      } finally {
        advWeatherRefreshBtn.disabled = false;
        advWeatherRefreshBtn.classList.remove("is-loading-spin");
      }
    });
  }

  // Smart Crop Care Controls
  document.getElementById("care-edit-crops-btn")?.addEventListener("click", () => {
    document.getElementById("care-crop-picker-box")?.classList.toggle("hidden");
  });

  document.getElementById("care-crop-pills")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-care-select-crop]");
    if (!btn) return;
    careAiRequestSeq++;
    const aiPlanBtn = document.getElementById("care-gemini-btn");
    if (aiPlanBtn) aiPlanBtn.disabled = false;
    activeCareCropKey = btn.getAttribute("data-care-select-crop");
    document.getElementById("care-ai-output")?.classList.add("hidden");
    renderCropCareScreen();
  });

  const savePlotField = () => {
    if (!activeCareCropKey) return;
    careAiRequestSeq++;
    const aiPlanBtn = document.getElementById("care-gemini-btn");
    if (aiPlanBtn) aiPlanBtn.disabled = false;
    document.getElementById("care-ai-output")?.classList.add("hidden");
    const prev = cropCarePlans[activeCareCropKey] || {};
    const parsedArea = Number(document.getElementById("care-area-input")?.value);
    cropCarePlans[activeCareCropKey] = {
      ...prev,
      sowingDate: document.getElementById("care-sowing-date")?.value || "",
      stageKey: document.getElementById("care-stage-select")?.value || "sowing",
      area: Number.isFinite(parsedArea) && parsedArea > 0 ? parsedArea : (prev.area || 1),
      unit: document.getElementById("care-unit-select")?.value || "acre"
    };
    saveCropCarePlans(cropCarePlans);
    renderCropCareScreen();
  };

  document.getElementById("care-sowing-date")?.addEventListener("change", savePlotField);
  document.getElementById("care-stage-select")?.addEventListener("change", () => {
    const dt = document.getElementById("care-sowing-date");
    if (dt) dt.value = "";
    savePlotField();
  });
  document.getElementById("care-area-input")?.addEventListener("input", () => {
    const val = document.getElementById("care-area-input")?.value ?? "";
    if (val === "" || val.endsWith(".")) return;
    savePlotField();
  });
  document.getElementById("care-area-input")?.addEventListener("change", savePlotField);
  document.getElementById("care-unit-select")?.addEventListener("change", savePlotField);
  document.getElementById("care-gemini-btn")?.addEventListener("click", generateGeminiCropCareInsights);

  document.getElementById("care-ask-ai-btn")?.addEventListener("click", () => {
    const lang = getLang();
    const cropLabel = getCareCropLabel(activeCareCropKey, lang);
    const plot = cropCarePlans[activeCareCropKey] || {};
    const computedPlan = typeof buildCropCarePlan === "function"
      ? buildCropCarePlan(activeCareCropKey, {
          lang,
          sowingDate: plot.sowingDate || "",
          stageKey: plot.stageKey || "sowing",
          area: plot.area || 1,
          unit: plot.unit || "acre",
          weather: latestWeatherSnapshot,
          windLimit: remoteWeatherConfig.spray_wind_kmh || 18
        })
      : null;
    const stageKey = computedPlan?.activeStage || plot.stageKey || "sowing";
    const stageText = t(`care.stage_${stageKey}`, lang).replace(/^\d+\.\s*/, "") || stageKey;
    openAiDrawer();
    const q = lang === "hi"
      ? `${cropLabel} (${stageText}) की अभी सिंचाई, खाद और रोग सुरक्षा के बारे में बताएं।`
      : `Give irrigation, fertilizer and pest care advice for ${cropLabel} (${stageText}).`;
    if (aiGenerating) {
      const inp = document.getElementById("ai-chat-input");
      if (inp) inp.value = q;
      return;
    }
    handleAiQuestionSubmit(q, false);
  });

  const carePhotoBtn = document.getElementById("care-photo-btn");
  const carePhotoInput = document.getElementById("care-photo-input");
  if (carePhotoBtn && carePhotoInput) {
    carePhotoBtn.addEventListener("click", () => carePhotoInput.click());
    carePhotoInput.addEventListener("change", async () => {
      const file = carePhotoInput.files?.[0];
      carePhotoInput.value = "";
      if (!file) return;
      const pickId = ++photoPickSeq;
      carePhotoBtn.disabled = true;
      try {
        const photo = await compressImageFileToBase64(file);
        if (pickId !== photoPickSeq) return;
        const lang = getLang();
        const cropLabel = getCareCropLabel(activeCareCropKey, lang);
        const promptText = lang === "hi"
          ? `${cropLabel} की इस पत्ती/फसल फोटो की जांच करें और संभावित रोग या कमी का उपचार बताएं।`
          : `Inspect this ${cropLabel} leaf/crop photo and suggest disease/pest/nutrient treatment.`;
        openAiDrawer();
        if (aiGenerating) {
          setPendingAiPhoto(photo);
          const inp = document.getElementById("ai-chat-input");
          if (inp) inp.value = promptText;
        } else {
          handleAiQuestionSubmit(promptText, photo);
        }
      } catch {
        if (pickId !== photoPickSeq) return;
        openAiDrawer();
        setBanner("ai-voice-status", getLang() === "hi" ? "फोटो पढ़ने में त्रुटि।" : "Could not read photo.", "badge-down");
      } finally {
        carePhotoBtn.disabled = false;
      }
    });
  }

  // AI Drawer Photo Scan Controls
  const aiPhotoBtn = document.getElementById("ai-photo-btn");
  const aiPhotoInput = document.getElementById("ai-photo-input");
  const aiPhotoClearBtn = document.getElementById("ai-photo-clear-btn");
  if (aiPhotoBtn && aiPhotoInput) {
    aiPhotoBtn.addEventListener("click", () => aiPhotoInput.click());
    aiPhotoInput.addEventListener("change", async () => {
      const file = aiPhotoInput.files?.[0];
      aiPhotoInput.value = "";
      if (!file) return;
      const pickId = ++photoPickSeq;
      aiPhotoBtn.disabled = true;
      try {
        const compressed = await compressImageFileToBase64(file);
        if (pickId !== photoPickSeq) return;
        setPendingAiPhoto(compressed);
      } catch {
        if (pickId !== photoPickSeq) return;
        setBanner("ai-voice-status", getLang() === "hi" ? "फोटो पढ़ने में त्रुटि।" : "Could not process photo.", "badge-down");
      } finally {
        aiPhotoBtn.disabled = false;
      }
    });
  }
  if (aiPhotoClearBtn) {
    aiPhotoClearBtn.addEventListener("click", () => {
      photoPickSeq++;
      setPendingAiPhoto(null);
    });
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

  document.getElementById("home-ai-stat-pill")?.addEventListener("click", openAiDrawer);
  document.getElementById("home-tile-ai")?.addEventListener("click", openAiDrawer);
  document.getElementById("home-tile-pest")?.addEventListener("click", () => {
    switchTab("crop-care", { scrollTop: false });
    requestAnimationFrame(() => document.getElementById("care-photo-btn")?.scrollIntoView({ block: "center", behavior: "smooth" }));
  });
  document.querySelectorAll("[data-care-stage-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const stage = btn.getAttribute("data-care-stage-jump");
      switchTab("crop-care");
      const stageEl = document.getElementById("care-stage-select");
      if (stageEl && stage) {
        stageEl.value = stage;
      }
      if (activeCareCropKey) {
        const prev = cropCarePlans[activeCareCropKey] || {};
        cropCarePlans[activeCareCropKey] = { ...prev, stageKey: stage };
        saveCropCarePlans(cropCarePlans);
        renderCropCareScreen();
      }
    });
  });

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

  // Language toggles (Header, Login Gate, Onboarding Gate)
  const toggleLanguageHandler = () => {
    const nextLang = getLang() === "hi" ? "en" : "hi";
    setLang(nextLang);
    applyUiAssetsToDOM();
  applyTranslations();
    renderPromoPosters();
    updateNotifBellAndInbox();
    syncNativeBackgroundPrefs();
    if (authGateMode === "ready") {
      queueProfileCloudSync({ preferred_lang: nextLang });
      loadWeather(false);
    }
  };
  ["lang-toggle-btn", "auth-lang-toggle-btn", "onb-lang-toggle-btn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", toggleLanguageHandler);
  });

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
      photoPickSeq++;
      aiRequestSeq++;
      aiGenerating = false;
      nativeVoiceActive = false;
      voiceSessionSeq++;
      if (typeof window.KisanAndroid?.stopVoiceInput === "function") {
        try { window.KisanAndroid.stopVoiceInput(); } catch { /* ignore */ }
      }
      if (activeSpeechRecognition) {
        const prevRec = activeSpeechRecognition;
        activeSpeechRecognition = null;
        try { prevRec.abort ? prevRec.abort() : prevRec.stop(); } catch { /* ignore */ }
      }
      setPendingAiPhoto(null);
      const voiceStatus = document.getElementById("ai-voice-status");
      if (voiceStatus) {
        voiceStatus.dataset.listening = "0";
        voiceStatus.classList.add("hidden");
      }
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
      if (key) handleAiQuestionSubmit(t(key, getLang()), false);
    });
  });

  if (aiForm && aiInput) {
    aiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (aiGenerating) return;
      const val = aiInput.value;
      if (!val.trim() && !pendingAiPhoto) return;
      aiInput.value = "";
      handleAiQuestionSubmit(val);
    });
  }

  if (aiMicBtn) aiMicBtn.addEventListener("click", startVoiceInput);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncAiSheetViewport);
    window.visualViewport.addEventListener("scroll", syncAiSheetViewport);
  }
  window.addEventListener("resize", syncAiSheetViewport);
  if (aiInput) {
    aiInput.addEventListener("focus", () => {
      setTimeout(syncAiSheetViewport, 120);
      setTimeout(syncAiSheetViewport, 350);
    });
  }

  // Mandi search, crop filter, unit toggle, sort, mandi filter, refresh & saved toggle
  document.getElementById("mandi-crop-select")?.addEventListener("change", (e) => {
    selectedMandiCropFilter = e.target.value || "";
    renderMandiList();
  });
  document.querySelectorAll("[data-mandi-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextUnit = btn.getAttribute("data-mandi-unit") || "qtl";
      mandiPriceUnit = nextUnit === "kg" ? "kg" : "qtl";
      document.querySelectorAll("[data-mandi-unit]").forEach((b) => {
        const isActive = b.getAttribute("data-mandi-unit") === mandiPriceUnit;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
      renderMandiList();
    });
  });
  document.getElementById("mandi-sort-select")?.addEventListener("change", (e) => {
    mandiSortBy = e.target.value || "nearest";
    renderMandiList();
  });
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
      mandiRefreshBtn.classList.add("is-loading-spin");
      try {
        await loadPublicAppSettings();
        await loadMandiFeed();
      } finally {
        mandiRefreshBtn.disabled = false;
        mandiRefreshBtn.classList.remove("is-loading-spin");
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
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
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
      } else if (document.getElementById("notif-drawer-backdrop")?.classList.contains("is-open")) {
        closeNotifDrawer();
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
      gpsRequestSeq++;
      resetGpsButtonLabels();
      farmerPrefs.state = stateSelect.value;
      farmerPrefs.district = "";
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      if (districtSearchInput) districtSearchInput.value = "";
      populateDistrictDropdown(farmerPrefs.state, "");
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
      if (authGateMode === "ready") {
        queueProfileCloudSync({ state: farmerPrefs.state || null, district: null, lat: null, lng: null });
        loadWeather(true);
        selectedMandiFilter = "";
        loadMandiFeed();
        renderSchemesList();
      }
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
      gpsRequestSeq++;
      resetGpsButtonLabels();
      farmerPrefs.district = districtSelect.value;
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      if (districtSearchInput) districtSearchInput.value = "";
      saveLocalPrefs(farmerPrefs);
      syncProfileFormFromPrefs();
      if (authGateMode === "ready") {
        queueProfileCloudSync({ district: farmerPrefs.district || null, lat: null, lng: null });
        loadWeather(true);
        selectedMandiFilter = "";
        loadMandiFeed();
      }
    });
  }

  const onbStateSelect = document.getElementById("onb-state-select");
  const onbDistrictSelect = document.getElementById("onb-district-select");
  if (onbStateSelect) {
    onbStateSelect.addEventListener("change", () => {
      gpsRequestSeq++;
      resetGpsButtonLabels();
      farmerPrefs.state = onbStateSelect.value;
      farmerPrefs.district = "";
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      populateDistrictDropdownInto("onb-district-select", farmerPrefs.state, "");
      saveLocalPrefs(farmerPrefs);
      const gpsEl = document.getElementById("onb-gps-readout");
      if (gpsEl) { gpsEl.textContent = ""; gpsEl.classList.add("hidden"); }
    });
  }
  if (onbDistrictSelect) {
    onbDistrictSelect.addEventListener("change", () => {
      gpsRequestSeq++;
      resetGpsButtonLabels();
      farmerPrefs.district = onbDistrictSelect.value;
      farmerPrefs.lat = null;
      farmerPrefs.lng = null;
      saveLocalPrefs(farmerPrefs);
      const gpsEl = document.getElementById("onb-gps-readout");
      if (gpsEl) { gpsEl.textContent = ""; gpsEl.classList.add("hidden"); }
    });
  }
  document.getElementById("onb-gps-btn")?.addEventListener("click", () => requestGpsLocation(true));
  document.getElementById("use-gps-btn")?.addEventListener("click", () => requestGpsLocation(false));

  const onbSaveBtn = document.getElementById("onb-save-btn");
  if (onbSaveBtn) {
    onbSaveBtn.addEventListener("click", async () => {
      setBanner("onb-status-banner", "");
      const lang = getLang();
      const nameVal = (document.getElementById("onb-name-input")?.value || "").trim();
      const stateVal = (document.getElementById("onb-state-select")?.value || farmerPrefs.state || "").trim();
      const distVal = (document.getElementById("onb-district-select")?.value || farmerPrefs.district || "").trim();
      const hasCoords = typeof farmerPrefs.lat === "number" && Number.isFinite(farmerPrefs.lat);

      if (!nameVal) {
        setBanner("onb-status-banner", lang === "hi" ? "कृपया अपना नाम लिखें।" : "Please enter your name.", "badge-down");
        document.getElementById("onb-name-input")?.focus();
        return;
      }
      if (!stateVal && !hasCoords) {
        setBanner("onb-status-banner", lang === "hi" ? "कृपया अपना राज्य चुनें या GPS लोकेशन लें।" : "Please select your State or capture GPS location.", "badge-down");
        return;
      }

      onbSaveBtn.disabled = true;
      try {
        const nextPrefs = {
          ...farmerPrefs,
          full_name: nameVal,
          state: stateVal,
          district: distVal
        };

        if (currentSession?.user?.id && hasDb()) {
          const { error } = await saveOwnProfileFieldsSafe(currentSession.user.id, {
            full_name: nextPrefs.full_name,
            primary_crops: nextPrefs.primary_crops || [],
            state: nextPrefs.state || null,
            district: nextPrefs.district || null,
            lat: nextPrefs.lat,
            lng: nextPrefs.lng,
            preferred_lang: lang,
            saved_mandis: savedMandis || [],
            crop_care_plans: cropCarePlans || {}
          });
          if (error) {
            setBanner("onb-status-banner", lang === "hi" ? `सहेजने में त्रुटि: ${error.message}` : `Save error: ${error.message}`, "badge-down");
            return;
          }
        }
        saveLocalPrefs(nextPrefs);
        syncProfileFormFromPrefs();
        startAuthenticatedAppSession();
      } catch (err) {
        setBanner("onb-status-banner", err?.message || "Save failed", "badge-down");
      } finally {
        onbSaveBtn.disabled = false;
      }
    });
  }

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
  const resendOtpBtn = document.getElementById("resend-otp-btn");
  const verifyOtpBtn = document.getElementById("verify-otp-btn");
  const changePhoneBtn = document.getElementById("change-phone-btn");
  const otpBackToPhoneBtn = document.getElementById("otp-back-to-phone-btn");
  const logoutFarmerBtn = document.getElementById("farmer-logout-btn");
  const onbLogoutBtn = document.getElementById("onb-logout-btn");
  const phoneInput = document.getElementById("otp-phone-input");
  const otpInput = document.getElementById("otp-code-input");
  const otpTermsCheckbox = document.getElementById("otp-terms-checkbox");
  const otpBoxes = Array.from(document.querySelectorAll("#otp-boxes-row .otp-digit-box"));

  function syncOtpValueFromBoxes() {
    const combined = otpBoxes.map((b) => (b.value || "").replace(/\D/g, "").slice(0, 1)).join("");
    if (otpInput) otpInput.value = combined;
    otpBoxes.forEach((b) => b.classList.toggle("is-filled", Boolean(b.value)));
  }

  function fillOtpBoxes(rawDigits) {
    const clean = String(rawDigits || "").replace(/\D/g, "").slice(0, 6);
    otpBoxes.forEach((b, idx) => {
      b.value = clean[idx] || "";
    });
    syncOtpValueFromBoxes();
  }

  otpBoxes.forEach((box, idx) => {
    box.addEventListener("input", () => {
      const digits = (box.value || "").replace(/\D/g, "");
      if (digits.length > 1) {
        if (idx === 0 && digits.length === 6) {
          fillOtpBoxes(digits);
          otpBoxes[5]?.focus();
          return;
        }
        let cursor = idx;
        for (const ch of digits) {
          if (cursor >= otpBoxes.length) break;
          otpBoxes[cursor].value = ch;
          cursor += 1;
        }
        syncOtpValueFromBoxes();
        otpBoxes[Math.min(5, cursor)]?.focus();
        return;
      }
      box.value = digits;
      syncOtpValueFromBoxes();
      if (digits && idx < otpBoxes.length - 1) {
        otpBoxes[idx + 1]?.focus();
      }
    });
    box.addEventListener("focus", () => box.select?.());
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && idx > 0) {
        e.preventDefault();
        otpBoxes[idx - 1].value = "";
        syncOtpValueFromBoxes();
        otpBoxes[idx - 1]?.focus();
      } else if (e.key === "ArrowLeft" && idx > 0) {
        e.preventDefault();
        otpBoxes[idx - 1]?.focus();
      } else if (e.key === "ArrowRight" && idx < otpBoxes.length - 1) {
        e.preventDefault();
        otpBoxes[idx + 1]?.focus();
      } else if (e.key === "Enter") {
        e.preventDefault();
        verifyOtpBtn?.click();
      }
    });
    box.addEventListener("paste", (e) => {
      const pasted = (e.clipboardData || window.clipboardData)?.getData("text") || "";
      const clean = pasted.replace(/\D/g, "");
      e.preventDefault();
      if (!clean) return;
      if (clean.length >= 6) {
        fillOtpBoxes(clean.slice(0, 6));
        otpBoxes[5]?.focus();
        return;
      }
      let cursor = idx;
      for (const ch of clean) {
        if (cursor >= otpBoxes.length) break;
        otpBoxes[cursor].value = ch;
        cursor += 1;
      }
      syncOtpValueFromBoxes();
      otpBoxes[Math.min(5, cursor)]?.focus();
    });
  });

  if (phoneInput && sendOtpBtn) {
    phoneInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendOtpBtn.click();
      }
    });
  }

  async function dispatchOtpToPhone(e164, triggerBtn, isRetry = false) {
    if (triggerBtn) triggerBtn.disabled = true;
    try {
      const otpCfg = getActiveOtpConfig();
      if (otpCfg.provider === "msg91_widget" && otpCfg.widgetId && otpCfg.tokenAuth) {
        if (isRetry && pendingE164Phone === e164 && typeof window.retryOtp === "function") {
          await retryMsg91Otp();
        } else {
          await sendOtpViaMsg91(e164, otpCfg);
        }
      } else {
        const { error } = await db.auth.signInWithOtp({ phone: e164 });
        if (error) {
          setBanner("otp-status-banner", friendlyOtpErrorMessage(error), "badge-down");
          return false;
        }
      }
      pendingE164Phone = e164;
      renderOtpAuthState(null);
      setBanner("otp-status-banner", `${t("account.otp_sent")} (${e164})`, "badge-up");
      startOtpResendCooldown(120);
      tryWebOtpAutofill();
      fillOtpBoxes("");
      otpBoxes[0]?.focus();
      return true;
    } catch (err) {
      setBanner("otp-status-banner", friendlyOtpErrorMessage(err), "badge-down");
      return false;
    } finally {
      if (triggerBtn && triggerBtn !== resendOtpBtn) triggerBtn.disabled = false;
      if (triggerBtn === resendOtpBtn && otpResendRemaining <= 0) triggerBtn.disabled = false;
    }
  }

  if (sendOtpBtn) {
    sendOtpBtn.addEventListener("click", async () => {
      setBanner("otp-status-banner", "");
      if (otpTermsCheckbox && !otpTermsCheckbox.checked) {
        setBanner(
          "otp-status-banner",
          getLang() === "hi"
            ? "आगे बढ़ने के लिए कृपया नियम व शर्तें स्वीकार करें।"
            : "Please agree to Terms and Privacy Policy to continue.",
          "badge-down"
        );
        return;
      }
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
      await dispatchOtpToPhone(e164, sendOtpBtn);
    });
  }

  if (resendOtpBtn) {
    resendOtpBtn.addEventListener("click", async () => {
      if (!pendingE164Phone || !hasDb() || otpResendRemaining > 0) return;
      setBanner("otp-status-banner", "");
      await dispatchOtpToPhone(pendingE164Phone, resendOtpBtn, true);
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
        const otpCfg = getActiveOtpConfig();
        let sessionData = null;

        if (otpCfg.provider === "msg91_widget" && otpCfg.widgetId && otpCfg.tokenAuth) {
          sessionData = await verifyOtpViaMsg91(token, pendingE164Phone, otpCfg);
        } else {
          const { data, error } = await db.auth.verifyOtp({
            phone: pendingE164Phone,
            token,
            type: "sms"
          });
          if (error) {
            setBanner("otp-status-banner", friendlyOtpErrorMessage(error), "badge-down");
            return;
          }
          sessionData = data;
        }

        abortWebOtpAutofill();
        stopOtpResendCooldown();
        const verifiedPhone = pendingE164Phone;
        pendingE164Phone = "";
        fillOtpBoxes("");
        setBanner(
          "otp-status-banner",
          getLang() === "hi" ? "सफलतापूर्वक लॉग इन हो गया!" : "Logged in successfully!",
          "badge-up"
        );
        const activeSession = sessionData?.session || (await db.auth.getSession())?.data?.session || null;
        if (activeSession?.user) {
          saveLocalPrefs({ ...farmerPrefs, phone: verifiedPhone || farmerPrefs.phone || "" });
          renderOtpAuthState(activeSession);
          await hydrateProfileFromSupabase(activeSession.user, false);
          enterPostOtpFlow();
        } else {
          renderOtpAuthState(null);
        }
      } catch (err) {
        setBanner("otp-status-banner", friendlyOtpErrorMessage(err), "badge-down");
      } finally {
        verifyOtpBtn.disabled = false;
      }
    });
  }

  const returnToPhoneStep = () => {
    abortWebOtpAutofill();
    stopOtpResendCooldown();
    pendingE164Phone = "";
    fillOtpBoxes("");
    setBanner("otp-status-banner", "");
    renderOtpAuthState(null);
    phoneInput?.focus();
  };
  if (changePhoneBtn) changePhoneBtn.addEventListener("click", returnToPhoneStep);
  if (otpBackToPhoneBtn) otpBackToPhoneBtn.addEventListener("click", returnToPhoneStep);

  async function performFarmerLogout(triggerBtn) {
    if (triggerBtn) triggerBtn.disabled = true;
    const errBannerId = authGateMode === "onboarding"
      ? "onb-status-banner"
      : authGateMode === "ready"
      ? "profile-status-banner"
      : "otp-status-banner";
    try {
      if (hasDb()) {
        const { error } = await db.auth.signOut();
        if (error) {
          setBanner(errBannerId, error.message, "badge-down");
          return;
        }
      }
      resetLocalSessionState(true);
      setBanner("otp-status-banner", "");
      renderOtpAuthState(null);
      setAuthViewMode("login");
    } catch (err) {
      setBanner(errBannerId, err?.message || "Logout failed", "badge-down");
    } finally {
      if (triggerBtn) triggerBtn.disabled = false;
    }
  }

  if (logoutFarmerBtn) logoutFarmerBtn.addEventListener("click", () => performFarmerLogout(logoutFarmerBtn));
  if (onbLogoutBtn) onbLogoutBtn.addEventListener("click", () => performFarmerLogout(onbLogoutBtn));

  // Notifications Bell, Inbox Sheet & Advance App Permissions controls
  document.getElementById("notif-bell-btn")?.addEventListener("click", openNotifDrawer);
  document.getElementById("notif-drawer-close")?.addEventListener("click", closeNotifDrawer);
  const notifBackdrop = document.getElementById("notif-drawer-backdrop");
  if (notifBackdrop) {
    notifBackdrop.addEventListener("click", (e) => {
      if (e.target === notifBackdrop) closeNotifDrawer();
    });
  }
  document.getElementById("notif-enable-push-btn")?.addEventListener("click", requestAllPermissionsFlow);
  document.getElementById("request-all-perms-btn")?.addEventListener("click", requestAllPermissionsFlow);
  document.getElementById("notif-inbox-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-notif-idx]");
    if (!btn) return;
    const list = getActiveMatchingNotifications();
    const item = list[Number(btn.getAttribute("data-notif-idx"))];
    if (!item) return;
    handleNotificationAction(item.action_type, item.action_url, item.id);
  });

  // Enforce mandatory OTP authentication before loading/entering app
  if (!hasDb()) {
    renderOtpAuthState(null);
    setAuthViewMode("login");
    setBanner(
      "otp-status-banner",
      getLang() === "hi"
        ? "डेटाबेस लोड नहीं हो सका। कृपया इंटरनेट जांचकर ऐप दोबारा खोलें।"
        : "Database client unavailable. Please check internet connection and reopen.",
      "badge-down"
    );
  } else {
    db.auth.onAuthStateChange((event, nextSession) => {
      if (event === "INITIAL_SESSION") return;
      if (event === "TOKEN_REFRESHED") {
        currentSession = nextSession || null;
        return;
      }
      if (event === "SIGNED_OUT" || !nextSession?.user) {
        setTimeout(() => {
          resetLocalSessionState(true);
          renderOtpAuthState(null);
          setAuthViewMode("login");
        }, 0);
        return;
      }
      if (event === "SIGNED_IN") {
        currentSession = nextSession;
        const uid = nextSession.user.id;
        setTimeout(async () => {
          renderOtpAuthState(nextSession);
          if (lastHydratedUserId !== uid) {
            await hydrateProfileFromSupabase(nextSession.user, false);
          }
          if (authGateMode === "login" || authGateMode === "checking") {
            enterPostOtpFlow();
          }
        }, 0);
      }
    });

    try {
      const sessionRes = await db.auth.getSession();
      const session = sessionRes?.data?.session || null;
      renderOtpAuthState(session);
      if (session?.user) {
        await hydrateProfileFromSupabase(session.user, false);
        enterPostOtpFlow();
      } else {
        resetLocalSessionState(false);
        setAuthViewMode("login");
      }
    } catch (err) {
      console.warn("Session init warning:", err);
      renderOtpAuthState(null);
      setAuthViewMode("login");
    }
  }

  // Auto-refresh settings & mandi rates when farmer returns to the tab or every 5 minutes
  document.addEventListener("visibilitychange", () => {
    if (authGateMode === "ready" && document.visibilityState === "visible" && navigator.onLine && Date.now() - lastMandiFetchAt > 30 * 1000) {
      loadPublicAppSettings().then(() => loadMandiFeed());
    }
  });
  setInterval(() => {
    if (authGateMode === "ready" && document.visibilityState === "visible" && navigator.onLine) {
      loadPublicAppSettings().then(() => loadMandiFeed());
    }
  }, 5 * 60 * 1000);

  console.log("KisanG Phases 2, 4, 5 & 6 initialized.");
}

// --------------------------------------------------------------------------
// Push Notifications, Background Alert Inbox, Advance Permissions & OTP UX
// --------------------------------------------------------------------------

function loadNotifIdSet(storageKey) {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveNotifIdSet(storageKey, setObj) {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...setObj].slice(-100)));
  } catch {
    // ignore storage quota errors
  }
}

function getActiveMatchingNotifications() {
  const today = formatLocalIsoDate();
  const farmerStateNorm = farmerPrefs.state ? matchStateName(farmerPrefs.state).toLowerCase() : "";
  return (Array.isArray(remoteBroadcastNotifications) ? remoteBroadcastNotifications : [])
    .filter((n) => {
      if (!n || n.is_active === false) return false;
      if (n.expires_at) {
        const expMatch = String(n.expires_at).trim().match(/^(\d{4}-\d{2}-\d{2})/);
        if (expMatch && expMatch[1] < today) return false;
      }
      const targetState = (n.target_state || "").trim();
      if (!targetState) return true;
      if (!farmerStateNorm) return false;
      return matchStateName(targetState).toLowerCase() === farmerStateNorm;
    })
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
}

function updateNotifBellAndInbox() {
  const lang = getLang();
  const isHi = lang === "hi";
  const active = getActiveMatchingNotifications();
  const readSet = loadNotifIdSet(READ_NOTIFS_KEY);
  const unreadCount = active.filter((n) => n.id && !readSet.has(n.id)).length;

  const badgeEl = document.getElementById("notif-bell-badge");
  if (badgeEl) {
    if (unreadCount > 0) {
      badgeEl.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
      badgeEl.classList.remove("hidden");
    } else {
      badgeEl.classList.add("hidden");
    }
  }

  const listEl = document.getElementById("notif-inbox-list");
  if (!listEl) return;

  if (active.length === 0) {
    listEl.innerHTML = `<p class="muted" style="text-align:center; padding:18px 8px;">${escapeHtml(t("notif.empty", lang))}</p>`;
    return;
  }

  listEl.innerHTML = active
    .map((n, idx) => {
      const title = isHi ? (n.title_hi || n.title_en) : (n.title_en || n.title_hi);
      const body = isHi ? (n.body_hi || n.body_en || "") : (n.body_en || n.body_hi || "");
      const isUnread = n.id && !readSet.has(n.id);
      const timeLabel = n.created_at ? String(n.created_at).slice(0, 10) : "";
      const hasAction =
        (n.action_type === "internal_tab" && VALID_TABS.includes((n.action_url || "").trim())) ||
        (n.action_type === "external_url" && isSafeHttpUrl(n.action_url));
      return `
        <button type="button" class="notif-item-card ${isUnread ? "is-unread" : ""}" data-notif-idx="${idx}">
          <div class="row-between" style="gap:6px;">
            <strong style="font-size:0.95rem; color:var(--text);">${escapeHtml(title)}</strong>
            <span class="muted" style="font-size:0.76rem; flex-shrink:0;">${escapeHtml(timeLabel)}</span>
          </div>
          ${body ? `<p class="muted" style="font-size:0.86rem; line-height:1.42;">${escapeHtml(body)}</p>` : ""}
          ${hasAction ? `<span style="font-size:0.82rem; font-weight:700; color:var(--primary); margin-top:2px;">${escapeHtml(t("notif.tap_open", lang))}</span>` : ""}
        </button>
      `;
    })
    .join("");
}

function dispatchNewNotificationsToSystem() {
  const active = getActiveMatchingNotifications();
  if (active.length === 0) return;

  const isHi = getLang() === "hi";
  const seenSet = loadNotifIdSet(SEEN_NOTIFS_KEY);
  let changed = false;

  // Dispatch up to 2 most recent unseen notifications so farmers aren't flooded
  const unseen = active.filter((n) => n.id && !seenSet.has(n.id));
  unseen.slice(0, 2).forEach((n) => {
    const title = isHi ? (n.title_hi || n.title_en) : (n.title_en || n.title_hi);
    const body = isHi ? (n.body_hi || n.body_en || "") : (n.body_en || n.body_hi || "");
    if (window.KisanAndroid && typeof window.KisanAndroid.showLocalNotification === "function") {
      try {
        window.KisanAndroid.showLocalNotification(
          String(n.id),
          String(title || "KisanG"),
          String(body || ""),
          String(n.action_type || "none"),
          String(n.action_url || "")
        );
      } catch { /* ignore */ }
    } else if ("Notification" in window && Notification.permission === "granted") {
      try {
        const webNotif = new Notification(title || "KisanG", { body, icon: "icon-192.png", tag: n.id });
        webNotif.onclick = () => {
          window.focus();
          handleNotificationAction(n.action_type, n.action_url, n.id);
        };
      } catch { /* ignore */ }
    }
  });

  unseen.forEach((n) => {
    seenSet.add(n.id);
    changed = true;
    if (window.KisanAndroid && typeof window.KisanAndroid.markNotificationSeen === "function") {
      try { window.KisanAndroid.markNotificationSeen(String(n.id)); } catch { /* ignore */ }
    }
  });

  if (changed) saveNotifIdSet(SEEN_NOTIFS_KEY, seenSet);
}

function openNotifDrawer() {
  const backdrop = document.getElementById("notif-drawer-backdrop");
  if (!backdrop) return;
  updateNotifBellAndInbox();
  refreshPermissionsStatusUI();

  // Mark all active visible notifications as read once farmer opens inbox
  const readSet = loadNotifIdSet(READ_NOTIFS_KEY);
  getActiveMatchingNotifications().forEach((n) => {
    if (n.id) readSet.add(n.id);
  });
  saveNotifIdSet(READ_NOTIFS_KEY, readSet);
  const badgeEl = document.getElementById("notif-bell-badge");
  if (badgeEl) badgeEl.classList.add("hidden");

  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  syncBodyScrollLock();
}

function closeNotifDrawer() {
  const backdrop = document.getElementById("notif-drawer-backdrop");
  if (!backdrop) return;
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  syncBodyScrollLock();
}

function handleNotificationAction(actionType, actionUrl, notifId) {
  if (notifId) {
    const readSet = loadNotifIdSet(READ_NOTIFS_KEY);
    readSet.add(notifId);
    saveNotifIdSet(READ_NOTIFS_KEY, readSet);
    const seenSet = loadNotifIdSet(SEEN_NOTIFS_KEY);
    seenSet.add(notifId);
    saveNotifIdSet(SEEN_NOTIFS_KEY, seenSet);
  }
  closeNotifDrawer();
  updateNotifBellAndInbox();

  const target = (actionUrl || "").trim();
  if (actionType === "internal_tab" && VALID_TABS.includes(target)) {
    switchTab(target);
  } else if (actionType === "external_url" && isSafeHttpUrl(target)) {
    openExternalUrlSafe(target);
  }
}

window.onNotificationOpened = function (actionType, actionUrl, notifId) {
  if (authGateMode !== "ready") {
    pendingNotifOpen = { actionType, actionUrl, notifId };
    return;
  }
  handleNotificationAction(actionType, actionUrl, notifId);
};

async function getEffectivePermissionsStatus() {
  if (window.KisanAndroid && typeof window.KisanAndroid.getPermissionsStatusJson === "function") {
    try {
      const parsed = JSON.parse(window.KisanAndroid.getPermissionsStatusJson() || "{}");
      latestNativePermStatus = parsed;
      return parsed;
    } catch { /* fallback below */ }
  }
  if (latestNativePermStatus) return latestNativePermStatus;

  const status = {
    location: false,
    notifications: "Notification" in window ? Notification.permission === "granted" : false,
    microphone: false,
    camera: false
  };
  if (navigator.permissions && typeof navigator.permissions.query === "function") {
    const checks = [
      ["geolocation", "location"],
      ["microphone", "microphone"],
      ["camera", "camera"],
      ["notifications", "notifications"]
    ];
    await Promise.all(
      checks.map(async ([webName, key]) => {
        try {
          const res = await navigator.permissions.query({ name: webName });
          status[key] = res.state === "granted";
        } catch { /* unsupported descriptor */ }
      })
    );
  }
  return status;
}

async function refreshPermissionsStatusUI(overrideStatus = null) {
  const status = overrideStatus || (await getEffectivePermissionsStatus());
  const lang = getLang();
  const isHi = lang === "hi";
  const applyBadge = (id, granted) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = granted ? t("perms.granted", lang) : t("perms.missing", lang);
    el.className = `badge ${granted ? "badge-up" : "badge-accent"}`;
  };

  applyBadge("perm-status-location", Boolean(status.location));
  applyBadge("perm-status-notifications", Boolean(status.notifications));
  applyBadge("perm-status-microphone", Boolean(status.microphone));
  applyBadge("perm-status-camera", Boolean(status.camera));

  const grantedCount = ["location", "notifications", "microphone", "camera"].filter((k) => Boolean(status[k])).length;
  const summaryEl = document.getElementById("perms-summary-badge");
  if (summaryEl) {
    summaryEl.textContent = isHi ? `${grantedCount}/4 चालू` : `${grantedCount}/4 Allowed`;
    summaryEl.className = `badge ${grantedCount === 4 ? "badge-up" : "badge-info"}`;
  }

  const reqBtn = document.getElementById("request-all-perms-btn");
  if (reqBtn) {
    if (grantedCount === 4) {
      reqBtn.textContent = isHi ? "✓ सभी अनुमतियाँ चालू हैं" : "✓ All Permissions Allowed";
      reqBtn.className = "btn-outline";
    } else {
      reqBtn.textContent = t("perms.grant_all", lang);
      reqBtn.className = "";
    }
  }

  const notifCallout = document.getElementById("notif-permission-callout");
  if (notifCallout) {
    notifCallout.classList.toggle("hidden", Boolean(status.notifications));
  }
}

window.onNativePermissionsStatus = function (payload) {
  try {
    const obj = typeof payload === "string" ? JSON.parse(payload) : payload;
    if (obj && typeof obj === "object") {
      latestNativePermStatus = obj;
      refreshPermissionsStatusUI(obj);
    }
  } catch { /* ignore */ }
};

async function requestAllPermissionsFlow() {
  const noteEl = document.getElementById("perms-native-note");
  const isHi = getLang() === "hi";
  if (window.KisanAndroid && typeof window.KisanAndroid.requestAllPermissions === "function") {
    try {
      window.KisanAndroid.requestAllPermissions();
      setTimeout(() => refreshPermissionsStatusUI(), 800);
      return;
    } catch { /* fallback to web */ }
  }

  try {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  } catch { /* ignore */ }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      () => refreshPermissionsStatusUI(),
      () => refreshPermissionsStatusUI(),
      { enableHighAccuracy: false, timeout: 6000 }
    );
  }
  await refreshPermissionsStatusUI();
  if (noteEl) {
    noteEl.textContent = isHi
      ? "माइक्रोफ़ोन व कैमरा अनुमति वॉइस AI या पत्ती फोटो दबाने पर अपने आप पूछी जाएगी (या ऊपर ब्राउज़र आइकन से दें)।"
      : "Mic & Camera permissions prompt automatically when you tap Voice AI or Crop Photo (or allow from browser site settings).";
    noteEl.classList.remove("hidden");
  }
}

let msg91ScriptPromise = null;
let msg91InitializedKey = "";
let msg91GlobalSuccessHandler = null;
let msg91GlobalFailureHandler = null;

function getActiveOtpConfig() {
  const base = typeof MSG91_OTP_CONFIG !== "undefined" ? MSG91_OTP_CONFIG : {};
  return {
    provider: (remoteAppControls.otp_provider || base.provider || "msg91_widget").trim(),
    widgetId: (remoteAppControls.msg91_widget_id || base.widgetId || "").trim(),
    tokenAuth: (remoteAppControls.msg91_token_auth || base.tokenAuth || "").trim()
  };
}

function isJwtLike(str) {
  return typeof str === "string" && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(str.trim());
}

function extractMsg91Token(data) {
  if (!data) return "";
  if (typeof data === "string") return isJwtLike(data) ? data.trim() : "";
  const rawCands = [
    data["access-token"],
    data.access_token,
    data.accessToken,
    data.token,
    data?.data?.["access-token"],
    data?.data?.access_token,
    data?.data?.token
  ];
  for (const c of rawCands) {
    if (typeof c === "string" && c.trim().length > 16) return c.trim();
  }
  if (typeof data?.message === "string" && isJwtLike(data.message)) {
    return data.message.trim();
  }
  return "";
}

function extractMsg91Err(err) {
  if (!err) return "MSG91 OTP error";
  if (typeof err === "string") return err;
  return String(err.message || err.reason || err.error || JSON.stringify(err));
}

function loadMsg91ProviderScript() {
  if (typeof window.initSendOTP === "function") return Promise.resolve();
  if (msg91ScriptPromise) return msg91ScriptPromise;

  const urls = [
    "https://verify.msg91.com/otp-provider.js",
    "https://verify.phone91.com/otp-provider.js"
  ];
  msg91ScriptPromise = new Promise((resolve, reject) => {
    let i = 0;
    function attempt() {
      const s = document.createElement("script");
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        s.remove();
        i += 1;
        if (i < urls.length) {
          attempt();
        } else {
          msg91ScriptPromise = null;
          reject(new Error("Could not load MSG91 OTP script (timeout)."));
        }
      }, 12000);
      s.src = urls[i];
      s.async = true;
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        s.remove();
        i += 1;
        if (i < urls.length) {
          attempt();
        } else {
          msg91ScriptPromise = null;
          reject(new Error("Could not load MSG91 OTP script. Check internet connection."));
        }
      };
      document.head.appendChild(s);
    }
    attempt();
  });
  return msg91ScriptPromise;
}

async function ensureMsg91WidgetReady(otpCfg) {
  await loadMsg91ProviderScript();
  const key = `${otpCfg.widgetId}|${otpCfg.tokenAuth}`;
  if (msg91InitializedKey !== key || typeof window.sendOtp !== "function" || typeof window.verifyOtp !== "function") {
    if (typeof window.initSendOTP !== "function") {
      throw new Error("MSG91 OTP script did not expose initSendOTP.");
    }
    window.initSendOTP({
      widgetId: otpCfg.widgetId,
      tokenAuth: otpCfg.tokenAuth,
      captchaRenderId: "msg91-captcha-container",
      exposeMethods: true,
      success: (data) => {
        if (typeof msg91GlobalSuccessHandler === "function") msg91GlobalSuccessHandler(data);
      },
      failure: (error) => {
        if (typeof msg91GlobalFailureHandler === "function") msg91GlobalFailureHandler(error);
      }
    });
    const deadline = Date.now() + 4000;
    while ((typeof window.sendOtp !== "function" || typeof window.verifyOtp !== "function") && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 80));
    }
    if (typeof window.sendOtp !== "function" || typeof window.verifyOtp !== "function") {
      throw new Error("MSG91 OTP methods failed to initialize. Check Widget ID / Token Auth.");
    }
    msg91InitializedKey = key;
  }
}

async function sendOtpViaMsg91(e164, otpCfg) {
  await ensureMsg91WidgetReady(otpCfg);
  msg91GlobalSuccessHandler = null;
  msg91GlobalFailureHandler = null;
  const identifier = e164.replace(/^\+/, "");
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("MSG91 OTP request timed out. Please try again."));
      }
    }, 15000);
    window.sendOtp(
      identifier,
      (data) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(data);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error(extractMsg91Err(err)));
      }
    );
  });
}

async function retryMsg91Otp() {
  msg91GlobalSuccessHandler = null;
  msg91GlobalFailureHandler = null;
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("MSG91 resend OTP timed out."));
      }
    }, 15000);
    window.retryOtp(
      null,
      (data) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(data);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error(extractMsg91Err(err)));
      }
    );
  });
}

async function verifyOtpViaMsg91(otpCode, e164, otpCfg) {
  await ensureMsg91WidgetReady(otpCfg);
  const rawVerifyData = await new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        msg91GlobalSuccessHandler = null;
        msg91GlobalFailureHandler = null;
        reject(new Error("MSG91 OTP verification timed out."));
      }
    }, 15000);
    msg91GlobalSuccessHandler = (data) => {
      const tok = extractMsg91Token(data);
      if (tok && !settled) {
        settled = true;
        clearTimeout(timer);
        msg91GlobalSuccessHandler = null;
        msg91GlobalFailureHandler = null;
        resolve(data);
      }
    };
    msg91GlobalFailureHandler = (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        msg91GlobalSuccessHandler = null;
        msg91GlobalFailureHandler = null;
        reject(new Error(extractMsg91Err(err)));
      }
    };
    window.verifyOtp(
      otpCode,
      (data) => {
        const tok = extractMsg91Token(data);
        if (!tok || settled) return;
        settled = true;
        clearTimeout(timer);
        msg91GlobalSuccessHandler = null;
        msg91GlobalFailureHandler = null;
        resolve(data);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        msg91GlobalSuccessHandler = null;
        msg91GlobalFailureHandler = null;
        reject(new Error(extractMsg91Err(err)));
      }
    );
  });

  const accessToken = extractMsg91Token(rawVerifyData);
  if (!accessToken) {
    throw new Error("MSG91 verified OTP but did not return an access token.");
  }

  const fnRes = await db.functions.invoke("msg91-auth", {
    body: { accessToken }
  });

  if (fnRes.error) {
    let detail = fnRes.error.message || "msg91-auth Edge Function failed";
    try {
      const errCtx = fnRes.error.context;
      if (errCtx && typeof errCtx.json === "function") {
        const j = await errCtx.json();
        if (j?.error) detail = j.error;
      }
    } catch { /* ignore */ }
    throw new Error(detail);
  }

  const hashedToken = fnRes.data?.hashed_token;
  if (!hashedToken) {
    throw new Error(fnRes.data?.error || "Supabase session token not returned by msg91-auth.");
  }

  const { data: authData, error: authErr } = await db.auth.verifyOtp({
    token_hash: hashedToken,
    type: "magiclink"
  });
  if (authErr) throw authErr;
  return authData;
}

function friendlyOtpErrorMessage(err) {
  const raw = String(err?.message || err || "").trim();
  const low = raw.toLowerCase();
  const isHi = getLang() === "hi";
  if (low.includes("msg91_auth_key")) {
    return isHi
      ? "Supabase Edge Function में MSG91_AUTH_KEY secret अभी सेट नहीं है। कृपया Supabase Secrets में जोड़ें।"
      : "MSG91_AUTH_KEY secret isn't set in Supabase Edge Functions yet. Add it in Supabase Dashboard → Edge Functions → Secrets.";
  }
  if (low.includes("timed out") || low.includes("timeout")) {
    return isHi
      ? "OTP सर्वर से जवाब आने में समय लग रहा है। इंटरनेट जांचें और फिर से कोशिश करें।"
      : "OTP request timed out. Check your connection and try again.";
  }
  if (low.includes("could not load msg91") || low.includes("did not expose initsendotp")) {
    return isHi
      ? "OTP सेवा लोड नहीं हो सकी। कृपया अपना इंटरनेट कनेक्शन जांचें।"
      : "Could not load OTP service. Please check your internet connection.";
  }
  if (low.includes("failed to initialize") || low.includes("did not return an access token")) {
    return raw;
  }
  if (low.includes("failed to send a request to the edge function") || low.includes("404") || low.includes("not found")) {
    return isHi
      ? "Supabase में msg91-auth Edge Function अभी डिप्लॉय नहीं है।"
      : "The msg91-auth Edge Function isn't deployed in Supabase yet.";
  }
  if (low.includes("unsupported phone provider") || low.includes("phone provider")) {
    return isHi
      ? "Supabase में SMS OTP प्रदाता (Twilio/MSG91) अभी चालू नहीं है।"
      : "Phone SMS provider isn't enabled in Supabase Auth yet.";
  }
  if (low.includes("rate limit") || low.includes("too many")) {
    return isHi
      ? "बहुत अधिक प्रयास किए गए। कृपया कुछ देर बाद दोबारा कोशिश करें।"
      : "Too many OTP attempts. Please wait a minute and try again.";
  }
  if (low.includes("expired") || low.includes("token has expired")) {
    return isHi
      ? "OTP की समय-सीमा समाप्त हो गई है। कृपया OTP दोबारा भेजें।"
      : "OTP code expired. Please tap Resend OTP.";
  }
  if (/invalid\s*otp|incorrect\s*otp|wrong\s*otp|otp\s*(?:does\s*)?not\s*match|invalid_otp/i.test(raw)) {
    return isHi
      ? "गलत OTP दर्ज किया गया। कृपया सही OTP डालें।"
      : "Invalid OTP code. Please check the SMS code and try again.";
  }
  if (/captcha/i.test(raw)) {
    return isHi
      ? "कैप्चा सत्यापन असफल रहा। कृपया पेज रीफ़्रेश करें या MSG91 Widget सेटिंग्स में Captcha बंद/डोमेन अनुमति जांचें।"
      : "Captcha verification failed. Please solve the captcha if shown, or disable Captcha / whitelist your domain in MSG91 OTP Widget settings.";
  }
  return raw || (isHi ? "OTP भेजने में समस्या आई।" : "Failed to process OTP.");
}

function formatOtpCountdown(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function stopOtpResendCooldown() {
  if (otpResendTimerId) {
    clearInterval(otpResendTimerId);
    otpResendTimerId = null;
  }
  otpResendRemaining = 0;
  const btn = document.getElementById("resend-otp-btn");
  const timerEl = document.getElementById("otp-resend-timer");
  if (btn) {
    btn.disabled = false;
    btn.classList.remove("hidden");
  }
  if (timerEl) timerEl.textContent = "";
}

function startOtpResendCooldown(seconds = 120) {
  stopOtpResendCooldown();
  otpResendRemaining = seconds;
  const btn = document.getElementById("resend-otp-btn");
  const timerEl = document.getElementById("otp-resend-timer");
  const tick = () => {
    const isHi = getLang() === "hi";
    if (otpResendRemaining <= 0) {
      stopOtpResendCooldown();
      return;
    }
    if (btn) {
      btn.disabled = true;
      btn.classList.add("hidden");
    }
    if (timerEl) {
      const clockStr = formatOtpCountdown(otpResendRemaining);
      timerEl.textContent = isHi
        ? `${clockStr} बाद OTP दोबारा भेजने का विकल्प मिलेगा`
        : `Resend OTP available in ${clockStr}`;
    }
    otpResendRemaining -= 1;
  };
  tick();
  otpResendTimerId = setInterval(tick, 1000);
}

function abortWebOtpAutofill() {
  if (webOtpAbortController) {
    try { webOtpAbortController.abort(); } catch { /* ignore */ }
    webOtpAbortController = null;
  }
}

async function tryWebOtpAutofill() {
  abortWebOtpAutofill();
  const hintEl = document.getElementById("otp-autofill-hint");
  if (!("OTPCredential" in window) || !navigator.credentials || typeof AbortController === "undefined") {
    hintEl?.classList.add("hidden");
    return;
  }
  const myCtrl = new AbortController();
  webOtpAbortController = myCtrl;
  let timeoutId = null;
  try {
    hintEl?.classList.remove("hidden");
    timeoutId = setTimeout(() => {
      if (webOtpAbortController === myCtrl) abortWebOtpAutofill();
    }, 120000);
    const cred = await navigator.credentials.get({
      otp: { transport: ["sms"] },
      signal: myCtrl.signal
    });
    if (cred && cred.code && webOtpAbortController === myCtrl) {
      const clean = String(cred.code).replace(/\D/g, "").slice(0, 6);
      const otpEl = document.getElementById("otp-code-input");
      if (otpEl) otpEl.value = clean;
      document.querySelectorAll("#otp-boxes-row .otp-digit-box").forEach((b, idx) => {
        b.value = clean[idx] || "";
        b.classList.toggle("is-filled", Boolean(b.value));
      });
      document.getElementById("verify-otp-btn")?.click();
    }
  } catch {
    // WebOTP unsupported or aborted by navigation — fail silently
  } finally {
    if (webOtpAbortController === myCtrl) {
      hintEl?.classList.add("hidden");
      webOtpAbortController = null;
    }
    if (timeoutId) clearTimeout(timeoutId);
  }
}

document.addEventListener("DOMContentLoaded", initKisanGApp);
