// ==========================================================================
// KisanG Admin Portal — Complete Logic for Steps 3.1 – 3.7
// Matches every ID, form, and tab panel in admin.html.
// ==========================================================================

let cropsCache = [];
let mandiCache = [];
let schemesCache = [];
let schemeLinksCache = [];
let videosCache = [];
let newsCache = [];
let productsCache = [];
let productInterestCounts = {};
let profilesCache = [];
let promoPostersCache = [];
let notificationsCache = [];
let mandiPreviewRecords = [];
let currentAdminUser = null;
let appSettingsAvailable = true;
let appSettingsLoaded = false;

const FALLBACK_INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const ADMIN_STATE_ALIASES = {
  "mp": "Madhya Pradesh", "m.p.": "Madhya Pradesh", "madhya pradesh": "Madhya Pradesh",
  "up": "Uttar Pradesh", "u.p.": "Uttar Pradesh", "uttar pradesh": "Uttar Pradesh",
  "uk": "Uttarakhand", "ua": "Uttarakhand", "uttaranchal": "Uttarakhand", "uttarakhand": "Uttarakhand",
  "hp": "Himachal Pradesh", "ap": "Andhra Pradesh", "cg": "Chhattisgarh", "chattisgarh": "Chhattisgarh",
  "mh": "Maharashtra", "rj": "Rajasthan", "pb": "Punjab", "hr": "Haryana", "br": "Bihar",
  "jh": "Jharkhand", "gj": "Gujarat", "tn": "Tamil Nadu", "ka": "Karnataka", "kl": "Kerala",
  "wb": "West Bengal", "orissa": "Odisha", "odisha": "Odisha", "od": "Odisha",
  "ts": "Telangana", "tg": "Telangana", "as": "Assam", "ga": "Goa", "dl": "Delhi",
  "nct of delhi": "Delhi", "jk": "Jammu and Kashmir", "j&k": "Jammu and Kashmir",
  "j and k": "Jammu and Kashmir", "jammu & kashmir": "Jammu and Kashmir"
};

const DEFAULT_CHATBOT_CFG = {
  enabled: true,
  voice_enabled: true,
  provider: "built_in",
  model: "gemini-2.5-flash-lite",
  endpoint: "",
  api_key: "",
  client_direct: false,
  bot_name_hi: "KisanG AI Mitra",
  bot_name_en: "KisanG AI Mitra",
  welcome_hi: "नमस्ते! मैं KisanG AI Mitra हूँ। अपनी फसल, सिंचाई, खाद, मंडी भाव या सरकारी योजनाओं के बारे में पूछें।",
  welcome_en: "Namaste! I'm KisanG AI Mitra. Ask about crop care, irrigation, spraying, mandi rates, or government schemes.",
  system_prompt:
    "You are KisanG AI Mitra inside the KisanG app (never mention Gemini). Write clean text without asterisks (* or **). Personalize by farmer name, location, crops, stage, and live data. Direct users ONLY to KisanG tabs (Weather, Smart Crop Care, Mandi Bhav, Schemes, Videos/Products, Leaf Scan). Confirm chemical doses with KVK.",
  temperature: 0.3,
  history_turns: 2
};

const DEFAULT_WEATHER_CFG = {
  provider: "open_meteo",
  api_key: "",
  default_label: "Indore, MP",
  default_lat: 22.7196,
  default_lng: 75.8577,
  spray_wind_kmh: 18
};

const DEFAULT_MANDI_API_CFG = {
  provider: "datagovin",
  resource: "9ef84268-d588-465a-a308-a864a43d0070",
  api_key: "",
  limit: 20,
  state: "",
  commodity: "",
  live_in_app: true
};

const DEFAULT_NEWS_API_CFG = {
  url: "",
  default_state: ""
};

const DEFAULT_APP_CONTROLS = {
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
  msg91_widget_id: "366c746e4376343535323834",
  msg91_token_auth: "601916TStVfzC56b27e6ffP1"
};

// --------------------------------------------------------------------------
// Shared UI Helpers
// --------------------------------------------------------------------------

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

function isSafeHttpUrl(raw) {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function parseCommaList(raw) {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function setBannerMsg(el, text, isError = false) {
  if (!el) return;
  el.textContent = text;
  el.className = `badge ${isError ? "badge-down" : "badge-up"}`;
  el.style.width = "100%";
  el.style.justifyContent = "flex-start";
  el.style.borderRadius = "8px";
  el.style.padding = "8px 12px";
}

function clearBannerMsg(el) {
  if (!el) return;
  el.textContent = "";
  el.classList.add("hidden");
}

function todayIsoDate() {
  const now = new Date();
  const tzOffsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tzOffsetMs).toISOString().slice(0, 10);
}

function parseNumericPrice(raw, fallback = 0) {
  if (raw === undefined || raw === null || raw === "") return fallback;
  const cleaned = String(raw).replace(/,/g, "").trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

function decodeHtmlEntities(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = String(str ?? "");
  return txt.value;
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

async function safeReadJson(res) {
  const text = await res.text();
  try {
    return { json: JSON.parse(text), text };
  } catch {
    return { json: null, text };
  }
}

function normalizeAdminState(raw) {
  const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  const andNorm = lower.replace(/\s*&\s*/g, " and ");
  if (ADMIN_STATE_ALIASES[lower]) return ADMIN_STATE_ALIASES[lower];
  if (ADMIN_STATE_ALIASES[andNorm]) return ADMIN_STATE_ALIASES[andNorm];
  const baseStates = (typeof INDIA_STATE_DISTRICTS !== "undefined" && INDIA_STATE_DISTRICTS)
    ? Object.keys(INDIA_STATE_DISTRICTS)
    : FALLBACK_INDIAN_STATES;
  const hit = baseStates.find((s) => s.toLowerCase() === lower || s.toLowerCase().replace(/\s*&\s*/g, " and ") === andNorm);
  return hit || cleaned;
}

function getAllAdminStatesList() {
  const set = new Set();
  if (typeof INDIA_STATE_DISTRICTS !== "undefined" && INDIA_STATE_DISTRICTS) {
    Object.keys(INDIA_STATE_DISTRICTS).forEach((s) => { if (s) set.add(s.trim()); });
  } else {
    FALLBACK_INDIAN_STATES.forEach((s) => set.add(s));
  }
  const addNorm = (st) => {
    const n = normalizeAdminState(st);
    if (n) set.add(n);
  };
  mandiCache.forEach((m) => addNorm(m?.state));
  schemesCache.forEach((s) => {
    if (Array.isArray(s?.states)) s.states.forEach((st) => addNorm(st));
  });
  newsCache.forEach((n) => addNorm(n?.state));
  profilesCache.forEach((p) => addNorm(p?.state));
  promoPostersCache.forEach((p) => addNorm(p?.target_state));
  return Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b));
}

function populateAdminStateFiltersAndDatalist() {
  const states = getAllAdminStatesList();
  const datalist = document.getElementById("admin-states-datalist");
  if (datalist) {
    datalist.innerHTML = states.map((s) => `<option value="${escapeAttr(s)}"></option>`).join("");
  }

  [
    { id: "mandi-filter-state", allLabel: "All States" },
    { id: "schemes-filter-state", allLabel: "All States" },
    { id: "posters-filter-state", allLabel: "All States" },
    { id: "news-filter-state", allLabel: "All States" },
    { id: "profiles-filter-state", allLabel: "All States" }
  ].forEach(({ id, allLabel }) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = `<option value="">${escapeHtml(allLabel)}</option>` +
      states.map((s) => `<option value="${escapeAttr(s)}">${escapeHtml(s)}</option>`).join("");
    if (prev && states.includes(prev)) sel.value = prev;
  });
}

function updateSimpleImagePreview(url, imgId) {
  const img = document.getElementById(imgId);
  if (!img) return;
  const trimmed = (url || "").trim();
  if (!trimmed || !isSafeHttpUrl(trimmed)) {
    img.classList.add("hidden");
    img.removeAttribute("src");
    return;
  }
  img.src = trimmed;
  img.classList.remove("hidden");
  img.onerror = () => img.classList.add("hidden");
}

function parseCsvRows(text) {
  const cleaned = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.trim() === "") {
      field = "";
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && cleaned[i + 1] === "\n") i += 1;
      row.push(field.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

function csvToObjects(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, ""));
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (cols[idx] ?? "").trim();
    });
    return obj;
  });
}

function parseCsvBool(raw, fallback = true) {
  if (raw === undefined || raw === null || raw === "") return fallback;
  const s = String(raw).trim().toLowerCase();
  if (["false", "0", "no", "n", "draft", "hidden"].includes(s)) return false;
  if (["true", "1", "yes", "y", "active", "published"].includes(s)) return true;
  return fallback;
}

function downloadCsvTemplate(filename, content) {
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function getCsvTextInput(fileInputId, textAreaId) {
  const ta = document.getElementById(textAreaId);
  const pasted = ta?.value.trim() || "";
  if (pasted) return pasted;
  const fileEl = document.getElementById(fileInputId);
  const file = fileEl?.files?.[0];
  if (!file) return "";
  const txt = await file.text();
  if (ta) ta.value = txt;
  return txt.trim();
}

function bindCsvFileToTextarea(fileInputId, textAreaId) {
  const fileEl = document.getElementById(fileInputId);
  if (!fileEl) return;
  fileEl.addEventListener("change", async () => {
    const file = fileEl.files?.[0];
    const ta = document.getElementById(textAreaId);
    if (file && ta) ta.value = await file.text();
  });
}

function extractYouTubeId(input) {
  let raw = (input || "").trim();
  if (!raw) return "";

  // Direct 11-character YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
    return raw;
  }

  if (!/^https?:\/\//i.test(raw) && /(?:youtube\.com|youtu\.be)/i.test(raw)) {
    raw = `https://${raw}`;
  }

  try {
    const url = new URL(raw);
    const parts = url.pathname.split("/").filter(Boolean);
    if (url.hostname.includes("youtu.be")) {
      const idx = parts[0] === "shorts" ? 1 : 0;
      const id = (parts[idx] || "").trim();
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
    }
    if (url.searchParams.get("v")) {
      const v = url.searchParams.get("v").trim();
      return /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : "";
    }
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
    if (embedIdx !== -1 && parts[embedIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
      return parts[embedIdx + 1];
    }
  } catch {
    return "";
  }
  return "";
}

async function refreshAdminSummaryBadge() {
  const badge = document.getElementById("admin-stats-badge");
  if (!badge || !db) return;

  const [cropsRes, mandiRes, schemesRes, productsRes] = await Promise.all([
    db.from("crops").select("id", { count: "exact", head: true }),
    db.from("mandi_prices").select("id", { count: "exact", head: true }),
    db.from("schemes").select("id", { count: "exact", head: true }),
    db.from("products").select("id", { count: "exact", head: true })
  ]);

  const cCount = cropsRes.count ?? cropsCache.length;
  const mCount = mandiRes.count ?? mandiCache.length;
  const sCount = schemesRes.count ?? schemesCache.length;
  const pCount = productsRes.count ?? productsCache.length;

  badge.textContent = `${cCount} Crops · ${mCount} Mandi · ${sCount} Schemes · ${pCount} Products`;
  badge.classList.remove("hidden");
}

// --------------------------------------------------------------------------
// Step 3.1: Admin Login Guard & Tab Switching
// --------------------------------------------------------------------------

const loginView = document.getElementById("admin-login-view");
const dashboardView = document.getElementById("admin-dashboard-view");
const loginForm = document.getElementById("admin-login-form");
const loginError = document.getElementById("admin-login-error");
const loginSubmit = document.getElementById("admin-login-submit");
const emailBadge = document.getElementById("admin-email-badge");
const statsBadge = document.getElementById("admin-stats-badge");
const logoutBtn = document.getElementById("admin-logout-btn");

function setAuthenticatedUI(user) {
  currentAdminUser = user || null;
  if (user) {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    emailBadge.textContent = user.email || "Admin";
    emailBadge.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    loadAllAdminData();
  } else {
    appSettingsLoaded = false;
    notificationsCache = [];
    uiAssetsDraft = {};
    dashboardView.classList.add("hidden");
    loginView.classList.remove("hidden");
    emailBadge.classList.add("hidden");
    statsBadge.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    cropsCache = [];
    mandiCache = [];
    schemesCache = [];
    schemeLinksCache = [];
    videosCache = [];
    newsCache = [];
    productsCache = [];
    productInterestCounts = {};
    profilesCache = [];
    promoPostersCache = [];
    mandiPreviewRecords = [];
    ["ai-api-key", "weather-api-key", "mandi-api-key"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const profList = document.getElementById("admin-profiles-list");
    if (profList) profList.innerHTML = "";
  }
}

async function verifyAdminAccess(user) {
  if (!user || !db) return false;
  try {
    const { data, error } = await db
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle();

    if (error) return "error";
    return Boolean(data && data.is_admin === true);
  } catch {
    return "error";
  }
}

function switchAdminTab(tabName) {
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-admin-tab") === tabName);
  });

  document.querySelectorAll("[data-admin-panel]").forEach((panel) => {
    panel.classList.toggle("hidden", panel.getAttribute("data-admin-panel") !== tabName);
  });

  if (tabName === "links") {
    populateLinksSchemeSelect();
    const selectedId = document.getElementById("links-scheme-select")?.value;
    if (selectedId) loadSchemeLinks(selectedId);
  }
}

async function checkExistingSession() {
  if (!db) {
    setAuthenticatedUI(null);
    setBannerMsg(
      loginError,
      "Supabase SDK failed to load. Check internet connectivity and refresh the page.",
      true
    );
    return;
  }

  const { data: { session } } = await db.auth.getSession();
  if (!session || !session.user) {
    setAuthenticatedUI(null);
    return;
  }

  const access = await verifyAdminAccess(session.user);
  if (access === true) {
    setAuthenticatedUI(session.user);
  } else if (access === "error") {
    setAuthenticatedUI(null);
    setBannerMsg(loginError, "Could not verify admin session due to network error. Please retry.", true);
  } else {
    await db.auth.signOut();
    setAuthenticatedUI(null);
    setBannerMsg(loginError, "Access denied: this account does not have admin privileges.", true);
  }
}

function initAdminAuthAndTabs() {
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchAdminTab(btn.getAttribute("data-admin-tab"));
    });
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearBannerMsg(loginError);
    if (!db) {
      setBannerMsg(loginError, "Supabase client is unavailable.", true);
      return;
    }
    loginSubmit.disabled = true;
    loginSubmit.textContent = "Signing in...";
    try {
      const email = document.getElementById("admin-email").value.trim();
      const password = document.getElementById("admin-password").value;

      const { data, error } = await db.auth.signInWithPassword({ email, password });

      if (error || !data.user) {
        setBannerMsg(loginError, error ? error.message : "Invalid login credentials.", true);
        return;
      }

      const access = await verifyAdminAccess(data.user);
      if (access !== true) {
        if (access === false) await db.auth.signOut();
        setBannerMsg(
          loginError,
          access === "error"
            ? "Signed in, but could not verify admin profile due to network error. Retry."
            : "Access denied: is_admin is not enabled on this profile.",
          true
        );
        return;
      }

      setAuthenticatedUI(data.user);
    } catch (err) {
      setBannerMsg(loginError, err?.message || "Sign in failed.", true);
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "Sign In";
    }
  });

  logoutBtn.addEventListener("click", async () => {
    if (db) await db.auth.signOut();
    setAuthenticatedUI(null);
    loginForm.reset();
    clearBannerMsg(loginError);
  });

  if (db?.auth?.onAuthStateChange) {
    db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthenticatedUI(null);
      }
    });
  }
}

// --------------------------------------------------------------------------
// Step 3.2: Crops Manager
// --------------------------------------------------------------------------

function updateCropPreview(url) {
  const img = document.getElementById("crop-image-preview");
  const label = document.getElementById("crop-preview-label");
  if (!img || !label) return;

  const trimmed = (url || "").trim();
  if (!trimmed || !isSafeHttpUrl(trimmed)) {
    img.classList.add("hidden");
    img.removeAttribute("src");
    label.textContent = trimmed ? "Invalid URL (must start with http:// or https://)" : "No image preview";
    return;
  }

  img.src = trimmed;
  img.classList.remove("hidden");
  label.textContent = "Live preview";
  img.onerror = () => {
    img.classList.add("hidden");
    label.textContent = "Could not load image URL";
  };
}

function resetCropForm() {
  document.getElementById("crop-id").value = "";
  document.getElementById("crop-name-hi").value = "";
  document.getElementById("crop-name-en").value = "";
  document.getElementById("crop-category").value = "grain";
  document.getElementById("crop-image-url").value = "";
  document.getElementById("crop-is-active").checked = true;
  document.getElementById("crop-save-btn").textContent = "Save Crop";
  document.getElementById("crop-cancel-btn").classList.add("hidden");
  updateCropPreview("");
  clearBannerMsg(document.getElementById("crop-form-msg"));
}

function editCrop(id) {
  const crop = cropsCache.find((c) => c.id === id);
  if (!crop) return;

  switchAdminTab("crops");
  document.getElementById("crop-id").value = crop.id;
  document.getElementById("crop-name-hi").value = crop.name_hi || "";
  document.getElementById("crop-name-en").value = crop.name_en || "";
  document.getElementById("crop-category").value = crop.category || "grain";
  document.getElementById("crop-image-url").value = crop.image_url || "";
  document.getElementById("crop-is-active").checked = crop.is_active !== false;
  document.getElementById("crop-save-btn").textContent = "Update Crop";
  document.getElementById("crop-cancel-btn").classList.remove("hidden");
  updateCropPreview(crop.image_url || "");
  clearBannerMsg(document.getElementById("crop-form-msg"));
}

async function deleteCrop(id) {
  const crop = cropsCache.find((c) => c.id === id);
  const nameEn = crop?.name_en || "this crop";
  if (!confirm(`Delete crop "${nameEn}"?`)) return;
  const msgEl = document.getElementById("crop-form-msg");

  const { error } = await db.from("crops").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }

  if (document.getElementById("crop-id").value === id) resetCropForm();
  setBannerMsg(msgEl, `Deleted "${nameEn}".`);
  await loadCrops();
}

function buildGroupedCropOptionsHtml(firstOptionHtml) {
  const catOrder = [
    ["grain", "Cereals & Grains"],
    ["pulse", "Pulses"],
    ["oilseed", "Oilseeds"],
    ["cash_crop", "Cash Crops"],
    ["vegetable", "Vegetables"],
    ["fruit_spice", "Fruits & Spices"],
    ["fruit", "Fruits"],
    ["spice", "Spices"],
    ["other", "Other"]
  ];
  const byCat = new Map();
  cropsCache.forEach((c) => {
    const key = String(c.category || "other").toLowerCase();
    if (!byCat.has(key)) byCat.set(key, []);
    byCat.get(key).push(c);
  });
  let html = firstOptionHtml;
  catOrder.forEach(([key, label]) => {
    const list = byCat.get(key);
    if (!list || list.length === 0) return;
    byCat.delete(key);
    html += `<optgroup label="${escapeAttr(label)}">` +
      list.map((c) => `<option value="${escapeAttr(c.id)}">${escapeHtml(c.name_hi)} / ${escapeHtml(c.name_en)}</option>`).join("") +
      `</optgroup>`;
  });
  byCat.forEach((list, key) => {
    html += `<optgroup label="${escapeAttr(key)}">` +
      list.map((c) => `<option value="${escapeAttr(c.id)}">${escapeHtml(c.name_hi)} / ${escapeHtml(c.name_en)}</option>`).join("") +
      `</optgroup>`;
  });
  return html;
}

function populateMandiCropSelect() {
  const select = document.getElementById("mandi-crop-select");
  if (!select) return;

  const currentVal = select.value;
  select.innerHTML = buildGroupedCropOptionsHtml(`<option value="">-- Select Crop --</option>`);
  if (currentVal) select.value = currentVal;
}

function renderCropsList() {
  const listEl = document.getElementById("crops-list");
  if (!listEl) return;
  const badge = document.getElementById("crops-count-badge");
  const q = (document.getElementById("crops-filter-search")?.value || "").trim().toLowerCase();

  const filtered = cropsCache.filter((c) => {
    if (!q) return true;
    return [c.name_hi, c.name_en, c.category].some((f) => String(f || "").toLowerCase().includes(q));
  });

  if (badge) {
    badge.textContent = q ? `${filtered.length} of ${cropsCache.length}` : `${cropsCache.length} total`;
  }

  if (cropsCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No crops added yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No crops match "${escapeHtml(q)}".</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((crop) => {
      const thumb = isSafeHttpUrl(crop.image_url)
        ? `<img src="${escapeAttr(crop.image_url)}" alt="${escapeAttr(crop.name_en)}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" onerror="this.style.display='none'" />`
        : `<div style="width:44px;height:44px;border-radius:8px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.2rem;">🌾</div>`;

      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div class="row">
            ${thumb}
            <div>
              <strong>${escapeHtml(crop.name_hi)} / ${escapeHtml(crop.name_en)}</strong>
              <div class="muted" style="font-size:0.85rem;">${escapeHtml(crop.category)} · ${crop.is_active ? "Active" : "Hidden"}</div>
            </div>
          </div>
          <div class="row">
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editCrop('${escapeAttr(crop.id)}')">Edit</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteCrop('${escapeAttr(crop.id)}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadCrops() {
  const listEl = document.getElementById("crops-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading crops...</p>`;

  const { data, error } = await db
    .from("crops")
    .select("*")
    .order("name_en", { ascending: true });

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading crops: ${escapeHtml(error.message)}</p>`;
    return;
  }

  cropsCache = data || [];
  populateMandiCropSelect();
  populateMandiFilterCrop();
  refreshAdminSummaryBadge();
  renderCropsList();
}

function initCropsManager() {
  const form = document.getElementById("crop-form");
  const urlInput = document.getElementById("crop-image-url");
  const cancelBtn = document.getElementById("crop-cancel-btn");
  const refreshBtn = document.getElementById("crop-refresh-btn");
  const searchEl = document.getElementById("crops-filter-search");
  const tplBtn = document.getElementById("crop-csv-template-btn");
  const importBtn = document.getElementById("crop-csv-import-btn");
  if (!form) return;

  urlInput.addEventListener("input", () => updateCropPreview(urlInput.value));
  cancelBtn.addEventListener("click", resetCropForm);
  refreshBtn.addEventListener("click", loadCrops);
  if (searchEl) searchEl.addEventListener("input", renderCropsList);
  bindCsvFileToTextarea("crop-csv-file", "crop-csv-text");

  if (tplBtn) {
    tplBtn.addEventListener("click", () => {
      downloadCsvTemplate(
        "kisang-crops-template.csv",
        "name_hi,name_en,category,image_url,is_active\nगेहूँ,Wheat,grain,,true\nसोयाबीन,Soybean,oilseed,,true\nचना,Gram (Chana),pulse,,true\n"
      );
    });
  }

  if (importBtn) {
    importBtn.addEventListener("click", async () => {
      const msgEl = document.getElementById("crop-csv-msg");
      clearBannerMsg(msgEl);
      const raw = await getCsvTextInput("crop-csv-file", "crop-csv-text");
      if (!raw) {
        setBannerMsg(msgEl, "Choose a CSV file or paste CSV rows first.", true);
        return;
      }
      const rows = csvToObjects(raw);
      if (rows.length === 0) {
        setBannerMsg(msgEl, "No valid data rows found. Expected columns: name_hi,name_en,category,image_url,is_active", true);
        return;
      }
      importBtn.disabled = true;
      let created = 0;
      let updated = 0;
      let failed = 0;
      const validCategories = new Set(["grain", "pulse", "oilseed", "cash_crop", "vegetable", "fruit_spice", "fruit", "spice", "other"]);
      const localCrops = [...cropsCache];
      try {
        for (const r of rows) {
          const nameEn = (r.name_en || r.english_name || r.crop || r.name_hi || r.hindi_name || "").trim();
          const nameHi = (r.name_hi || r.hindi_name || nameEn).trim();
          if (!nameEn) {
            failed += 1;
            continue;
          }
          const rawCat = String(r.category || "grain").trim().toLowerCase();
          const imgUrl = isSafeHttpUrl(r.image_url) ? r.image_url.trim() : null;
          const payload = {
            name_hi: nameHi,
            name_en: nameEn,
            category: validCategories.has(rawCat) ? rawCat : "other",
            image_url: imgUrl,
            is_active: parseCsvBool(r.is_active, true)
          };
          const existingIdx = localCrops.findIndex((c) => c.name_en?.toLowerCase() === nameEn.toLowerCase());
          const existing = existingIdx >= 0 ? localCrops[existingIdx] : null;
          const res = existing
            ? await db.from("crops").update(payload).eq("id", existing.id).select().single()
            : await db.from("crops").insert(payload).select().single();
          if (res.error) {
            failed += 1;
          } else {
            if (existing) {
              if (res.data) localCrops[existingIdx] = res.data;
              updated += 1;
            } else {
              if (res.data) localCrops.push(res.data);
              created += 1;
            }
          }
        }
        setBannerMsg(
          msgEl,
          `CSV import finished: ${created} added, ${updated} updated${failed ? `, ${failed} skipped/failed` : ""}.`,
          created === 0 && updated === 0
        );
        await loadCrops();
      } catch (err) {
        setBannerMsg(msgEl, `CSV import failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        importBtn.disabled = false;
      }
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("crop-form-msg");
    clearBannerMsg(msgEl);

    const id = document.getElementById("crop-id").value;
    const rawImageUrl = document.getElementById("crop-image-url").value.trim();
    if (rawImageUrl && !isSafeHttpUrl(rawImageUrl)) {
      setBannerMsg(msgEl, "Image URL must start with http:// or https://", true);
      return;
    }

    const payload = {
      name_hi: document.getElementById("crop-name-hi").value.trim(),
      name_en: document.getElementById("crop-name-en").value.trim(),
      category: document.getElementById("crop-category").value,
      image_url: rawImageUrl || null,
      is_active: document.getElementById("crop-is-active").checked
    };

    const saveBtn = document.getElementById("crop-save-btn");
    saveBtn.disabled = true;
    try {
      const { error } = id
        ? await db.from("crops").update(payload).eq("id", id)
        : await db.from("crops").insert(payload);

      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }

      resetCropForm();
      setBannerMsg(msgEl, id ? "Crop updated!" : "Crop saved!");
      await Promise.all([loadCrops(), loadMandiPrices()]);
    } catch (err) {
      setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      saveBtn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Step 3.3: Mandi Prices Manager
// --------------------------------------------------------------------------

async function computeAutoPriceDiff(cropId, mandiName, district, state, variety, priceDate, modalPrice, editingId) {
  let query = db
    .from("mandi_prices")
    .select("id, crop_id, variety, district, state, modal_price, price_date")
    .eq("mandi_name", mandiName)
    .lt("price_date", priceDate)
    .order("price_date", { ascending: false })
    .limit(15);

  if (district) query = query.eq("district", district);
  if (state) query = query.eq("state", state);
  if (cropId) query = query.eq("crop_id", cropId);
  else if (variety) query = query.eq("variety", variety);
  else return 0;

  const { data } = await query;
  if (!data || data.length === 0) return 0;

  const varNorm = String(variety || "").trim().toLowerCase();
  const candidates = data.filter((r) => r.id !== editingId);
  const prior = (varNorm
    ? candidates.find((r) => String(r.variety || "").trim().toLowerCase() === varNorm)
    : null) || candidates[0];
  if (!prior || prior.modal_price == null) return 0;
  return Number((Number(modalPrice) - Number(prior.modal_price)).toFixed(2));
}

function resetMandiForm() {
  document.getElementById("mandi-row-id").value = "";
  document.getElementById("mandi-crop-select").value = "";
  document.getElementById("mandi-name").value = "";
  document.getElementById("mandi-district").value = "";
  document.getElementById("mandi-state").value = "";
  document.getElementById("mandi-variety").value = "";
  document.getElementById("mandi-date").value = todayIsoDate();
  document.getElementById("mandi-min").value = "";
  document.getElementById("mandi-max").value = "";
  document.getElementById("mandi-modal").value = "";
  const diffEl = document.getElementById("mandi-diff");
  if (diffEl) {
    diffEl.value = "";
    delete diffEl.dataset.origModal;
    delete diffEl.dataset.origDiff;
  }
  document.getElementById("mandi-save-btn").textContent = "Save Mandi Rate";
  document.getElementById("mandi-cancel-btn").classList.add("hidden");
  clearBannerMsg(document.getElementById("mandi-form-msg"));
}

function editMandiRow(id) {
  const row = mandiCache.find((m) => m.id === id);
  if (!row) return;

  switchAdminTab("mandi");
  document.getElementById("mandi-row-id").value = row.id;
  document.getElementById("mandi-crop-select").value = row.crop_id || "";
  document.getElementById("mandi-name").value = row.mandi_name || "";
  document.getElementById("mandi-district").value = row.district || "";
  document.getElementById("mandi-state").value = row.state || "";
  document.getElementById("mandi-variety").value = row.variety || "";
  document.getElementById("mandi-date").value = row.price_date || todayIsoDate();
  document.getElementById("mandi-min").value = row.min_price ?? "";
  document.getElementById("mandi-max").value = row.max_price ?? "";
  document.getElementById("mandi-modal").value = row.modal_price ?? "";
  const diffInput = document.getElementById("mandi-diff");
  diffInput.value = row.price_diff ?? "";
  diffInput.dataset.origModal = String(row.modal_price ?? "");
  diffInput.dataset.origDiff = String(row.price_diff ?? "");
  document.getElementById("mandi-save-btn").textContent = "Update Mandi Rate";
  document.getElementById("mandi-cancel-btn").classList.remove("hidden");
  clearBannerMsg(document.getElementById("mandi-form-msg"));
}

async function deleteMandiRow(id) {
  if (!confirm("Delete this mandi price entry?")) return;
  const msgEl = document.getElementById("mandi-form-msg");

  const { error } = await db.from("mandi_prices").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }

  if (document.getElementById("mandi-row-id").value === id) resetMandiForm();
  setBannerMsg(msgEl, "Mandi entry deleted.");
  await loadMandiPrices();
}

function populateMandiFilterCrop() {
  const select = document.getElementById("mandi-filter-crop");
  if (!select) return;
  const prev = select.value;
  select.innerHTML = buildGroupedCropOptionsHtml(`<option value="">All Crops</option>`);
  if (prev) select.value = prev;
}

function renderMandiList() {
  const listEl = document.getElementById("mandi-list");
  if (!listEl) return;
  const badge = document.getElementById("mandi-count-badge");
  const stateFilter = (document.getElementById("mandi-filter-state")?.value || "").trim().toLowerCase();
  const cropFilter = document.getElementById("mandi-filter-crop")?.value || "";
  const search = (document.getElementById("mandi-filter-search")?.value || "").trim().toLowerCase();
  const sortBy = document.getElementById("mandi-sort-by")?.value || "date_desc";

  let filtered = mandiCache.filter((row) => {
    if (stateFilter && normalizeAdminState(row.state).toLowerCase() !== stateFilter) return false;
    if (cropFilter && row.crop_id !== cropFilter) return false;
    if (search) {
      const hay = [
        row.mandi_name,
        row.district,
        row.state,
        row.variety,
        row.crops?.name_hi,
        row.crops?.name_en
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "modal_desc") return Number(b.modal_price || 0) - Number(a.modal_price || 0);
    if (sortBy === "modal_asc") return Number(a.modal_price || 0) - Number(b.modal_price || 0);
    if (sortBy === "state_asc") {
      return String(a.state || "").localeCompare(String(b.state || "")) ||
        String(a.mandi_name || "").localeCompare(String(b.mandi_name || ""));
    }
    if (sortBy === "mandi_asc") return String(a.mandi_name || "").localeCompare(String(b.mandi_name || ""));
    return String(b.price_date || "").localeCompare(String(a.price_date || "")) ||
      String(b.updated_at || "").localeCompare(String(a.updated_at || ""));
  });

  if (badge) {
    badge.textContent = (stateFilter || cropFilter || search)
      ? `${filtered.length} of ${mandiCache.length}`
      : `${mandiCache.length} entries`;
  }

  if (mandiCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No mandi rates recorded yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No mandi entries match the current filters.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((row) => {
      const cropLabel = row.crops
        ? `${escapeHtml(row.crops.name_hi)} / ${escapeHtml(row.crops.name_en)}`
        : escapeHtml(row.variety || "Crop");
      const diff = Number(row.price_diff || 0);
      const diffBadge =
        diff > 0
          ? `<span class="badge badge-up num">▲ ₹${diff}</span>`
          : diff < 0
          ? `<span class="badge badge-down num">▼ ₹${Math.abs(diff)}</span>`
          : `<span class="badge badge-info num">₹0</span>`;

      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div>
            <div class="row" style="flex-wrap:wrap;">
              <strong>${cropLabel}</strong>
              ${row.variety ? `<span class="badge badge-info">${escapeHtml(row.variety)}</span>` : ""}
              <span class="badge badge-accent num">Modal ₹${Number(row.modal_price)}</span>
              ${diffBadge}
            </div>
            <div class="muted" style="font-size:0.85rem; margin-top:4px;">
              ${escapeHtml(row.mandi_name)} (${escapeHtml(row.district)}, ${escapeHtml(row.state)}) · Min ₹${Number(row.min_price)} – Max ₹${Number(row.max_price)} · ${escapeHtml(row.price_date)}
            </div>
          </div>
          <div class="row">
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editMandiRow('${escapeAttr(row.id)}')">Edit</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteMandiRow('${escapeAttr(row.id)}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadMandiPrices() {
  const listEl = document.getElementById("mandi-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading mandi rates...</p>`;

  const { data, error } = await db
    .from("mandi_prices")
    .select("*, crops(name_hi, name_en, image_url)")
    .order("price_date", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(250);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading mandi rates: ${escapeHtml(error.message)}</p>`;
    return;
  }

  mandiCache = data || [];
  populateAdminStateFiltersAndDatalist();
  populateMandiFilterCrop();
  refreshAdminSummaryBadge();
  renderMandiList();
}

function initMandiManager() {
  const form = document.getElementById("mandi-form");
  const cancelBtn = document.getElementById("mandi-cancel-btn");
  const refreshBtn = document.getElementById("mandi-refresh-btn");
  const dateInput = document.getElementById("mandi-date");
  if (!form) return;

  if (dateInput && !dateInput.value) {
    dateInput.value = todayIsoDate();
  }

  cancelBtn.addEventListener("click", resetMandiForm);
  refreshBtn.addEventListener("click", loadMandiPrices);

  ["mandi-filter-state", "mandi-filter-crop", "mandi-sort-by"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", renderMandiList);
  });
  document.getElementById("mandi-filter-search")?.addEventListener("input", renderMandiList);

  bindCsvFileToTextarea("mandi-csv-file", "mandi-csv-text");
  document.getElementById("mandi-csv-template-btn")?.addEventListener("click", () => {
    downloadCsvTemplate(
      "kisang-mandi-template.csv",
      "crop_name_en,crop_name_hi,mandi_name,district,state,variety,price_date,min_price,max_price,modal_price,price_diff\nWheat,गेहूँ,Sagar APMC,Sagar,Madhya Pradesh,Sharbati," +
        todayIsoDate() +
        ",2350,2680,2520,25\nSoybean,सोयाबीन,Ujjain Mandi,Ujjain,Madhya Pradesh,Yellow," +
        todayIsoDate() +
        ",4300,4750,4550,0\n"
    );
  });

  document.getElementById("mandi-csv-import-btn")?.addEventListener("click", async () => {
    const msgEl = document.getElementById("mandi-csv-msg");
    const btn = document.getElementById("mandi-csv-import-btn");
    clearBannerMsg(msgEl);
    const raw = await getCsvTextInput("mandi-csv-file", "mandi-csv-text");
    if (!raw) {
      setBannerMsg(msgEl, "Choose a CSV file or paste Mandi CSV rows first.", true);
      return;
    }
    const rows = csvToObjects(raw);
    if (rows.length === 0) {
      setBannerMsg(msgEl, "No valid rows found in CSV.", true);
      return;
    }
    btn.disabled = true;
    let imported = 0;
    let failed = 0;
    try {
      const insertBatch = [];
      const seenCsvKeys = new Set(
        mandiCache.map((m) => `${(m.mandi_name || "").trim().toLowerCase()}|${m.crop_id || ""}|${(m.variety || "").trim().toLowerCase()}|${m.price_date || ""}`)
      );
      for (const r of rows) {
        const cropEn = (r.crop_name_en || r.crop_name || r.crop || r.commodity || "").trim();
        const cropHi = (r.crop_name_hi || cropEn).trim();
        const mandiName = (r.mandi_name || r.mandi || r.market || "").trim();
        const district = (r.district || mandiName).trim();
        const state = normalizeAdminState(r.state || "");
        const minP = parseNumericPrice(r.min_price, NaN);
        const maxP = parseNumericPrice(r.max_price, NaN);
        const modalP = parseNumericPrice(r.modal_price, NaN);
        const varietyVal = (r.variety || "").trim();
        if (!mandiName || !state || (!cropEn && !varietyVal) || !Number.isFinite(modalP) || modalP < 0) {
          failed += 1;
          continue;
        }
        if ((Number.isFinite(minP) && minP < 0) || (Number.isFinite(maxP) && maxP < 0)) {
          failed += 1;
          continue;
        }
        const safeMin = Number.isFinite(minP) ? Math.min(minP, modalP) : modalP;
        const safeMax = Number.isFinite(maxP) ? Math.max(maxP, modalP) : modalP;
        const priceDate = parseApiDateToIso(r.price_date);
        let cropMatch = cropsCache.find(
          (c) =>
            (cropEn && c.name_en?.toLowerCase() === cropEn.toLowerCase()) ||
            (cropHi && c.name_hi?.toLowerCase() === cropHi.toLowerCase())
        );
        if (!cropMatch && cropEn) {
          const inferCat = (name) => {
            const n = String(name || "").toLowerCase();
            if (/cotton|sugarcane|tobacco|jute|कपास|गन्ना/.test(n)) return "cash_crop";
            if (/gram|chana|arhar|tur|moong|urad|masoor|lentil|चना|अरहर|तुअर|मूंग|उड़द|मसूर/.test(n)) return "pulse";
            if (/soy|mustard|sarson|groundnut|peanut|sesame|तिल|सोया|सरसों|मूंगफली/.test(n)) return "oilseed";
            if (/onion|garlic|potato|tomato|chilli|brinjal|okra|प्याज|लहसुन|आलू|टमाटर|मिर्च/.test(n)) return "vegetable";
            if (/coriander|cumin|jeera|turmeric|haldi|banana|mango|धनिया|जीरा|हल्दी|केला|आम/.test(n)) return "fruit_spice";
            return "grain";
          };
          const ins = await db
            .from("crops")
            .insert({ name_en: cropEn, name_hi: cropHi || cropEn, category: inferCat(cropEn), is_active: true })
            .select()
            .single();
          if (!ins.error && ins.data) {
            cropMatch = ins.data;
            cropsCache.push(ins.data);
          }
        }
        const finalVar = varietyVal || (cropMatch ? null : cropEn || null);
        const dedupKey = `${mandiName.toLowerCase()}|${cropMatch?.id || ""}|${(finalVar || "").toLowerCase()}|${priceDate}`;
        if (seenCsvKeys.has(dedupKey)) {
          failed += 1;
          continue;
        }
        seenCsvKeys.add(dedupKey);
        insertBatch.push({
          crop_id: cropMatch ? cropMatch.id : null,
          mandi_name: mandiName,
          district,
          state,
          variety: finalVar,
          price_date: priceDate,
          min_price: safeMin,
          max_price: safeMax,
          modal_price: modalP,
          price_diff: parseNumericPrice(r.price_diff, 0)
        });
      }
      for (let i = 0; i < insertBatch.length; i += 50) {
        const chunk = insertBatch.slice(i, i + 50);
        const { error } = await db.from("mandi_prices").insert(chunk);
        if (error) failed += chunk.length;
        else imported += chunk.length;
      }
      populateMandiCropSelect();
      populateMandiFilterCrop();
      await loadMandiPrices();
      setBannerMsg(
        msgEl,
        `CSV import complete: ${imported} rate(s) added${failed ? `, ${failed} duplicate/skipped` : ""}.`,
        imported === 0
      );
    } catch (err) {
      setBannerMsg(msgEl, `CSV import error: ${err?.message || "Unknown"}`, true);
    } finally {
      btn.disabled = false;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("mandi-form-msg");
    clearBannerMsg(msgEl);

    const id = document.getElementById("mandi-row-id").value;
    const cropId = document.getElementById("mandi-crop-select").value || null;
    const mandiName = document.getElementById("mandi-name").value.trim();
    const district = document.getElementById("mandi-district").value.trim();
    const state = normalizeAdminState(document.getElementById("mandi-state").value);
    const variety = document.getElementById("mandi-variety").value.trim() || null;
    const priceDate = document.getElementById("mandi-date").value || todayIsoDate();
    const minPrice = Number(document.getElementById("mandi-min").value);
    const maxPrice = Number(document.getElementById("mandi-max").value);
    const modalPrice = Number(document.getElementById("mandi-modal").value);
    const diffEl = document.getElementById("mandi-diff");
    const rawDiff = diffEl.value.trim();

    if (!cropId && !variety) {
      setBannerMsg(msgEl, "Please select a Crop or enter a Crop/Variety name.", true);
      return;
    }
    if (
      !Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || !Number.isFinite(modalPrice) ||
      minPrice < 0 || maxPrice < 0 || modalPrice < 0 || minPrice > modalPrice || modalPrice > maxPrice
    ) {
      setBannerMsg(msgEl, "Prices must be >= 0 and follow Min <= Modal <= Max.", true);
      return;
    }

    const saveBtn = document.getElementById("mandi-save-btn");
    saveBtn.disabled = true;
    try {
      const origModalNum = Number(diffEl.dataset.origModal);
      const modalChangedOnEdit = Boolean(id) && Number.isFinite(origModalNum) && modalPrice !== origModalNum && rawDiff === String(diffEl.dataset.origDiff || "");
      const priceDiff =
        rawDiff !== "" && !modalChangedOnEdit
          ? Number(rawDiff)
          : await computeAutoPriceDiff(cropId, mandiName, district, state, variety, priceDate, modalPrice, id);

      const payload = {
        crop_id: cropId,
        mandi_name: mandiName,
        district,
        state,
        variety,
        price_date: priceDate,
        min_price: minPrice,
        max_price: maxPrice,
        modal_price: modalPrice,
        price_diff: Number.isNaN(priceDiff) ? 0 : priceDiff
      };

      const { error } = id
        ? await db.from("mandi_prices").update(payload).eq("id", id)
        : await db.from("mandi_prices").insert(payload);

      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }

      diffEl.dataset.origModal = "";
      diffEl.dataset.origDiff = "";
      resetMandiForm();
      setBannerMsg(msgEl, id ? "Mandi rate updated!" : "Mandi rate saved!");
      await loadMandiPrices();
    } catch (err) {
      setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      saveBtn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Step 3.4: Schemes Manager
// --------------------------------------------------------------------------

function populateLinksSchemeSelect() {
  const select = document.getElementById("links-scheme-select");
  if (!select) return;

  const currentVal = select.value;
  select.innerHTML =
    `<option value="">-- Choose a Scheme --</option>` +
    schemesCache
      .map(
        (s) =>
          `<option value="${escapeAttr(s.id)}">[${escapeHtml(s.level.toUpperCase())}] ${escapeHtml(s.title_hi)} / ${escapeHtml(s.title_en)}</option>`
      )
      .join("");

  if (currentVal && schemesCache.some((s) => s.id === currentVal)) {
    select.value = currentVal;
  } else if (schemesCache.length > 0 && !currentVal) {
    select.value = schemesCache[0].id;
  }
}

function resetSchemeForm() {
  document.getElementById("scheme-id").value = "";
  document.getElementById("scheme-title-hi").value = "";
  document.getElementById("scheme-title-en").value = "";
  document.getElementById("scheme-summary-hi").value = "";
  document.getElementById("scheme-summary-en").value = "";
  document.getElementById("scheme-level").value = "central";
  document.getElementById("scheme-status").value = "active";
  document.getElementById("scheme-states").value = "";
  document.getElementById("scheme-category").value = "subsidy";
  const orderEl = document.getElementById("scheme-sort-order");
  if (orderEl) orderEl.value = "0";
  document.getElementById("scheme-docs-hi").value = "";
  document.getElementById("scheme-docs-en").value = "";
  document.getElementById("scheme-save-btn").textContent = "Save Scheme";
  document.getElementById("scheme-cancel-btn").classList.add("hidden");
  clearBannerMsg(document.getElementById("scheme-form-msg"));
}

function editScheme(id) {
  const scheme = schemesCache.find((s) => s.id === id);
  if (!scheme) return;

  switchAdminTab("schemes");
  document.getElementById("scheme-id").value = scheme.id;
  document.getElementById("scheme-title-hi").value = scheme.title_hi || "";
  document.getElementById("scheme-title-en").value = scheme.title_en || "";
  document.getElementById("scheme-summary-hi").value = scheme.summary_hi || "";
  document.getElementById("scheme-summary-en").value = scheme.summary_en || "";
  document.getElementById("scheme-level").value = scheme.level || "central";
  document.getElementById("scheme-status").value = scheme.status || "active";
  document.getElementById("scheme-states").value = (scheme.states || []).join(", ");
  document.getElementById("scheme-category").value = scheme.category || "subsidy";
  const orderEl = document.getElementById("scheme-sort-order");
  if (orderEl) orderEl.value = String(scheme.sort_order ?? 0);
  document.getElementById("scheme-docs-hi").value = (scheme.documents_hi || []).join(", ");
  document.getElementById("scheme-docs-en").value = (scheme.documents_en || []).join(", ");
  document.getElementById("scheme-save-btn").textContent = "Update Scheme";
  document.getElementById("scheme-cancel-btn").classList.remove("hidden");
  clearBannerMsg(document.getElementById("scheme-form-msg"));
}

function openLinksForScheme(id) {
  resetSchemeLinkForm();
  populateLinksSchemeSelect();
  const select = document.getElementById("links-scheme-select");
  if (select) select.value = id;
  switchAdminTab("links");
}

async function deleteScheme(id) {
  const scheme = schemesCache.find((s) => s.id === id);
  const titleEn = scheme?.title_en || "this scheme";
  if (!confirm(`Delete scheme "${titleEn}" and all its portal links?`)) return;
  const msgEl = document.getElementById("scheme-form-msg");

  const { error } = await db.from("schemes").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }

  if (document.getElementById("scheme-id").value === id) resetSchemeForm();
  resetSchemeLinkForm();
  setBannerMsg(msgEl, `Deleted "${titleEn}".`);
  await loadSchemes();
  const nextSchemeId = document.getElementById("links-scheme-select")?.value || "";
  await loadSchemeLinks(nextSchemeId);
}

function renderSchemesList() {
  const listEl = document.getElementById("schemes-list");
  if (!listEl) return;
  const badge = document.getElementById("schemes-count-badge");
  const stateFilter = (document.getElementById("schemes-filter-state")?.value || "").trim().toLowerCase();
  const levelFilter = document.getElementById("schemes-filter-level")?.value || "";
  const statusFilter = document.getElementById("schemes-filter-status")?.value || "";
  const search = (document.getElementById("schemes-filter-search")?.value || "").trim().toLowerCase();
  const sortBy = document.getElementById("schemes-sort-by")?.value || "sort_asc";

  let filtered = schemesCache.filter((s) => {
    if (levelFilter && s.level !== levelFilter) return false;
    if (statusFilter && s.status !== statusFilter) return false;
    if (stateFilter) {
      const statesArr = Array.isArray(s.states) ? s.states.map((x) => normalizeAdminState(x).toLowerCase()) : [];
      if (!statesArr.includes(stateFilter)) return false;
    }
    if (search) {
      const hay = [s.title_hi, s.title_en, s.summary_hi, s.summary_en, s.category, ...(s.states || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "title_asc") return String(a.title_en || "").localeCompare(String(b.title_en || ""));
    if (sortBy === "newest") return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    return Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) ||
      String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });

  if (badge) {
    badge.textContent = (stateFilter || levelFilter || statusFilter || search)
      ? `${filtered.length} of ${schemesCache.length}`
      : `${schemesCache.length} total`;
  }

  if (schemesCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No schemes created yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No schemes match the current filters.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((s) => {
      const statesText = (s.states && s.states.length > 0) ? s.states.join(", ") : "All States";
      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div>
            <div class="row" style="flex-wrap:wrap;">
              <strong>${escapeHtml(s.title_hi)} / ${escapeHtml(s.title_en)}</strong>
              <span class="badge badge-info">${escapeHtml(s.level)}</span>
              <span class="badge ${s.status === "active" ? "badge-up" : "badge-accent"}">${escapeHtml(s.status)}</span>
              <span class="muted" style="font-size:0.8rem;">#${Number(s.sort_order ?? 0)}</span>
            </div>
            <div class="muted" style="font-size:0.85rem; margin-top:4px;">States: ${escapeHtml(statesText)}</div>
          </div>
          <div class="row" style="flex-wrap:wrap;">
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="openLinksForScheme('${escapeAttr(s.id)}')">Portal Links</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editScheme('${escapeAttr(s.id)}')">Edit</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteScheme('${escapeAttr(s.id)}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadSchemes() {
  const listEl = document.getElementById("schemes-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading schemes...</p>`;

  const { data, error } = await db
    .from("schemes")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading schemes: ${escapeHtml(error.message)}</p>`;
    return;
  }

  schemesCache = data || [];
  populateLinksSchemeSelect();
  populateAdminStateFiltersAndDatalist();
  refreshAdminSummaryBadge();
  renderSchemesList();
}

function initSchemesManager() {
  const form = document.getElementById("scheme-form");
  const cancelBtn = document.getElementById("scheme-cancel-btn");
  const refreshBtn = document.getElementById("scheme-refresh-btn");
  if (!form) return;

  cancelBtn.addEventListener("click", resetSchemeForm);
  refreshBtn.addEventListener("click", loadSchemes);

  ["schemes-filter-state", "schemes-filter-level", "schemes-filter-status", "schemes-sort-by"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", renderSchemesList);
  });
  document.getElementById("schemes-filter-search")?.addEventListener("input", renderSchemesList);

  bindCsvFileToTextarea("scheme-csv-file", "scheme-csv-text");
  document.getElementById("scheme-csv-template-btn")?.addEventListener("click", () => {
    downloadCsvTemplate(
      "kisang-schemes-template.csv",
      "title_hi,title_en,summary_hi,summary_en,level,states,category,status,documents_hi,documents_en,portal_label_hi,portal_label_en,portal_url\nमध्य प्रदेश खाद ई-टोकन,MP Khad e-Token,यूरिया व डीएपी खाद टोकन ऑनलाइन बुक करें,Book urea & DAP fertiliser token online,state,Madhya Pradesh,fertiliser,active,आधार कार्ड; जमीन खसरा,Aadhaar; Land Khata,टोकन बुक करें,Book Khad Token,https://etoken.mpkrishi.org/\n"
    );
  });

  document.getElementById("scheme-csv-import-btn")?.addEventListener("click", async () => {
    const msgEl = document.getElementById("scheme-csv-msg");
    const btn = document.getElementById("scheme-csv-import-btn");
    clearBannerMsg(msgEl);
    const raw = await getCsvTextInput("scheme-csv-file", "scheme-csv-text");
    if (!raw) {
      setBannerMsg(msgEl, "Choose a CSV file or paste Scheme CSV rows first.", true);
      return;
    }
    const rows = csvToObjects(raw);
    if (rows.length === 0) {
      setBannerMsg(msgEl, "No valid rows found in CSV.", true);
      return;
    }
    const splitSemi = (v) => String(v || "").split(/[;|]/).map((s) => s.trim()).filter(Boolean);
    btn.disabled = true;
    let imported = 0;
    let linksAdded = 0;
    let failed = 0;
    try {
      for (const r of rows) {
        const titleEn = (r.title_en || r.title_hi || "").trim();
        const titleHi = (r.title_hi || titleEn).trim();
        if (!titleEn) {
          failed += 1;
          continue;
        }
        const levelVal = (r.level || "central").toLowerCase() === "state" ? "state" : "central";
        const statesList = levelVal === "central" ? [] : splitSemi(r.states).map(normalizeAdminState).filter(Boolean);
        const payload = {
          title_hi: titleHi,
          title_en: titleEn,
          summary_hi: r.summary_hi || null,
          summary_en: r.summary_en || null,
          level: levelVal,
          status: ["active", "maintenance", "closed"].includes((r.status || "").toLowerCase()) ? r.status.toLowerCase() : "active",
          states: statesList,
          category: r.category || "subsidy",
          sort_order: Number(r.sort_order || 0) || 0,
          documents_hi: splitSemi(r.documents_hi),
          documents_en: splitSemi(r.documents_en)
        };
        const { data: inserted, error } = await db.from("schemes").insert(payload).select().single();
        if (!error && inserted) {
          imported += 1;
          const pUrl = (r.portal_url || r.link_url || "").trim();
          if (pUrl && isSafeHttpUrl(pUrl)) {
            const lRes = await db.from("scheme_links").insert({
              scheme_id: inserted.id,
              label_hi: (r.portal_label_hi || r.link_label_hi || "यहाँ आवेदन करें").trim(),
              label_en: (r.portal_label_en || r.link_label_en || "Apply Online").trim(),
              url: pUrl,
              btn_style: "primary"
            });
            if (!lRes.error) linksAdded += 1;
            else failed += 1;
          }
        } else {
          failed += 1;
        }
      }
      await loadSchemes();
      setBannerMsg(
        msgEl,
        `Imported ${imported} scheme(s) and ${linksAdded} portal link(s)${failed ? ` (${failed} failed/skipped)` : ""}.`,
        imported === 0
      );
    } catch (err) {
      setBannerMsg(msgEl, `CSV import error: ${err?.message || "Unknown"}`, true);
    } finally {
      btn.disabled = false;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("scheme-form-msg");
    clearBannerMsg(msgEl);

    const id = document.getElementById("scheme-id").value;
    const levelVal = document.getElementById("scheme-level").value;
    const payload = {
      title_hi: document.getElementById("scheme-title-hi").value.trim(),
      title_en: document.getElementById("scheme-title-en").value.trim(),
      summary_hi: document.getElementById("scheme-summary-hi").value.trim() || null,
      summary_en: document.getElementById("scheme-summary-en").value.trim() || null,
      level: levelVal,
      status: document.getElementById("scheme-status").value,
      states: levelVal === "central" ? [] : parseCommaList(document.getElementById("scheme-states").value).map(normalizeAdminState).filter(Boolean),
      category: document.getElementById("scheme-category").value.trim() || "subsidy",
      sort_order: Number(document.getElementById("scheme-sort-order")?.value || 0) || 0,
      documents_hi: parseCommaList(document.getElementById("scheme-docs-hi").value),
      documents_en: parseCommaList(document.getElementById("scheme-docs-en").value)
    };

    const saveBtn = document.getElementById("scheme-save-btn");
    saveBtn.disabled = true;
    try {
      const { error } = id
        ? await db.from("schemes").update(payload).eq("id", id)
        : await db.from("schemes").insert(payload);

      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }

      resetSchemeForm();
      setBannerMsg(msgEl, id ? "Scheme updated!" : "Scheme saved!");
      await loadSchemes();
    } catch (err) {
      setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      saveBtn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Step 3.5: Smart Portal Link Builder (with Edit + URL Validation)
// --------------------------------------------------------------------------

function resetSchemeLinkForm() {
  const linkIdEl = document.getElementById("link-id");
  if (linkIdEl) linkIdEl.value = "";
  document.getElementById("link-label-hi").value = "";
  document.getElementById("link-label-en").value = "";
  document.getElementById("link-url").value = "";
  document.getElementById("link-style").value = "primary";
  document.getElementById("link-add-btn").textContent = "+ Add Portal Button";
  document.getElementById("link-cancel-btn")?.classList.add("hidden");
  clearBannerMsg(document.getElementById("link-form-msg"));
}

function editSchemeLink(linkId) {
  const link = schemeLinksCache.find((l) => l.id === linkId);
  if (!link) return;
  document.getElementById("link-id").value = link.id;
  document.getElementById("link-label-hi").value = link.label_hi || "";
  document.getElementById("link-label-en").value = link.label_en || "";
  document.getElementById("link-url").value = link.url || "";
  document.getElementById("link-style").value = link.btn_style || "primary";
  document.getElementById("link-add-btn").textContent = "Update Portal Button";
  document.getElementById("link-cancel-btn")?.classList.remove("hidden");
  clearBannerMsg(document.getElementById("link-form-msg"));
}

async function deleteSchemeLink(linkId, schemeId) {
  if (!confirm("Remove this portal button?")) return;
  const msgEl = document.getElementById("link-form-msg");

  const { error } = await db.from("scheme_links").delete().eq("id", linkId);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }

  if (document.getElementById("link-id")?.value === linkId) resetSchemeLinkForm();
  setBannerMsg(msgEl, "Portal button removed.");
  await loadSchemeLinks(schemeId);
}

async function loadSchemeLinks(schemeId) {
  const listEl = document.getElementById("scheme-links-list");
  if (!listEl) return;

  if (!schemeId) {
    schemeLinksCache = [];
    listEl.innerHTML = `<p class="muted">Select a scheme above to view or add portal buttons.</p>`;
    return;
  }

  listEl.innerHTML = `<p class="muted">Loading portal buttons...</p>`;

  const { data, error } = await db
    .from("scheme_links")
    .select("*")
    .eq("scheme_id", schemeId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading links: ${escapeHtml(error.message)}</p>`;
    return;
  }

  schemeLinksCache = data || [];
  if (schemeLinksCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No portal buttons attached to this scheme yet.</p>`;
    return;
  }

  listEl.innerHTML = schemeLinksCache
    .map(
      (link, idx) => `
      <div class="card-compact row-between" style="flex-wrap:wrap;">
        <div>
          <div class="row" style="flex-wrap:wrap;">
            <span class="badge badge-info">Button ${idx + 1}</span>
            <strong>${escapeHtml(link.label_hi)} / ${escapeHtml(link.label_en)}</strong>
            <span class="badge badge-accent">${escapeHtml(link.btn_style)}</span>
          </div>
          <div class="muted" style="font-size:0.85rem; margin-top:4px; word-break:break-all;">${escapeHtml(link.url)}</div>
        </div>
        <div class="row">
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editSchemeLink('${escapeAttr(link.id)}')">Edit</button>
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteSchemeLink('${escapeAttr(link.id)}', '${escapeAttr(schemeId)}')">Remove</button>
        </div>
      </div>
    `
    )
    .join("");
}

function initPortalLinksManager() {
  const select = document.getElementById("links-scheme-select");
  const form = document.getElementById("scheme-link-form");
  const cancelBtn = document.getElementById("link-cancel-btn");
  if (!select || !form) return;

  if (cancelBtn) cancelBtn.addEventListener("click", resetSchemeLinkForm);

  select.addEventListener("change", () => {
    resetSchemeLinkForm();
    loadSchemeLinks(select.value);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("link-form-msg");
    clearBannerMsg(msgEl);

    const schemeId = select.value;
    if (!schemeId) {
      setBannerMsg(msgEl, "Please select a scheme first.", true);
      return;
    }

    const rawUrl = document.getElementById("link-url").value.trim();
    if (!isSafeHttpUrl(rawUrl)) {
      setBannerMsg(msgEl, "Please enter a valid http:// or https:// URL.", true);
      return;
    }

    const linkId = document.getElementById("link-id")?.value || "";
    const payload = {
      scheme_id: schemeId,
      label_hi: document.getElementById("link-label-hi").value.trim(),
      label_en: document.getElementById("link-label-en").value.trim(),
      url: rawUrl,
      btn_style: document.getElementById("link-style").value
    };

    const addBtn = document.getElementById("link-add-btn");
    addBtn.disabled = true;
    try {
      const { error } = linkId
        ? await db.from("scheme_links").update(payload).eq("id", linkId)
        : await db.from("scheme_links").insert(payload);

      if (error) {
        setBannerMsg(msgEl, `Failed to save link: ${error.message}`, true);
        return;
      }

      resetSchemeLinkForm();
      setBannerMsg(msgEl, linkId ? "Portal button updated!" : "Portal button added!");
      await loadSchemeLinks(schemeId);
    } catch (err) {
      setBannerMsg(msgEl, `Failed to save link: ${err?.message || "Unknown error"}`, true);
    } finally {
      addBtn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Step 3.6: Videos & News Manager (with Edit + Source URL)
// --------------------------------------------------------------------------

function updateVideoPreview() {
  const inputVal = document.getElementById("video-url-or-id")?.value || "";
  const idLabel = document.getElementById("video-id-preview");
  const thumbImg = document.getElementById("video-thumb-preview");
  if (!idLabel || !thumbImg) return;

  const ytId = extractYouTubeId(inputVal);
  if (!ytId) {
    idLabel.textContent = inputVal.trim() ? "Extracted ID: Invalid YouTube URL/ID" : "Extracted ID: —";
    thumbImg.classList.add("hidden");
    thumbImg.removeAttribute("src");
    return;
  }

  idLabel.textContent = `Extracted ID: ${ytId}`;
  thumbImg.src = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  thumbImg.classList.remove("hidden");
}

function resetVideoForm() {
  document.getElementById("video-form")?.reset();
  const idEl = document.getElementById("video-id");
  if (idEl) idEl.value = "";
  const catEl = document.getElementById("video-category");
  if (catEl) catEl.value = "general";
  const orderEl = document.getElementById("video-sort-order");
  if (orderEl) orderEl.value = "0";
  document.getElementById("video-published").checked = true;
  document.getElementById("video-save-btn").textContent = "Save Video";
  document.getElementById("video-cancel-btn")?.classList.add("hidden");
  updateVideoPreview();
  clearBannerMsg(document.getElementById("video-form-msg"));
}

function editVideo(id) {
  const v = videosCache.find((item) => item.id === id);
  if (!v) return;
  switchAdminTab("media");
  document.getElementById("video-id").value = v.id;
  document.getElementById("video-url-or-id").value = v.youtube_video_id || "";
  document.getElementById("video-category").value = v.category || "general";
  const orderEl = document.getElementById("video-sort-order");
  if (orderEl) orderEl.value = String(v.sort_order ?? 0);
  document.getElementById("video-title-hi").value = v.title_hi || "";
  document.getElementById("video-title-en").value = v.title_en || "";
  document.getElementById("video-published").checked = v.is_published !== false;
  document.getElementById("video-save-btn").textContent = "Update Video";
  document.getElementById("video-cancel-btn")?.classList.remove("hidden");
  updateVideoPreview();
  clearBannerMsg(document.getElementById("video-form-msg"));
}

async function deleteVideo(id) {
  if (!confirm("Delete this video?")) return;
  const msgEl = document.getElementById("video-form-msg");
  const { error } = await db.from("videos").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }
  if (document.getElementById("video-id")?.value === id) resetVideoForm();
  setBannerMsg(msgEl, "Video deleted.");
  await loadVideos();
}

function renderVideosList() {
  const listEl = document.getElementById("videos-list");
  if (!listEl) return;
  const statusFilter = document.getElementById("videos-filter-status")?.value || "";
  const search = (document.getElementById("videos-filter-search")?.value || "").trim().toLowerCase();

  const filtered = videosCache.filter((v) => {
    if (statusFilter === "published" && !v.is_published) return false;
    if (statusFilter === "draft" && v.is_published) return false;
    if (search) {
      const hay = [v.title_hi, v.title_en, v.category, v.youtube_video_id].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (videosCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No videos added yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No videos match the current filters.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (v) => `
      <div class="card-compact row-between" style="flex-wrap:wrap;">
        <div class="row">
          <img src="https://img.youtube.com/vi/${escapeAttr(v.youtube_video_id)}/hqdefault.jpg" alt="${escapeAttr(v.title_en)}" style="width:84px;height:48px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" />
          <div>
            <strong>${escapeHtml(v.title_hi)} / ${escapeHtml(v.title_en)}</strong>
            <div class="muted" style="font-size:0.85rem;">ID: ${escapeHtml(v.youtube_video_id)} · ${escapeHtml(v.category || "general")} · ${v.is_published ? "Published" : "Draft"} · #${Number(v.sort_order ?? 0)}</div>
          </div>
        </div>
        <div class="row">
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editVideo('${escapeAttr(v.id)}')">Edit</button>
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteVideo('${escapeAttr(v.id)}')">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

async function loadVideos() {
  const listEl = document.getElementById("videos-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading videos...</p>`;

  const { data, error } = await db
    .from("videos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading videos: ${escapeHtml(error.message)}</p>`;
    return;
  }

  videosCache = data || [];
  renderVideosList();
}

function resetNewsForm() {
  document.getElementById("news-form")?.reset();
  const idEl = document.getElementById("news-id");
  if (idEl) idEl.value = "";
  document.getElementById("news-published").checked = true;
  document.getElementById("news-save-btn").textContent = "Publish News";
  document.getElementById("news-cancel-btn")?.classList.add("hidden");
  updateSimpleImagePreview("", "news-img-preview");
  clearBannerMsg(document.getElementById("news-form-msg"));
}

function editNews(id) {
  const n = newsCache.find((item) => item.id === id);
  if (!n) return;
  switchAdminTab("media");
  document.getElementById("news-id").value = n.id;
  document.getElementById("news-title-hi").value = n.title_hi || "";
  document.getElementById("news-title-en").value = n.title_en || "";
  document.getElementById("news-summary-hi").value = n.summary_hi || "";
  document.getElementById("news-summary-en").value = n.summary_en || "";
  document.getElementById("news-image-url").value = n.image_url || "";
  document.getElementById("news-source-url").value = n.source_url || "";
  document.getElementById("news-state").value = n.state || "";
  document.getElementById("news-is-alert").checked = n.is_alert === true;
  document.getElementById("news-published").checked = n.is_published !== false;
  document.getElementById("news-save-btn").textContent = "Update News";
  document.getElementById("news-cancel-btn")?.classList.remove("hidden");
  updateSimpleImagePreview(n.image_url || "", "news-img-preview");
  clearBannerMsg(document.getElementById("news-form-msg"));
}

async function deleteNews(id) {
  if (!confirm("Delete this news item?")) return;
  const msgEl = document.getElementById("news-form-msg");
  const { error } = await db.from("news").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }
  if (document.getElementById("news-id")?.value === id) resetNewsForm();
  setBannerMsg(msgEl, "News item deleted.");
  await loadNews();
}

function renderNewsList() {
  const listEl = document.getElementById("news-list");
  if (!listEl) return;
  const badge = document.getElementById("news-count-badge");
  const stateFilter = (document.getElementById("news-filter-state")?.value || "").trim().toLowerCase();
  const typeFilter = document.getElementById("news-filter-type")?.value || "";
  const search = (document.getElementById("news-filter-search")?.value || "").trim().toLowerCase();
  const sortBy = document.getElementById("news-sort-by")?.value || "newest";

  let filtered = newsCache.filter((n) => {
    if (stateFilter && normalizeAdminState(n.state).toLowerCase() !== stateFilter) return false;
    if (typeFilter === "alert" && !n.is_alert) return false;
    if (typeFilter === "published" && !n.is_published) return false;
    if (typeFilter === "draft" && n.is_published) return false;
    if (search) {
      const hay = [n.title_hi, n.title_en, n.summary_hi, n.summary_en, n.state]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "state_asc") {
      return String(a.state || "ZZZ").localeCompare(String(b.state || "ZZZ")) ||
        String(b.published_at || "").localeCompare(String(a.published_at || ""));
    }
    if (sortBy === "title_asc") return String(a.title_en || "").localeCompare(String(b.title_en || ""));
    return String(b.published_at || "").localeCompare(String(a.published_at || ""));
  });

  if (badge) {
    badge.textContent = (stateFilter || typeFilter || search)
      ? `${filtered.length} of ${newsCache.length}`
      : `${newsCache.length} items`;
  }

  if (newsCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No news or alerts published yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No news items match the current filters.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (n) => `
      <div class="card-compact row-between" style="flex-wrap:wrap;">
        <div>
          <div class="row" style="flex-wrap:wrap;">
            <strong>${escapeHtml(n.title_hi)} / ${escapeHtml(n.title_en)}</strong>
            ${n.is_alert ? `<span class="badge badge-down">Pinned Alert</span>` : ""}
            ${!n.is_published ? `<span class="badge badge-accent">Draft</span>` : ""}
            <span class="badge badge-info">${escapeHtml(n.state || "All India")}</span>
          </div>
          <div class="muted" style="font-size:0.85rem; margin-top:4px;">${escapeHtml(n.summary_hi || n.summary_en || "")}</div>
        </div>
        <div class="row">
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editNews('${escapeAttr(n.id)}')">Edit</button>
          <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteNews('${escapeAttr(n.id)}')">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

async function loadNews() {
  const listEl = document.getElementById("news-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading news...</p>`;

  const { data, error } = await db
    .from("news")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading news: ${escapeHtml(error.message)}</p>`;
    return;
  }

  newsCache = data || [];
  populateAdminStateFiltersAndDatalist();
  renderNewsList();
}

function initVideosAndNewsManager() {
  const videoInput = document.getElementById("video-url-or-id");
  const videoForm = document.getElementById("video-form");
  const videoCancelBtn = document.getElementById("video-cancel-btn");
  const videoRefreshBtn = document.getElementById("video-refresh-btn");
  const newsForm = document.getElementById("news-form");
  const newsCancelBtn = document.getElementById("news-cancel-btn");
  const newsRefreshBtn = document.getElementById("news-refresh-btn");
  const newsImgInput = document.getElementById("news-image-url");

  if (videoInput) videoInput.addEventListener("input", updateVideoPreview);
  if (videoCancelBtn) videoCancelBtn.addEventListener("click", resetVideoForm);
  if (videoRefreshBtn) videoRefreshBtn.addEventListener("click", loadVideos);
  document.getElementById("videos-filter-status")?.addEventListener("change", renderVideosList);
  document.getElementById("videos-filter-search")?.addEventListener("input", renderVideosList);

  if (newsCancelBtn) newsCancelBtn.addEventListener("click", resetNewsForm);
  if (newsRefreshBtn) newsRefreshBtn.addEventListener("click", loadNews);
  if (newsImgInput) newsImgInput.addEventListener("input", () => updateSimpleImagePreview(newsImgInput.value, "news-img-preview"));
  ["news-filter-state", "news-filter-type", "news-sort-by"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", renderNewsList);
  });
  document.getElementById("news-filter-search")?.addEventListener("input", renderNewsList);

  bindCsvFileToTextarea("news-csv-file", "news-csv-text");
  document.getElementById("news-csv-template-btn")?.addEventListener("click", () => {
    downloadCsvTemplate(
      "kisang-news-template.csv",
      "title_hi,title_en,summary_hi,summary_en,state,is_alert,is_published,source_url,image_url\nरबी खाद वितरण शुरू,Rabi Fertiliser Distribution Begins,सभी समितियों पर यूरिया उपलब्ध,Urea stock available at cooperative societies,Madhya Pradesh,true,true,,\n"
    );
  });

  document.getElementById("news-csv-import-btn")?.addEventListener("click", async () => {
    const msgEl = document.getElementById("news-csv-msg");
    const btn = document.getElementById("news-csv-import-btn");
    clearBannerMsg(msgEl);
    const raw = await getCsvTextInput("news-csv-file", "news-csv-text");
    if (!raw) {
      setBannerMsg(msgEl, "Choose a CSV file or paste News CSV rows first.", true);
      return;
    }
    const rows = csvToObjects(raw);
    if (rows.length === 0) {
      setBannerMsg(msgEl, "No valid rows found in CSV.", true);
      return;
    }
    btn.disabled = true;
    let imported = 0;
    let failed = 0;
    try {
      for (const r of rows) {
        const titleEn = (r.title_en || r.title || r.title_hi || "").trim();
        const titleHi = (r.title_hi || titleEn).trim();
        if (!titleEn) {
          failed += 1;
          continue;
        }
        const payload = {
          title_hi: titleHi,
          title_en: titleEn,
          summary_hi: r.summary_hi || null,
          summary_en: r.summary_en || null,
          state: r.state ? normalizeAdminState(r.state) : null,
          is_alert: parseCsvBool(r.is_alert, false),
          is_published: parseCsvBool(r.is_published, true),
          source_url: isSafeHttpUrl(r.source_url) ? r.source_url.trim() : null,
          image_url: isSafeHttpUrl(r.image_url) ? r.image_url.trim() : null
        };
        const { error } = await db.from("news").insert(payload);
        if (error) failed += 1;
        else imported += 1;
      }
      await loadNews();
      setBannerMsg(
        msgEl,
        `Imported ${imported} news item(s)${failed ? ` (${failed} failed/skipped)` : ""}.`,
        imported === 0
      );
    } catch (err) {
      setBannerMsg(msgEl, `CSV import error: ${err?.message || "Unknown"}`, true);
    } finally {
      btn.disabled = false;
    }
  });

  if (videoForm) {
    videoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("video-form-msg");
      clearBannerMsg(msgEl);

      const ytId = extractYouTubeId(videoInput.value);
      if (!ytId) {
        setBannerMsg(msgEl, "Please enter a valid YouTube link or 11-character video ID.", true);
        return;
      }

      const id = document.getElementById("video-id")?.value || "";
      const payload = {
        youtube_video_id: ytId,
        category: document.getElementById("video-category")?.value.trim() || "general",
        sort_order: Number(document.getElementById("video-sort-order")?.value || 0) || 0,
        title_hi: document.getElementById("video-title-hi").value.trim(),
        title_en: document.getElementById("video-title-en").value.trim(),
        is_published: document.getElementById("video-published").checked
      };

      const saveBtn = document.getElementById("video-save-btn");
      saveBtn.disabled = true;
      try {
        const { error } = id
          ? await db.from("videos").update(payload).eq("id", id)
          : await db.from("videos").insert(payload);

        if (error) {
          setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
          return;
        }

        resetVideoForm();
        setBannerMsg(msgEl, id ? "Video updated!" : "Video saved!");
        await loadVideos();
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        saveBtn.disabled = false;
      }
    });
  }

  if (newsForm) {
    newsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("news-form-msg");
      clearBannerMsg(msgEl);

      const imageUrl = document.getElementById("news-image-url").value.trim();
      const sourceUrl = document.getElementById("news-source-url")?.value.trim() || "";
      if (imageUrl && !isSafeHttpUrl(imageUrl)) {
        setBannerMsg(msgEl, "Image URL must start with http:// or https://", true);
        return;
      }
      if (sourceUrl && !isSafeHttpUrl(sourceUrl)) {
        setBannerMsg(msgEl, "Source URL must start with http:// or https://", true);
        return;
      }

      const id = document.getElementById("news-id")?.value || "";
      const payload = {
        title_hi: document.getElementById("news-title-hi").value.trim(),
        title_en: document.getElementById("news-title-en").value.trim(),
        summary_hi: document.getElementById("news-summary-hi").value.trim() || null,
        summary_en: document.getElementById("news-summary-en").value.trim() || null,
        image_url: imageUrl || null,
        source_url: sourceUrl || null,
        state: document.getElementById("news-state").value.trim() ? normalizeAdminState(document.getElementById("news-state").value.trim()) : null,
        is_alert: document.getElementById("news-is-alert").checked,
        is_published: document.getElementById("news-published").checked
      };

      const saveBtn = document.getElementById("news-save-btn");
      saveBtn.disabled = true;
      try {
        const { error } = id
          ? await db.from("news").update(payload).eq("id", id)
          : await db.from("news").insert(payload);

        if (error) {
          setBannerMsg(msgEl, `Publish failed: ${error.message}`, true);
          return;
        }

        resetNewsForm();
        setBannerMsg(msgEl, id ? "News updated!" : "News published!");
        await loadNews();
      } catch (err) {
        setBannerMsg(msgEl, `Publish failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
}

// --------------------------------------------------------------------------
// Step 3.7: Coming Soon Products & Interest Summary (with Edit)
// --------------------------------------------------------------------------

function resetProductForm() {
  document.getElementById("product-form")?.reset();
  const idEl = document.getElementById("product-id");
  if (idEl) idEl.value = "";
  const orderEl = document.getElementById("product-sort-order");
  if (orderEl) orderEl.value = "0";
  document.getElementById("product-launch").value = "जल्द आ रहा है / Coming Soon";
  const statusEl = document.getElementById("product-status");
  if (statusEl) statusEl.value = "coming_soon";
  document.getElementById("product-save-btn").textContent = "Save Product";
  document.getElementById("product-cancel-btn")?.classList.add("hidden");
  updateSimpleImagePreview("", "product-img-preview");
  clearBannerMsg(document.getElementById("product-form-msg"));
}

function editProduct(id) {
  const p = productsCache.find((item) => item.id === id);
  if (!p) return;
  switchAdminTab("products");
  document.getElementById("product-id").value = p.id;
  document.getElementById("product-name-hi").value = p.name_hi || "";
  document.getElementById("product-name-en").value = p.name_en || "";
  document.getElementById("product-desc-hi").value = p.description_hi || "";
  document.getElementById("product-desc-en").value = p.description_en || "";
  document.getElementById("product-image-url").value = p.image_url || "";
  document.getElementById("product-launch").value = p.expected_launch || "जल्द आ रहा है / Coming Soon";
  document.getElementById("product-status").value = p.status || "coming_soon";
  const orderEl = document.getElementById("product-sort-order");
  if (orderEl) orderEl.value = String(p.sort_order ?? 0);
  document.getElementById("product-save-btn").textContent = "Update Product";
  document.getElementById("product-cancel-btn")?.classList.remove("hidden");
  updateSimpleImagePreview(p.image_url || "", "product-img-preview");
  clearBannerMsg(document.getElementById("product-form-msg"));
}

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  const msgEl = document.getElementById("product-form-msg");
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }
  if (document.getElementById("product-id")?.value === id) resetProductForm();
  setBannerMsg(msgEl, "Product deleted.");
  await loadProducts();
}

function renderProductsList(intWarn = "") {
  const listEl = document.getElementById("products-list");
  if (!listEl) return;
  const search = (document.getElementById("products-filter-search")?.value || "").trim().toLowerCase();
  const sortBy = document.getElementById("products-sort-by")?.value || "sort_asc";

  let filtered = productsCache.filter((p) => {
    if (!search) return true;
    const hay = [p.name_hi, p.name_en, p.description_hi, p.description_en, p.status].filter(Boolean).join(" ").toLowerCase();
    return hay.includes(search);
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "interest_desc") return (productInterestCounts[b.id] || 0) - (productInterestCounts[a.id] || 0);
    if (sortBy === "name_asc") return String(a.name_en || "").localeCompare(String(b.name_en || ""));
    return Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) ||
      String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });

  if (productsCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No products added yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = intWarn + `<p class="muted">No products match "${escapeHtml(search)}".</p>`;
    return;
  }

  listEl.innerHTML = intWarn + filtered
    .map((p) => {
      const notifyCount = productInterestCounts[p.id] || 0;
      const thumb = isSafeHttpUrl(p.image_url)
        ? `<img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(p.name_en)}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" onerror="this.style.display='none'" />`
        : `<div style="width:48px;height:48px;border-radius:8px;border:1px solid var(--border);background:var(--bg);display:flex;align-items:center;justify-content:center;font-size:1.2rem;">📦</div>`;

      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div class="row">
            ${thumb}
            <div>
              <div class="row" style="flex-wrap:wrap;">
                <strong>${escapeHtml(p.name_hi)} / ${escapeHtml(p.name_en)}</strong>
                <span class="badge ${p.status === "available" ? "badge-up" : "badge-accent"}">${escapeHtml(p.expected_launch || p.status)}</span>
                <span class="badge badge-info num">${notifyCount} Notify Me</span>
                <span class="muted" style="font-size:0.8rem;">#${Number(p.sort_order ?? 0)}</span>
              </div>
              <div class="muted" style="font-size:0.85rem; margin-top:4px;">${escapeHtml(p.description_hi || p.description_en || "")}</div>
            </div>
          </div>
          <div class="row">
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem;" onclick="editProduct('${escapeAttr(p.id)}')">Edit</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.9rem; color:var(--danger); border-color:#FECACA;" onclick="deleteProduct('${escapeAttr(p.id)}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadProducts() {
  const listEl = document.getElementById("products-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading products...</p>`;

  const [{ data: products, error }, rpcIntRes] = await Promise.all([
    db.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.rpc("get_product_interest_counts")
  ]);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading products: ${escapeHtml(error.message)}</p>`;
    return;
  }

  productsCache = products || [];
  refreshAdminSummaryBadge();

  if (productsCache.length === 0) {
    productInterestCounts = {};
    listEl.innerHTML = `<p class="muted">No products added yet.</p>`;
    return;
  }

  const countsByProduct = {};
  let intError = null;
  if (!rpcIntRes?.error && Array.isArray(rpcIntRes?.data)) {
    rpcIntRes.data.forEach((row) => {
      countsByProduct[row.product_id] = Number(row.interest_count || 0);
    });
  } else {
    const fb = await db.from("product_interest").select("product_id");
    intError = fb.error;
    if (!fb.error && Array.isArray(fb.data)) {
      fb.data.forEach((row) => {
        countsByProduct[row.product_id] = (countsByProduct[row.product_id] || 0) + 1;
      });
    }
  }
  productInterestCounts = countsByProduct;

  const intWarn = intError
    ? `<p class="badge badge-accent" style="margin-bottom:8px;">Could not load Notify Me counts: ${escapeHtml(intError.message)}</p>`
    : "";

  renderProductsList(intWarn);
}

function initProductsManager() {
  const form = document.getElementById("product-form");
  const cancelBtn = document.getElementById("product-cancel-btn");
  const refreshBtn = document.getElementById("products-refresh-btn");
  const imgInput = document.getElementById("product-image-url");
  if (!form) return;

  if (cancelBtn) cancelBtn.addEventListener("click", resetProductForm);
  if (refreshBtn) refreshBtn.addEventListener("click", loadProducts);
  if (imgInput) imgInput.addEventListener("input", () => updateSimpleImagePreview(imgInput.value, "product-img-preview"));
  document.getElementById("products-filter-search")?.addEventListener("input", () => renderProductsList());
  document.getElementById("products-sort-by")?.addEventListener("change", () => renderProductsList());

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("product-form-msg");
    clearBannerMsg(msgEl);

    const id = document.getElementById("product-id")?.value || "";
    const rawImageUrl = document.getElementById("product-image-url").value.trim();
    if (rawImageUrl && !isSafeHttpUrl(rawImageUrl)) {
      setBannerMsg(msgEl, "Image URL must start with http:// or https://", true);
      return;
    }

    const payload = {
      name_hi: document.getElementById("product-name-hi").value.trim(),
      name_en: document.getElementById("product-name-en").value.trim(),
      description_hi: document.getElementById("product-desc-hi").value.trim() || null,
      description_en: document.getElementById("product-desc-en").value.trim() || null,
      image_url: rawImageUrl || null,
      expected_launch: document.getElementById("product-launch").value.trim() || "Coming Soon",
      status: document.getElementById("product-status")?.value || "coming_soon",
      sort_order: Number(document.getElementById("product-sort-order")?.value || 0) || 0
    };

    const saveBtn = document.getElementById("product-save-btn");
    saveBtn.disabled = true;
    try {
      const { error } = id
        ? await db.from("products").update(payload).eq("id", id)
        : await db.from("products").insert(payload);

      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }

      resetProductForm();
      setBannerMsg(msgEl, id ? "Product updated!" : "Product saved!");
      await loadProducts();
    } catch (err) {
      setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      saveBtn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Step 3.8: App Settings Persistence Helpers (Chatbot, APIs & Controls)
// --------------------------------------------------------------------------

function showSchemaWarningIfNeeded(error, isRlsError = false) {
  const warnEl = document.getElementById("settings-schema-warning");
  if (!warnEl) return;

  const msg = (error?.message || "").toLowerCase();
  const isMissingTable =
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    (msg.includes("app_settings") && (msg.includes("not found") || msg.includes("does not exist")));

  if (isMissingTable) {
    appSettingsAvailable = false;
    warnEl.textContent =
      "Database notice: The `app_settings` table is not in Supabase yet. Run the updated supabase.sql in your Supabase SQL Editor so Chatbot & API settings persist.";
    warnEl.classList.remove("hidden");
  } else if (isRlsError) {
    warnEl.textContent =
      "Database RLS notice: Your account is admin, but `app_settings` is missing its admin INSERT/UPDATE RLS policies in Supabase. Re-run the `app_settings` section at the bottom of supabase.sql in your Supabase SQL Editor.";
    warnEl.classList.remove("hidden");
  }
}

async function upsertAppSetting(key, value, isPublic) {
  const { error } = await db
    .from("app_settings")
    .upsert({ key, value, is_public: isPublic }, { onConflict: "key" });

  if (error) {
    const msg = (error.message || "").toLowerCase();
    const isRls = error.code === "42501" || msg.includes("row-level security");
    if (isRls) {
      const { data: { session } } = await db.auth.getSession();
      const stillAdmin = session?.user ? await verifyAdminAccess(session.user) : false;
      if (!stillAdmin) {
        setAuthenticatedUI(null);
        setBannerMsg(
          loginError,
          "Admin session expired or lacks is_admin=true in profiles. Please sign in again.",
          true
        );
        return { error: new Error("Admin session expired. Please sign in again.") };
      }
      showSchemaWarningIfNeeded(error, true);
      return {
        error: new Error(
          "RLS policy missing on app_settings. Run the updated supabase.sql in Supabase SQL Editor."
        )
      };
    }
    showSchemaWarningIfNeeded(error);
    return { error };
  }
  appSettingsAvailable = true;
  document.getElementById("settings-schema-warning")?.classList.add("hidden");
  return { error: null };
}

async function loadAllAppSettings() {
  if (!db) return;
  const { data, error } = await db.from("app_settings").select("key, value, is_public");
  if (error) {
    appSettingsLoaded = false;
    showSchemaWarningIfNeeded(error, true);
    const chatbotMsg = document.getElementById("chatbot-form-msg");
    if (chatbotMsg) setBannerMsg(chatbotMsg, `Could not load saved settings (${error.message}). Defaults shown — avoid saving until resolved.`, true);
    populateChatbotForm(DEFAULT_CHATBOT_CFG);
    populateWeatherForm(DEFAULT_WEATHER_CFG);
    populateMandiApiForm(DEFAULT_MANDI_API_CFG);
    populateNewsApiForm(DEFAULT_NEWS_API_CFG);
    populateAppControlsForm(DEFAULT_APP_CONTROLS);
    populateUiAssetsForm({});
    return;
  }

  appSettingsAvailable = true;
  appSettingsLoaded = true;
  document.getElementById("settings-schema-warning")?.classList.add("hidden");

  const map = {};
  (data || []).forEach((row) => {
    map[row.key] = row.value || {};
  });

  promoPostersCache = Array.isArray(map.promo_posters?.posters) ? map.promo_posters.posters : [];
  notificationsCache = Array.isArray(map.broadcast_notifications?.notifications) ? map.broadcast_notifications.notifications : [];
  populateAdminStateFiltersAndDatalist();
  renderPostersList();
  renderNotificationsList();

  const chatbotCfg = {
    ...DEFAULT_CHATBOT_CFG,
    ...(map.chatbot_public || {}),
    ...(map.chatbot_secret || {})
  };
  const weatherCfg = {
    ...DEFAULT_WEATHER_CFG,
    ...(map.weather_secret || {}),
    ...(map.weather_public || {})
  };
  const mandiApiCfg = {
    ...DEFAULT_MANDI_API_CFG,
    ...(map.mandi_api_config || {})
  };
  const newsApiCfg = {
    ...DEFAULT_NEWS_API_CFG,
    ...(map.news_api_config || {})
  };
  const appControls = {
    ...DEFAULT_APP_CONTROLS,
    ...(map.app_controls || {})
  };

  populateChatbotForm(chatbotCfg);
  populateWeatherForm(weatherCfg);
  populateMandiApiForm(mandiApiCfg);
  populateNewsApiForm(newsApiCfg);
  populateAppControlsForm(appControls);
  populateUiAssetsForm(map.ui_assets || {});
}

// --------------------------------------------------------------------------
// Tab 7: AI Chatbot & Voice Assistant Manager + Live Test Runner
// --------------------------------------------------------------------------

function populateChatbotForm(cfg) {
  document.getElementById("ai-enabled").checked = cfg.enabled !== false;
  document.getElementById("ai-voice-enabled").checked = cfg.voice_enabled !== false;
  document.getElementById("ai-provider").value = cfg.provider || "built_in";
  document.getElementById("ai-model").value = cfg.model || "";
  document.getElementById("ai-endpoint").value = cfg.endpoint || "";
  document.getElementById("ai-api-key").value = cfg.api_key || "";
  document.getElementById("ai-client-direct").checked = cfg.client_direct === true;
  document.getElementById("ai-bot-name-hi").value = cfg.bot_name_hi || DEFAULT_CHATBOT_CFG.bot_name_hi;
  document.getElementById("ai-bot-name-en").value = cfg.bot_name_en || DEFAULT_CHATBOT_CFG.bot_name_en;
  document.getElementById("ai-welcome-hi").value = cfg.welcome_hi || DEFAULT_CHATBOT_CFG.welcome_hi;
  document.getElementById("ai-welcome-en").value = cfg.welcome_en || DEFAULT_CHATBOT_CFG.welcome_en;
  document.getElementById("ai-system-prompt").value = cfg.system_prompt || DEFAULT_CHATBOT_CFG.system_prompt;
  document.getElementById("ai-temperature").value = cfg.temperature ?? 0.4;
  document.getElementById("ai-history-turns").value = cfg.history_turns ?? 6;
}

function readChatbotFormValues() {
  return {
    enabled: document.getElementById("ai-enabled").checked,
    voice_enabled: document.getElementById("ai-voice-enabled").checked,
    provider: document.getElementById("ai-provider").value,
    model: document.getElementById("ai-model").value.trim(),
    endpoint: document.getElementById("ai-endpoint").value.trim(),
    api_key: document.getElementById("ai-api-key").value.trim(),
    client_direct: document.getElementById("ai-client-direct").checked,
    bot_name_hi: document.getElementById("ai-bot-name-hi").value.trim() || DEFAULT_CHATBOT_CFG.bot_name_hi,
    bot_name_en: document.getElementById("ai-bot-name-en").value.trim() || DEFAULT_CHATBOT_CFG.bot_name_en,
    welcome_hi: document.getElementById("ai-welcome-hi").value.trim() || DEFAULT_CHATBOT_CFG.welcome_hi,
    welcome_en: document.getElementById("ai-welcome-en").value.trim() || DEFAULT_CHATBOT_CFG.welcome_en,
    system_prompt: document.getElementById("ai-system-prompt").value.trim() || DEFAULT_CHATBOT_CFG.system_prompt,
    temperature: Number.isFinite(Number(document.getElementById("ai-temperature").value)) && document.getElementById("ai-temperature").value !== ""
      ? Number(document.getElementById("ai-temperature").value)
      : 0.4,
    history_turns: Number.isFinite(Number(document.getElementById("ai-history-turns").value)) && document.getElementById("ai-history-turns").value !== ""
      ? Number(document.getElementById("ai-history-turns").value)
      : 6
  };
}

async function runAdminAiTest(question, lang, locationLabel) {
  const cfg = readChatbotFormValues();
  const systemText = `${cfg.system_prompt}\nUser language: ${lang === "hi" ? "Hindi (Devanagari)" : "English"}. Location: ${locationLabel}.`;

  if (cfg.provider === "built_in") {
    const sampleMandi = mandiCache
      .slice(0, 3)
      .map((m) => `${m.crops?.name_en || "Crop"} @ ${m.mandi_name}: ₹${m.modal_price}/qtl`)
      .join("; ");
    return (
      `[Built-in Smart Context Engine]\n` +
      `Location: ${locationLabel} | Language: ${lang}\n` +
      `Active Schemes loaded: ${schemesCache.length} | Mandi entries loaded: ${mandiCache.length}` +
      (sampleMandi ? `\nLatest rates: ${sampleMandi}` : "") +
      `\nQuestion received: "${question}"`
    );
  }

  if (cfg.provider === "supabase_edge") {
    const rawModel = (cfg.model || "").trim();
    const looksLikeLlmModel = /^(gemini-|gpt-|llama|claude|mistral)/i.test(rawModel);
    const fnName = (!rawModel || looksLikeLlmModel) ? "kisan-ai" : rawModel;
    const { data, error } = await db.functions.invoke(fnName, {
      body: {
        mode: "chat",
        model: looksLikeLlmModel ? rawModel : undefined,
        question,
        lang,
        farmerName: "Kisan Preview",
        location: locationLabel,
        crops: ["Wheat", "Soybean"],
        systemPrompt: cfg.system_prompt,
        temperature: cfg.temperature,
        context: systemText,
        history: []
      }
    });
    if (error) {
      let detail = error.message || "Edge Function error";
      try {
        if (error.context && typeof error.context.text === "function") {
          const rawBody = await error.context.text();
          let parsed = null;
          try { parsed = JSON.parse(rawBody); } catch { /* ignore */ }
          const inner = parsed?.error || parsed?.message || rawBody;
          if (inner) detail = `${detail} (${error.context.status || ""}: ${String(inner).slice(0, 160)})`;
        }
      } catch { /* ignore */ }
      if (detail.includes("404") || detail.toLowerCase().includes("not found")) {
        detail += " — Make sure you created & deployed Edge Function 'kisan-ai' in Supabase Dashboard.";
      } else if (detail.includes("401")) {
        detail += " — Turn OFF 'Enforce JWT' / 'Verify JWT' for 'kisan-ai' in Supabase Edge Function settings.";
      }
      throw new Error(`Edge Function "${fnName}" error: ${detail}`);
    }
    const edgeReply = data?.reply || data?.answer || data?.message;
    if (typeof edgeReply === "string" && edgeReply.trim()) {
      return data?.modelUsed ? `[Model: ${data.modelUsed}]\n${edgeReply.trim()}` : edgeReply.trim();
    }
    throw new Error(`Edge Function "${fnName}" did not return a text reply field.`);
  }

  if (cfg.provider === "gemini") {
    if (!cfg.api_key) throw new Error("Please enter a Gemini API Key first.");
    let modelName = (cfg.model || "auto").trim();
    if (!modelName || modelName.toLowerCase() === "auto" || modelName === "kisan-ai") {
      const listRes = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cfg.api_key)}`);
      const { json: listJson } = await safeReadJson(listRes);
      const valid = (listJson?.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
        .map((m) => String(m.name || "").replace(/^models\//, ""))
        .filter((n) => /gemini/i.test(n) && /flash/i.test(n) && !/(embedding|aqa|imagen|image|veo|tts|audio|live|pro|2\.0-flash-lite-preview|1\.0|1\.5)/i.test(n));
      valid.sort((a, b) => {
        const aLite = /lite/i.test(a) ? 1 : 0;
        const bLite = /lite/i.test(b) ? 1 : 0;
        if (aLite !== bLite) return bLite - aLite;
        const va = parseFloat((a.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
        const vb = parseFloat((b.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
        return vb - va;
      });
      modelName = valid[0] || "gemini-2.5-flash-lite";
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.api_key)}`;
    const sendGeminiTest = async (useThinkingZero) => {
      const genCfg = { temperature: cfg.temperature, maxOutputTokens: 320 };
      if (useThinkingZero && /2\.5|3\./i.test(modelName)) genCfg.thinkingConfig = { thinkingBudget: 0 };
      const r = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemText }] },
          contents: [{ role: "user", parts: [{ text: question }] }],
          generationConfig: genCfg
        })
      });
      const parsed = await safeReadJson(r);
      return { res: r, ...parsed };
    };
    let attempt = await sendGeminiTest(true);
    if (!attempt.res.ok && attempt.res.status === 400 && /thinking/i.test(attempt.json?.error?.message || attempt.text || "")) {
      attempt = await sendGeminiTest(false);
    }
    if (!attempt.res.ok) throw new Error(attempt.json?.error?.message || attempt.text.slice(0, 140) || `HTTP ${attempt.res.status}`);
    const text = attempt.json?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought && typeof p.text === "string")
      ?.map((p) => p.text)
      .join("\n")
      .trim();
    if (!text) throw new Error("AI model returned an empty response.");
    return `[Model: ${modelName}]\n${text}`;
  }

  if (cfg.provider === "openai_compatible") {
    if (!cfg.api_key) throw new Error("Please enter an API Key first.");
    const endpoint = cfg.endpoint || "https://api.openai.com/v1/chat/completions";
    if (!isSafeHttpUrl(endpoint)) throw new Error("Invalid API endpoint URL.");
    const res = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.api_key}`
      },
      body: JSON.stringify({
        model: cfg.model || "gpt-4o-mini",
        temperature: cfg.temperature,
        messages: [
          { role: "system", content: systemText },
          { role: "user", content: question }
        ]
      })
    });
    const { json, text: rawText } = await safeReadJson(res);
    if (!res.ok) throw new Error(json?.error?.message || rawText.slice(0, 140) || `HTTP ${res.status}`);
    const text = json?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("API returned an empty completion.");
    return text;
  }

  if (cfg.provider === "custom_webhook") {
    if (!isSafeHttpUrl(cfg.endpoint)) throw new Error("Please enter a valid webhook URL.");
    const headers = { "Content-Type": "application/json" };
    if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
    const res = await fetchWithTimeout(cfg.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        question,
        lang,
        location: locationLabel,
        crops: ["Wheat", "Soybean"],
        context: systemText,
        history: []
      })
    });
    const { json, text: rawText } = await safeReadJson(res);
    if (!res.ok) throw new Error(json?.error || rawText.slice(0, 140) || `HTTP ${res.status}`);
    return json?.reply || json?.answer || json?.message || (json ? JSON.stringify(json) : rawText);
  }

  throw new Error("Unsupported AI provider.");
}

function initChatbotManager() {
  const form = document.getElementById("chatbot-config-form");
  const providerSelect = document.getElementById("ai-provider");
  const modelInput = document.getElementById("ai-model");
  const keyToggle = document.getElementById("ai-key-toggle");
  const keyInput = document.getElementById("ai-api-key");
  const testForm = document.getElementById("ai-test-form");

  if (providerSelect && modelInput) {
    providerSelect.addEventListener("change", () => {
      const val = providerSelect.value;
      const curModel = modelInput.value.trim();
      if (val === "supabase_edge" && (!curModel || /^(gemini-|gpt-|llama|claude)/i.test(curModel))) {
        modelInput.value = "kisan-ai";
      } else if (val === "gemini" && (!curModel || curModel === "kisan-ai")) {
        modelInput.value = "gemini-2.5-flash-lite";
      }
    });
  }

  if (keyToggle && keyInput) {
    keyToggle.addEventListener("click", () => {
      const isHidden = keyInput.type === "password";
      keyInput.type = isHidden ? "text" : "password";
      keyToggle.textContent = isHidden ? "Hide" : "Show";
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("chatbot-form-msg");
      clearBannerMsg(msgEl);

      const cfg = readChatbotFormValues();
      if (cfg.endpoint && !isSafeHttpUrl(cfg.endpoint)) {
        setBannerMsg(msgEl, "API Endpoint must be a valid http:// or https:// URL.", true);
        return;
      }

      const saveBtn = document.getElementById("chatbot-save-btn");
      saveBtn.disabled = true;
      try {
        const allowDirect = cfg.client_direct && ["gemini", "openai_compatible", "custom_webhook"].includes(cfg.provider);
        const publicPayload = {
          enabled: cfg.enabled,
          voice_enabled: cfg.voice_enabled,
          provider: allowDirect || cfg.provider === "supabase_edge" ? cfg.provider : "built_in",
          model: cfg.model,
          endpoint: allowDirect ? cfg.endpoint : "",
          api_key: allowDirect ? cfg.api_key : "",
          client_direct: allowDirect,
          bot_name_hi: cfg.bot_name_hi,
          bot_name_en: cfg.bot_name_en,
          welcome_hi: cfg.welcome_hi,
          welcome_en: cfg.welcome_en,
          system_prompt: (allowDirect || cfg.provider === "supabase_edge") ? cfg.system_prompt : "",
          temperature: cfg.temperature,
          history_turns: cfg.history_turns
        };

        const secretPayload = {
          provider: cfg.provider,
          endpoint: cfg.endpoint,
          api_key: cfg.api_key,
          system_prompt: cfg.system_prompt,
          client_direct: cfg.client_direct
        };

        const [pubRes, secRes] = await Promise.all([
          upsertAppSetting("chatbot_public", publicPayload, true),
          upsertAppSetting("chatbot_secret", secretPayload, false)
        ]);

        if (pubRes.error || secRes.error) {
          setBannerMsg(
            msgEl,
            `Save failed: ${(pubRes.error || secRes.error).message}`,
            true
          );
          return;
        }

        const statusNotice = allowDirect
          ? "AI Chatbot settings saved (browser-direct API active for farmers)."
          : cfg.provider === "supabase_edge"
          ? "AI Chatbot settings saved (Supabase Edge Function active for farmers)."
          : ["gemini", "openai_compatible", "custom_webhook"].includes(cfg.provider)
          ? "Saved admin-only key (direct browser calls disabled — Farmer App uses Edge/Built-in engine)."
          : "AI Chatbot settings saved (Built-in engine active for farmers).";
        setBannerMsg(msgEl, statusNotice, false);
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        saveBtn.disabled = false;
      }
    });
  }

  if (testForm) {
    testForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const outEl = document.getElementById("ai-test-output");
      const btn = document.getElementById("ai-test-btn");
      const q = document.getElementById("ai-test-input").value.trim();
      const lang = document.getElementById("ai-test-lang").value;
      const loc = document.getElementById("ai-test-location").value.trim() || "Indore, MP";
      if (!q || !outEl) return;

      btn.disabled = true;
      btn.textContent = "Testing...";
      outEl.classList.remove("hidden");
      outEl.textContent = "Sending request...";

      try {
        const reply = await runAdminAiTest(q, lang, loc);
        outEl.style.borderColor = "var(--success)";
        outEl.textContent = reply;
      } catch (err) {
        outEl.style.borderColor = "var(--danger)";
        outEl.textContent = `Test failed: ${err.message}`;
      } finally {
        btn.disabled = false;
        btn.textContent = "Run AI Test";
      }
    });
  }
}

// --------------------------------------------------------------------------
// Tab 8: External APIs (Weather, Mandi Sync, News Feed), Controls & Diagnostics
// --------------------------------------------------------------------------

function populateWeatherForm(cfg) {
  document.getElementById("weather-provider").value = cfg.provider || "open_meteo";
  document.getElementById("weather-api-key").value = cfg.api_key || "";
  document.getElementById("weather-default-label").value = cfg.default_label || "Indore, MP";
  document.getElementById("weather-spray-wind").value = cfg.spray_wind_kmh ?? 18;
  document.getElementById("weather-default-lat").value = cfg.default_lat ?? 22.7196;
  document.getElementById("weather-default-lng").value = cfg.default_lng ?? 75.8577;
}

function readWeatherForm() {
  return {
    provider: document.getElementById("weather-provider").value,
    api_key: document.getElementById("weather-api-key").value.trim(),
    default_label: document.getElementById("weather-default-label").value.trim() || "Indore, MP",
    spray_wind_kmh: Number(document.getElementById("weather-spray-wind").value || 18),
    default_lat: Number(document.getElementById("weather-default-lat").value || 22.7196),
    default_lng: Number(document.getElementById("weather-default-lng").value || 75.8577)
  };
}

async function testWeatherProvider(cfg) {
  const lat = cfg.default_lat;
  const lng = cfg.default_lng;

  if (cfg.provider === "openweathermap") {
    if (!cfg.api_key) throw new Error("OpenWeatherMap API key is required.");
    const res = await fetchWithTimeout(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${encodeURIComponent(cfg.api_key)}&units=metric`
    );
    const { json, text } = await safeReadJson(res);
    if (!res.ok) throw new Error(json?.message || text.slice(0, 120) || `HTTP ${res.status}`);
    const windKmh = Math.round((Number(json?.wind?.speed || 0)) * 3.6);
    return `OpenWeatherMap OK — ${json?.name || cfg.default_label}: ${Math.round(json?.main?.temp ?? 0)}°C, Wind ${windKmh} km/h`;
  }

  if (cfg.provider === "weatherapi") {
    if (!cfg.api_key) throw new Error("WeatherAPI key is required.");
    const res = await fetchWithTimeout(
      `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(cfg.api_key)}&q=${lat},${lng}&days=1`
    );
    const { json, text } = await safeReadJson(res);
    if (!res.ok) throw new Error(json?.error?.message || text.slice(0, 120) || `HTTP ${res.status}`);
    return `WeatherAPI OK — ${json?.location?.name || cfg.default_label}: ${json?.current?.temp_c}°C, Wind ${json?.current?.wind_kph} km/h`;
  }

  const res = await fetchWithTimeout(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,wind_speed_10m&forecast_days=1&timezone=auto`
  );
  const { json, text } = await safeReadJson(res);
  if (!res.ok) throw new Error(text.slice(0, 120) || `HTTP ${res.status}`);
  return `Open-Meteo OK — ${cfg.default_label}: ${json?.current?.temperature_2m}°C, Wind ${json?.current?.wind_speed_10m} km/h`;
}

function populateMandiApiForm(cfg) {
  document.getElementById("mandi-api-provider").value = cfg.provider || "datagovin";
  document.getElementById("mandi-api-resource").value = cfg.resource || DEFAULT_MANDI_API_CFG.resource;
  document.getElementById("mandi-api-key").value = cfg.api_key || "";
  document.getElementById("mandi-api-limit").value = cfg.limit ?? 20;
  document.getElementById("mandi-api-state").value = cfg.state || "";
  document.getElementById("mandi-api-commodity").value = cfg.commodity || "";
  const liveCheckbox = document.getElementById("mandi-api-live-app");
  if (liveCheckbox) liveCheckbox.checked = cfg.live_in_app !== false;
}

function readMandiApiForm() {
  return {
    provider: document.getElementById("mandi-api-provider").value,
    resource: document.getElementById("mandi-api-resource").value.trim(),
    api_key: document.getElementById("mandi-api-key").value.trim(),
    limit: Math.min(200, Math.max(1, Number(document.getElementById("mandi-api-limit").value || 20))),
    state: document.getElementById("mandi-api-state").value.trim(),
    commodity: document.getElementById("mandi-api-commodity").value.trim(),
    live_in_app: document.getElementById("mandi-api-live-app")?.checked !== false
  };
}

function pickMandiField(obj, keys) {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== "") {
      return obj[k];
    }
  }
  return "";
}

function parseApiDateToIso(rawDate) {
  if (!rawDate) return todayIsoDate();
  const s = String(rawDate).trim();
  const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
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
  return todayIsoDate();
}

function matchCropIdByName(commodityName) {
  const target = (commodityName || "").trim().toLowerCase();
  if (!target) return null;
  const exact = cropsCache.find(
    (c) => c.name_en.toLowerCase() === target || c.name_hi.toLowerCase() === target
  );
  return exact ? exact.id : null;
}

async function fetchExternalMandiRecords() {
  const cfg = readMandiApiForm();
  let url = "";
  const headers = {};

  if (cfg.provider === "datagovin") {
    if (!cfg.resource) throw new Error("Please enter a data.gov.in Resource ID.");
    if (!cfg.api_key) throw new Error("Please enter your data.gov.in API Key.");
    const params = new URLSearchParams({
      "api-key": cfg.api_key,
      format: "json",
      limit: String(cfg.limit)
    });
    if (cfg.state) params.set("filters[state]", cfg.state);
    if (cfg.commodity) params.set("filters[commodity]", cfg.commodity);
    url = `https://api.data.gov.in/resource/${encodeURIComponent(cfg.resource)}?${params.toString()}`;
  } else {
    if (!isSafeHttpUrl(cfg.resource)) throw new Error("Please enter a valid Custom JSON Feed URL.");
    url = cfg.resource;
    if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
  }

  const res = await fetchWithTimeout(url, { headers });
  const { json, text } = await safeReadJson(res);
  if (!res.ok) throw new Error(json?.message || json?.error || text.slice(0, 140) || `HTTP ${res.status}`);
  if (!json) throw new Error("Mandi API did not return valid JSON.");

  const rows = Array.isArray(json)
    ? json
    : Array.isArray(json.records)
    ? json.records
    : Array.isArray(json.data)
    ? json.data
    : [];

  return rows.slice(0, cfg.limit).map((r) => {
    const commodity = pickMandiField(r, ["commodity", "Commodity", "crop", "crop_name"]) || "Crop";
    const modal = parseNumericPrice(pickMandiField(r, ["modal_price", "Modal_Price", "modal_x0020_price", "modal"]), 0);
    const minP = Math.min(modal, parseNumericPrice(pickMandiField(r, ["min_price", "Min_Price", "min_x0020_price", "min"]), modal));
    const maxP = Math.max(modal, parseNumericPrice(pickMandiField(r, ["max_price", "Max_Price", "max_x0020_price", "max"]), modal));
    const market = pickMandiField(r, ["market", "Market", "mandi_name", "mandi"]) || "Mandi";
    const district = pickMandiField(r, ["district", "District"]) || "Unknown";
    const state = pickMandiField(r, ["state", "State"]) || cfg.state || "India";
    const variety = pickMandiField(r, ["variety", "Variety"]);
    const arrivalDate = pickMandiField(r, ["arrival_date", "Arrival_Date", "price_date", "date"]);

    return {
      commodity: String(commodity).trim(),
      crop_id: matchCropIdByName(commodity),
      mandi_name: String(market).trim(),
      district: String(district).trim(),
      state: String(state).trim(),
      variety: variety ? String(variety).trim() : null,
      min_price: minP,
      max_price: maxP,
      modal_price: modal,
      price_diff: parseNumericPrice(r.price_diff, 0),
      price_date: parseApiDateToIso(arrivalDate)
    };
  });
}

function renderMandiPreviewList(records) {
  const listEl = document.getElementById("mandi-api-preview-list");
  if (!listEl) return;
  if (!records || records.length === 0) {
    listEl.innerHTML = `<p class="muted">No matching mandi records returned.</p>`;
    listEl.classList.remove("hidden");
    return;
  }

  listEl.classList.remove("hidden");
  listEl.innerHTML = records
    .map(
      (r) => `
      <div class="card-compact" style="background:var(--surface);">
        <div class="row-between" style="flex-wrap:wrap;">
          <strong>${escapeHtml(r.commodity)} ${r.variety ? `(${escapeHtml(r.variety)})` : ""}</strong>
          <span class="badge badge-accent num">Modal ₹${r.modal_price}</span>
        </div>
        <div class="muted" style="font-size:0.85rem;">
          ${escapeHtml(r.mandi_name)} (${escapeHtml(r.district)}, ${escapeHtml(r.state)}) · Min ₹${r.min_price} – Max ₹${r.max_price} · ${escapeHtml(r.price_date)}
          ${r.crop_id ? " · Matched Crop ✓" : " · Unmatched Crop (will save without crop photo)"}
        </div>
      </div>
    `
    )
    .join("");
}

function populateNewsApiForm(cfg) {
  document.getElementById("news-api-url").value = cfg.url || "";
  document.getElementById("news-api-default-state").value = cfg.default_state || "";
}

function populateAppControlsForm(cfg) {
  document.getElementById("support-phone").value = cfg.support_phone || "";
  document.getElementById("support-whatsapp").value = cfg.support_whatsapp || "";
  document.getElementById("flag-videos").checked = cfg.show_videos !== false;
  document.getElementById("flag-products").checked = cfg.show_products !== false;
  document.getElementById("flag-eligibility").checked = cfg.show_eligibility !== false;
  document.getElementById("flag-whatsapp").checked = cfg.show_whatsapp_share !== false;
  document.getElementById("flag-maintenance").checked = cfg.maintenance_mode === true;
  document.getElementById("maintenance-msg-hi").value = cfg.maintenance_msg_hi || "";
  document.getElementById("maintenance-msg-en").value = cfg.maintenance_msg_en || "";
  const otpProvEl = document.getElementById("otp-provider");
  const widgetEl = document.getElementById("msg91-widget-id");
  const tokenEl = document.getElementById("msg91-token-auth");
  if (otpProvEl) otpProvEl.value = cfg.otp_provider || DEFAULT_APP_CONTROLS.otp_provider;
  if (widgetEl) widgetEl.value = cfg.msg91_widget_id || DEFAULT_APP_CONTROLS.msg91_widget_id;
  if (tokenEl) tokenEl.value = cfg.msg91_token_auth || DEFAULT_APP_CONTROLS.msg91_token_auth;
}

async function runSystemDiagnostics() {
  const outEl = document.getElementById("diagnostics-results");
  if (!outEl || !db) return;
  outEl.innerHTML = `<p class="muted">Running diagnostics...</p>`;

  const tables = [
    "profiles",
    "crops",
    "mandi_prices",
    "schemes",
    "scheme_links",
    "videos",
    "news",
    "products",
    "product_interest",
    "app_settings",
    "ai_crop_insights_cache",
    "ai_daily_usage"
  ];

  const tableChecks = await Promise.all(
    tables.map(async (tbl) => {
      const { count, error } = await db.from(tbl).select("*", { count: "exact", head: true });
      return { tbl, ok: !error, count: count ?? 0, error: error?.message };
    })
  );

  const rpcCheck = await db.rpc("get_product_interest_counts");
  const authCheck = await db.auth.getSession();
  let weatherStatus = "";
  let weatherOk = false;
  try {
    weatherStatus = await testWeatherProvider(readWeatherForm());
    weatherOk = true;
  } catch (err) {
    weatherStatus = `Failed: ${err.message}`;
  }

  outEl.innerHTML =
    tableChecks
      .map(
        (c) => `
      <div class="row-between card-compact" style="background:var(--surface);">
        <strong>Table: <code>${escapeHtml(c.tbl)}</code></strong>
        <span class="badge ${c.ok ? "badge-up" : "badge-down"}">${c.ok ? `OK (${c.count} rows)` : `Error: ${escapeHtml(c.error)}`}</span>
      </div>
    `
      )
      .join("") +
    `
      <div class="row-between card-compact" style="background:var(--surface);">
        <strong>RPC: <code>get_product_interest_counts</code></strong>
        <span class="badge ${!rpcCheck.error ? "badge-up" : "badge-down"}">${!rpcCheck.error ? "OK" : escapeHtml(rpcCheck.error.message)}</span>
      </div>
      <div class="row-between card-compact" style="background:var(--surface);">
        <strong>Auth &amp; Phone OTP Session API</strong>
        <span class="badge ${!authCheck.error ? "badge-up" : "badge-down"}">${!authCheck.error ? "OK (Enable Phone SMS provider in Supabase Dashboard)" : escapeHtml(authCheck.error.message)}</span>
      </div>
      <div class="row-between card-compact" style="background:var(--surface);">
        <strong>Push Notifications Store</strong>
        <span class="badge badge-up">${notificationsCache.filter((n) => n?.is_active !== false).length} active alert(s)</span>
      </div>
      <div class="row-between card-compact" style="background:var(--surface);">
        <strong>Weather API</strong>
        <span class="badge ${weatherOk ? "badge-up" : "badge-down"}">${escapeHtml(weatherStatus)}</span>
      </div>
    `;
}

async function toggleProfileAdmin(userId, nextAdminState) {
  if (currentAdminUser && userId === currentAdminUser.id && !nextAdminState) {
    alert("You cannot remove admin privileges from your own active account.");
    return;
  }
  const promptText = nextAdminState
    ? "Grant Admin privileges to this user? They will be able to edit all app settings and content."
    : "Revoke Admin privileges from this user?";
  if (!confirm(promptText)) return;
  const { error } = await db
    .from("profiles")
    .update({ is_admin: nextAdminState })
    .eq("id", userId);
  if (error) {
    alert(`Failed to update admin role: ${error.message}`);
    return;
  }
  await loadAdminProfiles();
}

function renderProfilesList() {
  const listEl = document.getElementById("admin-profiles-list");
  if (!listEl) return;
  const badge = document.getElementById("profiles-count-badge");
  const stateFilter = (document.getElementById("profiles-filter-state")?.value || "").trim().toLowerCase();
  const roleFilter = document.getElementById("profiles-filter-role")?.value || "";
  const search = (document.getElementById("profiles-filter-search")?.value || "").trim().toLowerCase();

  const filtered = profilesCache.filter((p) => {
    if (stateFilter && normalizeAdminState(p.state).toLowerCase() !== stateFilter) return false;
    if (roleFilter === "admin" && !p.is_admin) return false;
    if (roleFilter === "farmer" && p.is_admin) return false;
    if (search) {
      const hay = [p.full_name, p.phone, p.district, p.state, ...(p.primary_crops || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (badge) {
    badge.textContent = (stateFilter || roleFilter || search)
      ? `${filtered.length} of ${profilesCache.length}`
      : `${profilesCache.length} profiles`;
  }

  if (profilesCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No user profiles registered yet.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No profiles match the current filters.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((p) => {
      const loc = [p.district, p.state].filter(Boolean).join(", ") || "Location not set";
      const crops = Array.isArray(p.primary_crops) && p.primary_crops.length > 0
        ? p.primary_crops.join(", ")
        : "No crops selected";
      const isSelf = currentAdminUser?.id === p.id;
      return `
        <div class="card-compact row-between" style="background:var(--surface); flex-wrap:wrap;">
          <div>
            <div class="row" style="flex-wrap:wrap;">
              <strong>${escapeHtml(p.full_name || p.phone || "Farmer")}</strong>
              <span class="badge ${p.is_admin ? "badge-up" : "badge-info"}">${p.is_admin ? "Admin" : "Farmer"}</span>
              ${isSelf ? `<span class="badge badge-accent">You</span>` : ""}
            </div>
            <div class="muted" style="font-size:0.85rem; margin-top:4px;">
              ${escapeHtml(p.phone || p.id.slice(0, 8))} · ${escapeHtml(loc)} · Crops: ${escapeHtml(crops)}
            </div>
          </div>
          ${
            isSelf
              ? ""
              : `<button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.85rem;" onclick="toggleProfileAdmin('${escapeAttr(p.id)}', ${p.is_admin ? "false" : "true"})">${p.is_admin ? "Revoke Admin" : "Make Admin"}</button>`
          }
        </div>
      `;
    })
    .join("");
}

async function loadAdminProfiles() {
  const listEl = document.getElementById("admin-profiles-list");
  if (!listEl || !db) return;
  listEl.innerHTML = `<p class="muted">Loading user profiles...</p>`;

  const { data, error } = await db
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading profiles: ${escapeHtml(error.message)}</p>`;
    return;
  }

  profilesCache = data || [];
  populateAdminStateFiltersAndDatalist();
  renderProfilesList();
}

function initApisAndSystemManager() {
  const weatherForm = document.getElementById("weather-api-form");
  const weatherTestBtn = document.getElementById("weather-test-btn");
  const mandiApiForm = document.getElementById("mandi-api-form");
  const mandiPreviewBtn = document.getElementById("mandi-api-preview-btn");
  const mandiImportBtn = document.getElementById("mandi-api-import-btn");
  const newsApiForm = document.getElementById("news-api-form");
  const newsImportBtn = document.getElementById("news-api-import-btn");
  const controlsForm = document.getElementById("app-controls-form");
  const diagBtn = document.getElementById("run-diagnostics-btn");
  const profilesRefreshBtn = document.getElementById("profiles-refresh-btn");
  ["profiles-filter-state", "profiles-filter-role"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", renderProfilesList);
  });
  document.getElementById("profiles-filter-search")?.addEventListener("input", renderProfilesList);

  if (weatherForm) {
    weatherForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("weather-api-msg");
      clearBannerMsg(msgEl);
      const cfg = readWeatherForm();
      const pubWeather = cfg.provider === "open_meteo" ? { ...cfg, api_key: "" } : cfg;
      const btn = document.getElementById("weather-api-save-btn");
      btn.disabled = true;
      try {
        const [pubRes, secRes] = await Promise.all([
          upsertAppSetting("weather_public", pubWeather, true),
          upsertAppSetting("weather_secret", { provider: cfg.provider, api_key: cfg.api_key }, false)
        ]);
        if (pubRes.error || secRes.error) {
          setBannerMsg(msgEl, `Save failed: ${(pubRes.error || secRes.error).message}`, true);
          return;
        }
        setBannerMsg(msgEl, "Weather API settings saved!");
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  if (weatherTestBtn) {
    weatherTestBtn.addEventListener("click", async () => {
      const msgEl = document.getElementById("weather-api-msg");
      clearBannerMsg(msgEl);
      weatherTestBtn.disabled = true;
      try {
        const result = await testWeatherProvider(readWeatherForm());
        setBannerMsg(msgEl, result);
      } catch (err) {
        setBannerMsg(msgEl, `Weather test failed: ${err.message}`, true);
      } finally {
        weatherTestBtn.disabled = false;
      }
    });
  }

  if (mandiApiForm) {
    mandiApiForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("mandi-api-msg");
      clearBannerMsg(msgEl);
      const cfg = readMandiApiForm();
      if (cfg.provider === "custom_json" && cfg.resource && !isSafeHttpUrl(cfg.resource)) {
        setBannerMsg(msgEl, "Custom JSON Feed URL must start with http:// or https://", true);
        return;
      }

      const btn = document.getElementById("mandi-api-save-btn");
      btn.disabled = true;
      try {
        const allowLive = cfg.live_in_app && Boolean(cfg.resource) && (cfg.provider === "custom_json" || Boolean(cfg.api_key));
        const publicPayload = allowLive
          ? {
              enabled: true,
              provider: cfg.provider,
              resource: cfg.resource,
              api_key: cfg.api_key,
              limit: cfg.limit,
              state: cfg.state,
              commodity: cfg.commodity
            }
          : { enabled: false };

        const [privRes, pubRes] = await Promise.all([
          upsertAppSetting("mandi_api_config", cfg, false),
          upsertAppSetting("mandi_api_public", publicPayload, true)
        ]);

        if (privRes.error || pubRes.error) {
          setBannerMsg(msgEl, `Save failed: ${(privRes.error || pubRes.error).message}`, true);
          return;
        }

        setBannerMsg(
          msgEl,
          allowLive
            ? "Mandi API saved! Farmer app (index.html) will now auto-fetch live Mandi Bhav."
            : "Mandi API config saved (admin-only manual import mode)."
        );
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  if (mandiPreviewBtn) {
    mandiPreviewBtn.addEventListener("click", async () => {
      const msgEl = document.getElementById("mandi-api-msg");
      clearBannerMsg(msgEl);
      mandiPreviewBtn.disabled = true;
      try {
        mandiPreviewRecords = await fetchExternalMandiRecords();
        renderMandiPreviewList(mandiPreviewRecords);
        setBannerMsg(msgEl, `Fetched ${mandiPreviewRecords.length} record(s). Review below or click Import.`);
      } catch (err) {
        setBannerMsg(msgEl, `Fetch failed: ${err.message}`, true);
      } finally {
        mandiPreviewBtn.disabled = false;
      }
    });
  }

  if (mandiApiForm) {
    mandiApiForm.addEventListener("input", () => {
      mandiPreviewRecords = [];
    });
  }

  if (mandiImportBtn) {
    mandiImportBtn.addEventListener("click", async () => {
      const msgEl = document.getElementById("mandi-api-msg");
      clearBannerMsg(msgEl);
      mandiImportBtn.disabled = true;
      try {
        if (mandiPreviewRecords.length === 0) {
          mandiPreviewRecords = await fetchExternalMandiRecords();
          renderMandiPreviewList(mandiPreviewRecords);
        }
        if (mandiPreviewRecords.length === 0) {
          setBannerMsg(msgEl, "No records to import.", true);
          return;
        }

        const uniqueDates = Array.from(new Set(mandiPreviewRecords.map((r) => r.price_date).filter(Boolean)));
        let dbExisting = mandiCache;
        if (uniqueDates.length > 0) {
          const { data: dateRows } = await db
            .from("mandi_prices")
            .select("mandi_name, variety, price_date")
            .in("price_date", uniqueDates);
          if (Array.isArray(dateRows)) dbExisting = dateRows;
        }

        const normVarietyKey = (v) => {
          const s = String(v || "").trim();
          const m = s.match(/^[^()]+\(([^()]+)\)$/);
          return (m ? m[1] : s).trim().toLowerCase();
        };
        const cropNameById = new Map(cropsCache.map((c) => [c.id, (c.name_en || "").toLowerCase()]));

        const existingKeys = new Set(
          dbExisting.map((r) => {
            const cName = cropNameById.get(r.crop_id) || String(r.variety || "").split("(")[0].trim().toLowerCase();
            return `${(r.mandi_name || "").toLowerCase()}|${cName}|${normVarietyKey(r.variety)}|${r.price_date || ""}`;
          })
        );

        const candidates = mandiPreviewRecords.map((r) => ({
          crop_id: r.crop_id,
          mandi_name: r.mandi_name,
          district: r.district,
          state: r.state,
          variety: r.variety ? `${r.commodity} (${r.variety})` : r.commodity,
          min_price: r.min_price,
          max_price: r.max_price,
          modal_price: r.modal_price,
          price_diff: r.price_diff,
          price_date: r.price_date,
          _commodityKey: (r.commodity || "").toLowerCase()
        }));

        const batchSeen = new Set();
        const insertPayload = candidates
          .filter((r) => {
            const k = `${r.mandi_name.toLowerCase()}|${r._commodityKey}|${normVarietyKey(r.variety)}|${r.price_date}`;
            if (existingKeys.has(k) || batchSeen.has(k)) return false;
            batchSeen.add(k);
            return true;
          })
          .map(({ _commodityKey, ...cleanRow }) => cleanRow);

        if (insertPayload.length === 0) {
          mandiPreviewRecords = [];
          setBannerMsg(msgEl, "All fetched mandi records are already present for this date.");
          return;
        }

        const { error } = await db.from("mandi_prices").insert(insertPayload);
        if (error) throw new Error(error.message);

        mandiPreviewRecords = [];
        setBannerMsg(msgEl, `Imported ${insertPayload.length} new mandi rate(s) into Supabase!`);
        await loadMandiPrices();
      } catch (err) {
        setBannerMsg(msgEl, `Import failed: ${err.message}`, true);
      } finally {
        mandiImportBtn.disabled = false;
      }
    });
  }

  if (newsApiForm) {
    newsApiForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("news-api-msg");
      clearBannerMsg(msgEl);
      const url = document.getElementById("news-api-url").value.trim();
      if (url && !isSafeHttpUrl(url)) {
        setBannerMsg(msgEl, "News Feed URL must start with http:// or https://", true);
        return;
      }
      const btn = document.getElementById("news-api-save-btn");
      btn.disabled = true;
      const { error } = await upsertAppSetting(
        "news_api_config",
        {
          url,
          default_state: document.getElementById("news-api-default-state").value.trim()
        },
        false
      );
      btn.disabled = false;
      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }
      setBannerMsg(msgEl, "News feed config saved!");
    });
  }

  document.querySelectorAll("[data-news-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetUrl = btn.getAttribute("data-news-preset") || "";
      const urlInput = document.getElementById("news-api-url");
      if (urlInput && presetUrl) {
        urlInput.value = presetUrl;
        setBannerMsg(document.getElementById("news-api-msg"), `Selected preset: ${btn.textContent}. Click "Fetch & Import Latest" to import.`);
      }
    });
  });

  if (newsImportBtn) {
    newsImportBtn.addEventListener("click", async () => {
      const msgEl = document.getElementById("news-api-msg");
      clearBannerMsg(msgEl);
      const feedUrl = document.getElementById("news-api-url").value.trim();
      const defaultState = document.getElementById("news-api-default-state").value.trim() || null;
      if (!isSafeHttpUrl(feedUrl)) {
        setBannerMsg(msgEl, "Please enter a valid http:// or https:// News Feed URL.", true);
        return;
      }

      const parseRssXmlItems = (xmlText) => {
        const trimmed = xmlText.trim();
        if (/^<!DOCTYPE\s+html|^<html\b/i.test(trimmed)) {
          throw new Error("Feed host returned an HTML error page instead of RSS XML.");
        }
        const doc = new DOMParser().parseFromString(xmlText, "text/xml");
        if (doc.querySelector("parsererror")) {
          throw new Error("Could not parse RSS/Atom XML response.");
        }
        const findByLocalName = (root, nameList) => {
          const targets = nameList.map((n) => n.toLowerCase());
          return Array.from(root.getElementsByTagName("*")).filter((el) => targets.includes((el.localName || el.nodeName || "").toLowerCase()));
        };
        const nodes = findByLocalName(doc, ["item", "entry"]);
        return nodes.map((node) => {
          const linkEls = findByLocalName(node, ["link"]);
          const altLinkEl = linkEls.find((l) => l.getAttribute("rel") === "alternate") || linkEls.find((l) => l.getAttribute("href")) || linkEls[0];
          const altLink = (altLinkEl?.getAttribute("href") || altLinkEl?.textContent || "").trim();
          const descEl = findByLocalName(node, ["description", "summary", "content"])[0];
          const descRaw = descEl?.textContent || "";
          const descImgMatch = descRaw.match(/<img[^>]+src=["']([^"']+)["']/i);
          const mediaThumb = findByLocalName(node, ["enclosure", "content", "thumbnail"])
            .map((el) => el.getAttribute("url") || "")
            .find((u) => Boolean(u));
          const thumb = mediaThumb || (descImgMatch ? descImgMatch[1] : "") || "";
          const titleEl = findByLocalName(node, ["title"])[0];
          return {
            title: titleEl?.textContent || "",
            description: descRaw,
            link: altLink,
            thumbnail: thumb
          };
        });
      };

      newsImportBtn.disabled = true;
      try {
        let res = await fetchWithTimeout(feedUrl, {}, 15000);
        let rawText = await res.text();
        let rawItems = [];
        let rateLimitedRss2Json = false;

        if (rawText.trim().startsWith("<")) {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          rawItems = parseRssXmlItems(rawText);
        } else {
          let json = null;
          try { json = JSON.parse(rawText); } catch { /* ignore */ }
          if (!res.ok || json?.status === "error") {
            const errText = json?.message || json?.error || rawText.slice(0, 120) || `HTTP ${res.status}`;
            if (res.status === 429 || String(errText).toLowerCase().includes("rate limit")) {
              rateLimitedRss2Json = true;
            } else {
              throw new Error(errText);
            }
          } else if (!json) {
            throw new Error("Feed returned non-JSON, non-XML response.");
          } else {
            rawItems = Array.isArray(json)
              ? json
              : Array.isArray(json.items)
              ? json.items
              : Array.isArray(json.articles)
              ? json.articles
              : Array.isArray(json.results)
              ? json.results
              : [];
          }
        }

        // Automatic fallback to raw XML via AllOrigins proxy when rss2json rate-limits
        if (rateLimitedRss2Json) {
          let originalRss = "";
          try {
            const u = new URL(feedUrl);
            if (u.hostname.includes("rss2json.com")) {
              originalRss = u.searchParams.get("rss_url") || "";
            }
          } catch { /* ignore */ }

          if (originalRss && isSafeHttpUrl(originalRss)) {
            const fallbackUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(originalRss)}`;
            res = await fetchWithTimeout(fallbackUrl, {}, 15000);
            rawText = await res.text();
            if (!res.ok) throw new Error(`Fallback proxy failed (HTTP ${res.status})`);
            rawItems = parseRssXmlItems(rawText);
          } else {
            throw new Error("The feed host is rate limiting requests. Try pasting the direct RSS XML URL or waiting a minute.");
          }
        }

        // Deduplicate against latest 100 rows in DB instead of 30-row UI cache
        const { data: recentDbNews } = await db
          .from("news")
          .select("source_url, title_en, title_hi")
          .order("published_at", { ascending: false })
          .limit(100);

        const existingKeys = new Set(
          (recentDbNews || newsCache)
            .flatMap((n) => [
              (n.source_url || "").trim().toLowerCase(),
              (n.title_en || n.title_hi || "").trim().toLowerCase()
            ])
            .filter(Boolean)
        );

        const seenBatch = new Set();
        const rows = rawItems
          .map((item) => {
            const title = decodeHtmlEntities(String(item.title || "Agri Update"))
              .replace(/\s+/g, " ")
              .trim();
            const descDecoded = decodeHtmlEntities(String(item.description || item.summary || ""));
            const desc = descDecoded
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 260);
            const link = (item.link || item.url || "").trim();
            const img = item.thumbnail || item.enclosure?.link || item.urlToImage || item.image || item.image_url || "";
            return {
              title_hi: title,
              title_en: title,
              summary_hi: desc || null,
              summary_en: desc || null,
              source_url: isSafeHttpUrl(link) ? link : null,
              image_url: isSafeHttpUrl(img) ? img : null,
              state: defaultState,
              is_alert: false,
              is_published: true
            };
          })
          .filter((r) => {
            const uKey = (r.source_url || "").toLowerCase();
            const tKey = r.title_en.toLowerCase();
            if ((uKey && (existingKeys.has(uKey) || seenBatch.has(uKey))) || existingKeys.has(tKey) || seenBatch.has(tKey)) {
              return false;
            }
            if (uKey) seenBatch.add(uKey);
            seenBatch.add(tKey);
            return true;
          })
          .slice(0, 5);

        if (rawItems.length === 0) throw new Error("No articles found in feed response.");
        if (rows.length === 0) {
          setBannerMsg(msgEl, "All latest articles from this feed are already imported!");
          return;
        }
        const { error } = await db.from("news").insert(rows);
        if (error) throw new Error(error.message);
        setBannerMsg(msgEl, `Imported ${rows.length} new article(s)!`);
        await loadNews();
      } catch (err) {
        setBannerMsg(msgEl, `Import failed: ${err.message}`, true);
      } finally {
        newsImportBtn.disabled = false;
      }
    });
  }

  if (controlsForm) {
    controlsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("app-controls-msg");
      clearBannerMsg(msgEl);
      const payload = {
        support_phone: document.getElementById("support-phone").value.trim(),
        support_whatsapp: document.getElementById("support-whatsapp").value.trim(),
        show_videos: document.getElementById("flag-videos").checked,
        show_products: document.getElementById("flag-products").checked,
        show_eligibility: document.getElementById("flag-eligibility").checked,
        show_whatsapp_share: document.getElementById("flag-whatsapp").checked,
        maintenance_mode: document.getElementById("flag-maintenance").checked,
        maintenance_msg_hi: document.getElementById("maintenance-msg-hi").value.trim(),
        maintenance_msg_en: document.getElementById("maintenance-msg-en").value.trim(),
        otp_provider: document.getElementById("otp-provider")?.value || "msg91_widget",
        msg91_widget_id: document.getElementById("msg91-widget-id")?.value.trim() || DEFAULT_APP_CONTROLS.msg91_widget_id,
        msg91_token_auth: document.getElementById("msg91-token-auth")?.value.trim() || DEFAULT_APP_CONTROLS.msg91_token_auth
      };
      const btn = document.getElementById("app-controls-save-btn");
      btn.disabled = true;
      try {
        const { error } = await upsertAppSetting("app_controls", payload, true);
        if (error) {
          setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
          return;
        }
        setBannerMsg(msgEl, "App controls & feature flags saved!");
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  if (diagBtn) diagBtn.addEventListener("click", runSystemDiagnostics);
  if (profilesRefreshBtn) profilesRefreshBtn.addEventListener("click", loadAdminProfiles);
}

// --------------------------------------------------------------------------
// Tab 5A: Urgent Action Posters (app_settings key: promo_posters)
// --------------------------------------------------------------------------

function resetPosterForm() {
  document.getElementById("promo-poster-form")?.reset();
  const idEl = document.getElementById("poster-id");
  if (idEl) idEl.value = "";
  const themeEl = document.getElementById("poster-theme");
  if (themeEl) themeEl.value = "saffron";
  const typeEl = document.getElementById("poster-action-type");
  if (typeEl) typeEl.value = "external_url";
  const prioEl = document.getElementById("poster-priority");
  if (prioEl) prioEl.value = "1";
  const actEl = document.getElementById("poster-active");
  if (actEl) actEl.checked = true;
  const saveBtn = document.getElementById("poster-save-btn");
  if (saveBtn) saveBtn.textContent = "Publish Poster";
  document.getElementById("poster-cancel-btn")?.classList.add("hidden");
  updateSimpleImagePreview("", "poster-img-preview");
  clearBannerMsg(document.getElementById("poster-form-msg"));
}

function applyPosterPreset(presetKey) {
  resetPosterForm();
  if (presetKey === "khad") {
    document.getElementById("poster-title-hi").value = "MP के किसान भाई खाद टोकन बुक करने के लिए यहाँ क्लिक करें";
    document.getElementById("poster-title-en").value = "MP Farmers: Click here to book your Fertiliser (Khad) Token";
    document.getElementById("poster-sub-hi").value = "यूरिया और डीएपी खाद का ई-टोकन सरकारी पोर्टल से तुरंत प्राप्त करें";
    document.getElementById("poster-sub-en").value = "Get your Urea & DAP fertiliser e-token quickly from the govt portal";
    document.getElementById("poster-badge-hi").value = "🚨 खाद टोकन";
    document.getElementById("poster-badge-en").value = "🚨 Khad Token";
    document.getElementById("poster-cta-hi").value = "टोकन बुक करें →";
    document.getElementById("poster-cta-en").value = "Book Token →";
    document.getElementById("poster-state").value = "Madhya Pradesh";
    document.getElementById("poster-theme").value = "saffron";
    document.getElementById("poster-action-type").value = "external_url";
    document.getElementById("poster-action-url").value = "https://etoken.mpkrishi.org/";
    document.getElementById("poster-priority").value = "1";
  } else if (presetKey === "msp") {
    document.getElementById("poster-title-hi").value = "रबी फसल उपार्जन / MSP पंजीयन की अंतिम तिथि नजदीक";
    document.getElementById("poster-title-en").value = "MSP Crop Registration Closing Soon — Register Now";
    document.getElementById("poster-sub-hi").value = "समर्थन मूल्य पर गेहूँ व चना बेचने हेतु ई-उपार्जन पोर्टल पर पंजीयन करें";
    document.getElementById("poster-sub-en").value = "Complete e-Uparjan farmer registration for wheat & gram MSP procurement";
    document.getElementById("poster-badge-hi").value = "📢 MSP पंजीयन";
    document.getElementById("poster-badge-en").value = "📢 MSP Registration";
    document.getElementById("poster-cta-hi").value = "पंजीयन करें →";
    document.getElementById("poster-cta-en").value = "Register Now →";
    document.getElementById("poster-state").value = "Madhya Pradesh";
    document.getElementById("poster-theme").value = "emerald";
    document.getElementById("poster-action-type").value = "external_url";
    document.getElementById("poster-action-url").value = "https://mpeuparjan.nic.in/";
    document.getElementById("poster-priority").value = "2";
  } else if (presetKey === "bima") {
    document.getElementById("poster-title-hi").value = "प्रधानमंत्री फसल बीमा: ओलावृष्टि या नुकसान की सूचना तुरंत दें";
    document.getElementById("poster-title-en").value = "PM Fasal Bima: Report Crop Loss Within 72 Hours";
    document.getElementById("poster-sub-hi").value = "मौसम से फसल नुकसान होने पर 72 घंटे में बीमा क्लेम दर्ज करें";
    document.getElementById("poster-sub-en").value = "File crop insurance claim within 72 hours of weather damage";
    document.getElementById("poster-badge-hi").value = "🛡️ फसल बीमा";
    document.getElementById("poster-badge-en").value = "🛡️ Crop Insurance";
    document.getElementById("poster-cta-hi").value = "पोर्टल खोलें →";
    document.getElementById("poster-cta-en").value = "Open Portal →";
    document.getElementById("poster-state").value = "";
    document.getElementById("poster-theme").value = "royal";
    document.getElementById("poster-action-type").value = "external_url";
    document.getElementById("poster-action-url").value = "https://pmfby.gov.in/";
    document.getElementById("poster-priority").value = "3";
  }
}

function editPoster(id) {
  const p = promoPostersCache.find((item) => item.id === id);
  if (!p) return;
  switchAdminTab("media");
  document.getElementById("poster-id").value = p.id || "";
  document.getElementById("poster-title-hi").value = p.title_hi || "";
  document.getElementById("poster-title-en").value = p.title_en || "";
  document.getElementById("poster-sub-hi").value = p.subtitle_hi || "";
  document.getElementById("poster-sub-en").value = p.subtitle_en || "";
  document.getElementById("poster-badge-hi").value = p.badge_hi || "";
  document.getElementById("poster-badge-en").value = p.badge_en || "";
  document.getElementById("poster-cta-hi").value = p.cta_hi || "";
  document.getElementById("poster-cta-en").value = p.cta_en || "";
  document.getElementById("poster-state").value = p.target_state || "";
  document.getElementById("poster-theme").value = p.theme || "saffron";
  document.getElementById("poster-action-type").value = p.action_type || "external_url";
  document.getElementById("poster-action-url").value = p.action_url || "";
  document.getElementById("poster-image-url").value = p.image_url || "";
  document.getElementById("poster-expires").value = p.expires_at || "";
  document.getElementById("poster-priority").value = String(p.priority ?? 1);
  document.getElementById("poster-active").checked = p.is_active !== false;
  document.getElementById("poster-save-btn").textContent = "Update Poster";
  document.getElementById("poster-cancel-btn")?.classList.remove("hidden");
  updateSimpleImagePreview(p.image_url || "", "poster-img-preview");
  clearBannerMsg(document.getElementById("poster-form-msg"));
}

async function savePromoPostersToSettings(nextList = promoPostersCache) {
  const sorted = [...nextList].sort((a, b) => Number(a.priority ?? 100) - Number(b.priority ?? 100));
  const res = await upsertAppSetting("promo_posters", { posters: sorted, updated_at: new Date().toISOString() }, true);
  if (!res.error) {
    promoPostersCache = sorted;
  }
  return res;
}

async function togglePosterActive(id) {
  const msgEl = document.getElementById("poster-form-msg");
  if (!appSettingsLoaded) {
    setBannerMsg(msgEl, "Existing settings failed to load. Refresh before modifying posters.", true);
    return;
  }
  const nextList = promoPostersCache.map((p) => (p.id === id ? { ...p, is_active: p.is_active === false } : p));
  const { error } = await savePromoPostersToSettings(nextList);
  if (error) {
    setBannerMsg(msgEl, `Failed: ${error.message}`, true);
    return;
  }
  renderPostersList();
}

async function deletePoster(id) {
  const msgEl = document.getElementById("poster-form-msg");
  if (!appSettingsLoaded) {
    setBannerMsg(msgEl, "Existing settings failed to load. Refresh before deleting posters.", true);
    return;
  }
  if (!confirm("Delete this urgent action poster?")) return;
  const nextList = promoPostersCache.filter((p) => p.id !== id);
  const { error } = await savePromoPostersToSettings(nextList);
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }
  if (document.getElementById("poster-id")?.value === id) resetPosterForm();
  setBannerMsg(msgEl, "Poster deleted.");
  renderPostersList();
}

function renderPostersList() {
  const listEl = document.getElementById("posters-list");
  if (!listEl) return;
  const badge = document.getElementById("posters-count-badge");
  const stateFilter = (document.getElementById("posters-filter-state")?.value || "").trim().toLowerCase();
  const today = todayIsoDate();

  const filtered = promoPostersCache.filter((p) => {
    if (!stateFilter) return true;
    return normalizeAdminState(p.target_state).toLowerCase() === stateFilter;
  });

  if (badge) {
    badge.textContent = stateFilter
      ? `${filtered.length} of ${promoPostersCache.length}`
      : `${promoPostersCache.length} posters`;
  }

  if (promoPostersCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No urgent action posters published yet. Use the presets above or create one.</p>`;
    return;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="muted">No posters for selected state filter.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((p) => {
      const expired = Boolean(p.expires_at && String(p.expires_at) < today);
      const stateBadge = p.target_state ? escapeHtml(p.target_state) : "All India";
      const statusBadge = p.is_active === false
        ? `<span class="badge badge-accent">Paused</span>`
        : expired
        ? `<span class="badge badge-down">Expired (${escapeHtml(p.expires_at)})</span>`
        : `<span class="badge badge-up">Live on Home</span>`;
      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div>
            <div class="row" style="flex-wrap:wrap;">
              <strong>${escapeHtml(p.title_hi || p.title_en)}</strong>
              <span class="badge badge-info">📍 ${stateBadge}</span>
              ${statusBadge}
              <span class="muted" style="font-size:0.8rem;">P${Number(p.priority ?? 1)} · ${escapeHtml(p.theme || "saffron")}</span>
            </div>
            <div class="muted" style="font-size:0.85rem; margin-top:4px;">
              ${escapeHtml(p.cta_hi || p.cta_en || "Click")} → ${escapeHtml(p.action_url || "—")}
            </div>
          </div>
          <div class="row" style="flex-wrap:wrap;">
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.85rem;" onclick="togglePosterActive('${escapeAttr(p.id)}')">${p.is_active === false ? "Enable" : "Pause"}</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.85rem;" onclick="editPoster('${escapeAttr(p.id)}')">Edit</button>
            <button type="button" class="btn-outline" style="min-height:38px; padding:0 12px; font-size:0.85rem; color:var(--danger); border-color:#FECACA;" onclick="deletePoster('${escapeAttr(p.id)}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function initPromoPostersManager() {
  const form = document.getElementById("promo-poster-form");
  if (!form) return;

  document.getElementById("poster-preset-khad-btn")?.addEventListener("click", () => applyPosterPreset("khad"));
  document.getElementById("poster-preset-msp-btn")?.addEventListener("click", () => applyPosterPreset("msp"));
  document.getElementById("poster-preset-bima-btn")?.addEventListener("click", () => applyPosterPreset("bima"));
  document.getElementById("poster-cancel-btn")?.addEventListener("click", resetPosterForm);
  document.getElementById("posters-filter-state")?.addEventListener("change", renderPostersList);

  const imgInput = document.getElementById("poster-image-url");
  if (imgInput) {
    imgInput.addEventListener("input", () => updateSimpleImagePreview(imgInput.value, "poster-img-preview"));
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("poster-form-msg");
    clearBannerMsg(msgEl);

    if (!appSettingsLoaded) {
      setBannerMsg(msgEl, "Existing settings failed to load. Refresh before saving posters so old posters are not overwritten.", true);
      return;
    }

    const actionType = document.getElementById("poster-action-type").value;
    let actionUrl = document.getElementById("poster-action-url").value.trim();
    const imageUrl = document.getElementById("poster-image-url").value.trim();
    const validTabs = ["home", "mandi", "videos", "schemes", "account", "location", "eligibility", "crop-care", "weather"];
    if (actionType === "internal_tab") {
      if (actionUrl === "weather-detail") actionUrl = "weather";
      if (actionUrl === "profile") actionUrl = "account";
    }

    if (actionType === "external_url" && !isSafeHttpUrl(actionUrl)) {
      setBannerMsg(msgEl, "Action URL must start with https:// or http://", true);
      return;
    }
    if (actionType === "internal_tab" && !validTabs.includes(actionUrl)) {
      setBannerMsg(msgEl, `For App Tab action, enter one of: ${validTabs.join(", ")}`, true);
      return;
    }
    if (imageUrl && !isSafeHttpUrl(imageUrl)) {
      setBannerMsg(msgEl, "Banner Image URL must start with https:// or http://", true);
      return;
    }

    const rawPrio = document.getElementById("poster-priority").value.trim();
    const parsedPrio = rawPrio === "" ? 1 : Number(rawPrio);
    const editId = document.getElementById("poster-id").value.trim();
    const entry = {
      id: editId || `poster_${Date.now()}`,
      title_hi: document.getElementById("poster-title-hi").value.trim(),
      title_en: document.getElementById("poster-title-en").value.trim(),
      subtitle_hi: document.getElementById("poster-sub-hi").value.trim(),
      subtitle_en: document.getElementById("poster-sub-en").value.trim(),
      badge_hi: document.getElementById("poster-badge-hi").value.trim() || "📢 जरूरी सूचना",
      badge_en: document.getElementById("poster-badge-en").value.trim() || "📢 Important",
      cta_hi: document.getElementById("poster-cta-hi").value.trim() || "यहाँ क्लिक करें →",
      cta_en: document.getElementById("poster-cta-en").value.trim() || "Click Here →",
      target_state: normalizeAdminState(document.getElementById("poster-state").value),
      theme: document.getElementById("poster-theme").value || "saffron",
      action_type: actionType,
      action_url: actionUrl,
      image_url: imageUrl,
      expires_at: document.getElementById("poster-expires").value || "",
      priority: Number.isFinite(parsedPrio) ? parsedPrio : 1,
      is_active: document.getElementById("poster-active").checked,
      updated_at: new Date().toISOString()
    };

    const btn = document.getElementById("poster-save-btn");
    btn.disabled = true;
    try {
      const nextList = [...promoPostersCache];
      const idx = nextList.findIndex((p) => p.id === entry.id);
      if (idx >= 0) nextList[idx] = entry;
      else nextList.unshift(entry);

      const { error } = await savePromoPostersToSettings(nextList);
      if (error) {
        setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
        return;
      }
      resetPosterForm();
      setBannerMsg(msgEl, idx >= 0 ? "Urgent poster updated & live!" : "Urgent poster published to Home screen!");
      populateAdminStateFiltersAndDatalist();
      renderPostersList();
    } catch (err) {
      setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      btn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Tab 5B: Farmer Push Notifications Manager (app_settings key: broadcast_notifications)
// --------------------------------------------------------------------------

function resetNotifForm() {
  document.getElementById("admin-notif-form")?.reset();
  const idEl = document.getElementById("notif-id");
  const actionTypeEl = document.getElementById("notif-action-type");
  const actionTargetEl = document.getElementById("notif-action-target");
  const activeEl = document.getElementById("notif-active");
  if (idEl) idEl.value = "";
  if (actionTypeEl) actionTypeEl.value = "internal_tab";
  if (actionTargetEl) actionTargetEl.value = "mandi";
  if (activeEl) activeEl.checked = true;
  clearBannerMsg(document.getElementById("notif-form-msg"));
}

function applyNotifPreset(preset) {
  resetNotifForm();
  const map = {
    mandi: {
      title_hi: "🌾 ताज़ा मंडी भाव अलर्ट",
      title_en: "🌾 Live Mandi Price Alert",
      body_hi: "आज आपके नजदीकी मंडी में गेहूं, सोयाबीन और चना के नए भाव जारी हो गए हैं। तुरंत देखें।",
      body_en: "Today's updated mandi rates for your nearby district are live. Tap to check.",
      state: "",
      action_type: "internal_tab",
      action_target: "mandi"
    },
    khad: {
      title_hi: "🧪 खाद टोकन बुकिंग शुरू",
      title_en: "🧪 Fertiliser (Khad) Token Booking Open",
      body_hi: "मध्य प्रदेश के किसान भाई खाद टोकन ऑनलाइन बुक करने के लिए ऐप खोलें।",
      body_en: "MP farmers: Open KisanG to book your fertiliser (Khad) token online.",
      state: "Madhya Pradesh",
      action_type: "external_url",
      action_target: "https://etoken.mpkrishi.org/"
    },
    weather: {
      title_hi: "⛈️ मौसम व छिड़काव चेतावनी",
      title_en: "⛈️ Weather & Spraying Advisory",
      body_hi: "अगले 24 घंटे में बारिश व तेज़ हवा के आसार हैं। 7-दिन का मौसम पूर्वानुमान देखें।",
      body_en: "Rain & wind expected in the next 24h. Check hourly forecast before spraying.",
      state: "",
      action_type: "internal_tab",
      action_target: "weather"
    },
    scheme: {
      title_hi: "🏛️ सरकारी योजना अपडेट / e-KYC",
      title_en: "🏛️ Govt Scheme & e-KYC Reminder",
      body_hi: "PM-KISAN व फसल बीमा किस्त के लिए पात्रता जांचें और जरूरी दस्तावेज़ देखें।",
      body_en: "Check eligibility and required documents for PM-KISAN & crop insurance schemes.",
      state: "",
      action_type: "internal_tab",
      action_target: "schemes"
    }
  };
  const cfg = map[preset];
  if (!cfg) return;
  document.getElementById("notif-title-hi").value = cfg.title_hi;
  document.getElementById("notif-title-en").value = cfg.title_en;
  document.getElementById("notif-body-hi").value = cfg.body_hi;
  document.getElementById("notif-body-en").value = cfg.body_en;
  document.getElementById("notif-state").value = cfg.state;
  document.getElementById("notif-action-type").value = cfg.action_type;
  document.getElementById("notif-action-target").value = cfg.action_target;
}

function renderNotificationsList() {
  const listEl = document.getElementById("admin-notifications-list");
  if (!listEl) return;
  const badge = document.getElementById("notifications-count-badge");
  const sorted = [...notificationsCache].sort((a, b) =>
    String(b.created_at || "").localeCompare(String(a.created_at || ""))
  );
  if (badge) badge.textContent = `${sorted.length} alert${sorted.length === 1 ? "" : "s"}`;

  if (sorted.length === 0) {
    listEl.innerHTML = `<p class="muted">No broadcast notifications sent yet. Use a preset above to send your first alert.</p>`;
    return;
  }

  listEl.innerHTML = sorted
    .map((n) => {
      const target = n.target_state ? `📍 ${n.target_state}` : "🇮🇳 All India";
      const statusBadge = n.is_active !== false ? "badge-up" : "badge-down";
      const statusLabel = n.is_active !== false ? "Active" : "Paused";
      const destLabel = n.action_type === "external_url"
        ? (n.action_url || "URL")
        : n.action_type === "internal_tab"
        ? `Screen: ${n.action_url || "home"}`
        : "Home";
      const dateText = n.created_at ? String(n.created_at).slice(0, 16).replace("T", " ") : "";
      return `
        <div class="card-compact stack-sm" style="background:var(--surface);">
          <div class="row-between" style="flex-wrap:wrap; gap:6px;">
            <div class="row" style="flex-wrap:wrap; gap:6px;">
              <strong>${escapeHtml(n.title_hi || n.title_en)}</strong>
              <span class="badge ${statusBadge}">${statusLabel}</span>
              <span class="badge badge-info">${escapeHtml(target)}</span>
            </div>
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(dateText)}</span>
          </div>
          <p class="muted" style="font-size:0.86rem;">${escapeHtml(n.body_hi || n.body_en || "")}</p>
          <div class="row-between" style="flex-wrap:wrap; gap:6px;">
            <span class="muted" style="font-size:0.8rem;">Tap → ${escapeHtml(destLabel)}${n.expires_at ? ` · Exp: ${escapeHtml(n.expires_at)}` : ""}</span>
            <div class="row" style="gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-outline" style="min-height:36px; padding:0 10px; font-size:0.82rem;" onclick="resendNotifAsNew('${escapeAttr(n.id)}')">Re-send</button>
              <button type="button" class="btn-outline" style="min-height:36px; padding:0 10px; font-size:0.82rem;" onclick="editNotif('${escapeAttr(n.id)}')">Edit</button>
              <button type="button" class="btn-outline" style="min-height:36px; padding:0 10px; font-size:0.82rem; color:var(--danger); border-color:var(--danger);" onclick="deleteNotif('${escapeAttr(n.id)}')">Delete</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

window.editNotif = function editNotif(id) {
  const item = notificationsCache.find((n) => n.id === id);
  if (!item) return;
  document.getElementById("notif-id").value = item.id;
  document.getElementById("notif-title-hi").value = item.title_hi || "";
  document.getElementById("notif-title-en").value = item.title_en || "";
  document.getElementById("notif-body-hi").value = item.body_hi || "";
  document.getElementById("notif-body-en").value = item.body_en || "";
  document.getElementById("notif-state").value = item.target_state || "";
  document.getElementById("notif-expires").value = item.expires_at || "";
  document.getElementById("notif-action-type").value = item.action_type || "internal_tab";
  document.getElementById("notif-action-target").value = item.action_url || "";
  document.getElementById("notif-active").checked = item.is_active !== false;
  document.getElementById("admin-notif-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
};

window.resendNotifAsNew = async function resendNotifAsNew(id) {
  const item = notificationsCache.find((n) => n.id === id);
  if (!item) return;
  if (!confirm(`Re-send "${item.title_hi || item.title_en}" as a fresh push alert to all matching farmer devices?`)) return;
  const cloned = {
    ...item,
    id: `notif_${Date.now().toString(36)}`,
    is_active: true,
    created_at: new Date().toISOString()
  };
  const next = [cloned, ...notificationsCache.filter((n) => n.id !== id)].slice(0, 25);
  const { error } = await upsertAppSetting("broadcast_notifications", { notifications: next }, true);
  const msgEl = document.getElementById("notif-form-msg");
  if (error) {
    setBannerMsg(msgEl, `Re-send failed: ${error.message}`, true);
    return;
  }
  notificationsCache = next;
  renderNotificationsList();
  setBannerMsg(msgEl, "Fresh push notification published to farmer devices!");
};

window.deleteNotif = async function deleteNotif(id) {
  if (!appSettingsLoaded) {
    setBannerMsg(document.getElementById("notif-form-msg"), "Wait for settings to finish loading before deleting.", true);
    return;
  }
  const target = notificationsCache.find((n) => n.id === id);
  if (!confirm(`Delete notification "${target?.title_hi || target?.title_en || id}"?`)) return;
  const next = notificationsCache.filter((n) => n.id !== id);
  const { error } = await upsertAppSetting("broadcast_notifications", { notifications: next }, true);
  const msgEl = document.getElementById("notif-form-msg");
  if (error) {
    setBannerMsg(msgEl, `Delete failed: ${error.message}`, true);
    return;
  }
  if (document.getElementById("notif-id")?.value === id) resetNotifForm();
  notificationsCache = next;
  renderNotificationsList();
  setBannerMsg(msgEl, "Notification deleted.");
};

function initNotificationsManager() {
  const form = document.getElementById("admin-notif-form");
  const resetBtn = document.getElementById("notif-reset-btn");
  const previewBtn = document.getElementById("notif-preview-btn");

  document.getElementById("notif-preset-mandi-btn")?.addEventListener("click", () => applyNotifPreset("mandi"));
  document.getElementById("notif-preset-khad-btn")?.addEventListener("click", () => applyNotifPreset("khad"));
  document.getElementById("notif-preset-weather-btn")?.addEventListener("click", () => applyNotifPreset("weather"));
  document.getElementById("notif-preset-scheme-btn")?.addEventListener("click", () => applyNotifPreset("scheme"));
  resetBtn?.addEventListener("click", resetNotifForm);

  previewBtn?.addEventListener("click", async () => {
    const title = document.getElementById("notif-title-hi").value.trim() || document.getElementById("notif-title-en").value.trim() || "KisanG Alert";
    const body = document.getElementById("notif-body-hi").value.trim() || document.getElementById("notif-body-en").value.trim() || "Test notification preview";
    const msgEl = document.getElementById("notif-form-msg");
    if (!("Notification" in window)) {
      setBannerMsg(msgEl, `Preview: ${title} — ${body}`);
      return;
    }
    let perm = Notification.permission;
    if (perm === "default") perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification(title, { body, icon: "icon-192.png" });
      setBannerMsg(msgEl, "Browser test notification displayed!");
    } else {
      setBannerMsg(msgEl, "Browser notifications are blocked here, but Android APK devices will receive it.", true);
    }
  });

  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("notif-form-msg");
    clearBannerMsg(msgEl);
    if (!appSettingsLoaded) {
      setBannerMsg(msgEl, "Please wait for Admin Settings to finish loading (or check Supabase connection).", true);
      return;
    }

    const id = document.getElementById("notif-id").value.trim();
    const actionType = document.getElementById("notif-action-type").value;
    let actionUrl = document.getElementById("notif-action-target").value.trim();
    if (actionType === "external_url" && !isSafeHttpUrl(actionUrl)) {
      setBannerMsg(msgEl, "External URL must start with http:// or https://", true);
      return;
    }
    if (actionType === "internal_tab") {
      const tabAliases = {
        "weather-detail": "weather", "forecast": "weather",
        "cropcare": "crop-care", "smart-crop-care": "crop-care",
        "profile": "account", "rates": "mandi", "govt": "schemes"
      };
      const validTabs = new Set(["home", "mandi", "videos", "schemes", "account", "location", "eligibility", "crop-care", "weather"]);
      const normTab = tabAliases[actionUrl.toLowerCase()] || actionUrl.toLowerCase() || "home";
      if (!validTabs.has(normTab)) {
        setBannerMsg(msgEl, "Target Screen must be one of: home, mandi, videos, schemes, account, location, eligibility, crop-care, weather", true);
        return;
      }
      actionUrl = normTab;
    }

    const rawState = document.getElementById("notif-state").value.trim();
    const item = {
      id: id || `notif_${Date.now().toString(36)}`,
      title_hi: document.getElementById("notif-title-hi").value.trim(),
      title_en: document.getElementById("notif-title-en").value.trim(),
      body_hi: document.getElementById("notif-body-hi").value.trim(),
      body_en: document.getElementById("notif-body-en").value.trim(),
      target_state: rawState ? normalizeAdminState(rawState) : "",
      expires_at: document.getElementById("notif-expires").value || "",
      action_type: actionType,
      action_url: actionUrl || (actionType === "internal_tab" ? "home" : ""),
      is_active: document.getElementById("notif-active").checked,
      created_at: new Date().toISOString()
    };

    const next = [...notificationsCache];
    const idx = next.findIndex((n) => n.id === item.id);
    if (idx >= 0) next[idx] = { ...next[idx], ...item, created_at: next[idx].created_at || item.created_at };
    else next.unshift(item);

    const capped = next.slice(0, 25);
    const btn = document.getElementById("notif-save-btn");
    btn.disabled = true;
    try {
      const { error } = await upsertAppSetting("broadcast_notifications", { notifications: capped }, true);
      if (error) {
        setBannerMsg(msgEl, `Publish failed: ${error.message}`, true);
        return;
      }
      notificationsCache = capped;
      resetNotifForm();
      setBannerMsg(msgEl, idx >= 0 ? "Notification updated!" : "Notification sent & published to farmers!");
      populateAdminStateFiltersAndDatalist();
      renderNotificationsList();
    } catch (err) {
      setBannerMsg(msgEl, `Publish failed: ${err?.message || "Unknown error"}`, true);
    } finally {
      btn.disabled = false;
    }
  });
}

// --------------------------------------------------------------------------
// Startup
// --------------------------------------------------------------------------

async function loadAllAdminData() {
  if (!db) return;
  await loadCrops();
  await Promise.all([
    loadMandiPrices(),
    loadSchemes(),
    loadVideos(),
    loadNews(),
    loadProducts(),
    loadAllAppSettings(),
    loadAdminProfiles()
  ]);
}

document.addEventListener("DOMContentLoaded", () => {
  initAdminAuthAndTabs();
  populateAdminStateFiltersAndDatalist();
  initCropsManager();
  initMandiManager();
  initSchemesManager();
  initPortalLinksManager();
  initPromoPostersManager();
  initNotificationsManager();
  initVideosAndNewsManager();
  initProductsManager();
  initChatbotManager();
  initApisAndSystemManager();
  initUiAssetsManager();
  checkExistingSession();
  console.log("KisanG Admin Portal (All Modules Ready).");
});

// --------------------------------------------------------------------------
// Tab 9: Interface Photos, Tile Artwork & Popular Crops Manager
// --------------------------------------------------------------------------

const UI_ASSET_SLOTS = [
  { key: "app_logo_url", label: "App Header & Login Brand Logo" },
  { key: "otp_hero_url", label: "Login & OTP Screen Seedling Illustration" },
  { key: "tile_schemes_url", label: "Home Grid: Govt Schemes & Subsidy" },
  { key: "tile_mandi_url", label: "Home Grid: Today's Mandi Rates" },
  { key: "tile_eligibility_url", label: "Home Grid: Scheme Eligibility Check" },
  { key: "tile_weather_url", label: "Home Grid: Farm Weather Advisory" },
  { key: "tile_videos_url", label: "Home Grid: Farming Videos" },
  { key: "tile_products_url", label: "Home Grid: KisanG Products" },
  { key: "tile_crop_care_url", label: "Crop Solutions: Smart Crop Advice" },
  { key: "tile_seeds_url", label: "Crop Solutions: Seeds & Sowing" },
  { key: "tile_pest_url", label: "Crop Solutions: Pest & Disease Scan" },
  { key: "tile_fertilizer_url", label: "Crop Solutions: Fertilizer & Nutrition" },
  { key: "tile_irrigation_url", label: "Crop Solutions: Irrigation Advisory" },
  { key: "tile_ai_doctor_url", label: "Crop Solutions: AI Krishi Doctor" }
];

const DEFAULT_POPULAR_CROPS_STR = "wheat, soybean, paddy, gram, maize, tomato, onion, potato, cotton";
let uiAssetsDraft = {};

window.kisangAdminUiFallback = function (imgEl) {
  if (!imgEl) return;
  imgEl.onerror = null;
  const key = imgEl.getAttribute("data-ui-preview");
  const fb = key && typeof UI_DEFAULT_ART !== "undefined" ? UI_DEFAULT_ART[key] : "";
  if (fb && imgEl.getAttribute("src") !== fb) imgEl.setAttribute("src", fb);
};

function renderUiAssetSlotsGrid() {
  const container = document.getElementById("ui-assets-slots-container");
  if (!container) return;

  container.innerHTML = UI_ASSET_SLOTS.map((slot) => {
    const val = String(uiAssetsDraft[slot.key] || "").trim();
    const previewUrl = typeof getUiAssetUrl === "function" ? getUiAssetUrl(slot.key, uiAssetsDraft) : val;
    return `
      <div class="card-compact row" style="align-items:flex-start; gap:12px; flex-wrap:wrap;">
        <img
          src="${escapeAttr(previewUrl)}"
          alt="${escapeAttr(slot.label)}"
          data-ui-preview="${escapeAttr(slot.key)}"
          onerror="kisangAdminUiFallback(this)"
          style="width:58px; height:58px; object-fit:contain; border-radius:12px; border:1px solid var(--border); background:#fff; padding:4px; flex-shrink:0;"
        />
        <div style="flex:1; min-width:220px;" class="stack-sm">
          <strong style="font-size:0.92rem;">${escapeHtml(slot.label)}</strong>
          <input
            type="text"
            data-ui-url-input="${escapeAttr(slot.key)}"
            value="${escapeAttr(val)}"
            placeholder="Paste https:// image URL or upload file below (blank = default art)"
            style="min-height:42px; font-size:0.86rem;"
          />
          <div class="row" style="flex-wrap:wrap; gap:8px;">
            <input type="file" accept="image/*" data-ui-file-input="${escapeAttr(slot.key)}" style="flex:1; min-height:38px; padding:5px 8px; font-size:0.82rem;" />
            <button type="button" class="btn-outline" data-ui-reset="${escapeAttr(slot.key)}" style="min-height:38px; padding:0 12px; font-size:0.82rem;">Use Default</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function populateUiAssetsForm(savedObj = {}) {
  uiAssetsDraft = {};
  UI_ASSET_SLOTS.forEach((s) => {
    if (typeof savedObj[s.key] === "string" && savedObj[s.key].trim()) {
      uiAssetsDraft[s.key] = savedObj[s.key].trim();
    }
  });
  const popEl = document.getElementById("ui-popular-crops");
  if (popEl) {
    popEl.value = Array.isArray(savedObj.popular_crops) && savedObj.popular_crops.length > 0
      ? savedObj.popular_crops.join(", ")
      : DEFAULT_POPULAR_CROPS_STR;
  }
  renderUiAssetSlotsGrid();
}

function compressUiPhotoToDataUrl(file, maxDim = 260) {
  return new Promise((resolve, reject) => {
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image file too large (max 8MB)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        try {
          const natW = img.naturalWidth || img.width || 160;
          const natH = img.naturalHeight || img.height || 160;
          const scale = Math.min(1, maxDim / Math.max(natW, natH));
          const w = Math.max(16, Math.round(natW * scale));
          const h = Math.max(16, Math.round(natH * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context unavailable"));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const keepAlpha = /\.(?:png|webp|svg|gif|avif)$/i.test(file.name || "") ||
            /^image\/(?:png|webp|svg\+xml|gif|avif)$/i.test(file.type || "");
          const dataUrl = canvas.toDataURL(keepAlpha ? "image/webp" : "image/jpeg", 0.82);
          resolve(dataUrl);
        } catch (err) {
          reject(err instanceof Error ? err : new Error("Image processing failed"));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function initUiAssetsManager() {
  populateUiAssetsForm({});
  const slotsBox = document.getElementById("ui-assets-slots-container");
  const form = document.getElementById("ui-assets-form");
  const msgEl = document.getElementById("ui-assets-msg");
  const resetAllBtn = document.getElementById("ui-assets-reset-all-btn");

  if (slotsBox) {
    slotsBox.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-ui-url-input]");
      if (!inp) return;
      clearBannerMsg(msgEl);
      const key = inp.getAttribute("data-ui-url-input");
      uiAssetsDraft[key] = inp.value.trim();
      const prev = slotsBox.querySelector(`[data-ui-preview="${key}"]`);
      if (prev && typeof getUiAssetUrl === "function") {
        prev.src = getUiAssetUrl(key, uiAssetsDraft);
      }
    });

    slotsBox.addEventListener("change", async (e) => {
      const fileInp = e.target.closest("[data-ui-file-input]");
      if (!fileInp) return;
      const file = fileInp.files?.[0];
      fileInp.value = "";
      if (!file) return;
      clearBannerMsg(msgEl);
      const key = fileInp.getAttribute("data-ui-file-input");
      try {
        const dataUrl = await compressUiPhotoToDataUrl(file, key === "otp_hero_url" ? 360 : 220);
        uiAssetsDraft[key] = dataUrl;
        const urlInp = slotsBox.querySelector(`[data-ui-url-input="${key}"]`);
        if (urlInp) urlInp.value = dataUrl;
        const prev = slotsBox.querySelector(`[data-ui-preview="${key}"]`);
        if (prev) prev.src = dataUrl;
      } catch (err) {
        if (msgEl) setBannerMsg(msgEl, `Upload error: ${err?.message || "Invalid image"}`, true);
      }
    });

    slotsBox.addEventListener("click", (e) => {
      const resetBtn = e.target.closest("[data-ui-reset]");
      if (!resetBtn) return;
      clearBannerMsg(msgEl);
      const key = resetBtn.getAttribute("data-ui-reset");
      delete uiAssetsDraft[key];
      const urlInp = slotsBox.querySelector(`[data-ui-url-input="${key}"]`);
      if (urlInp) urlInp.value = "";
      const prev = slotsBox.querySelector(`[data-ui-preview="${key}"]`);
      if (prev && typeof getUiAssetUrl === "function") {
        prev.src = getUiAssetUrl(key, uiAssetsDraft);
      }
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener("click", () => {
      uiAssetsDraft = {};
      const popEl = document.getElementById("ui-popular-crops");
      if (popEl) popEl.value = DEFAULT_POPULAR_CROPS_STR;
      renderUiAssetSlotsGrid();
      if (msgEl) setBannerMsg(msgEl, "Reset preview to defaults — click Save to apply live.");
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearBannerMsg(msgEl);
      if (!appSettingsLoaded) {
        setBannerMsg(msgEl, "Settings have not loaded from Supabase yet. Refresh the page before saving to prevent overwriting.", true);
        return;
      }
      const saveBtn = document.getElementById("ui-assets-save-btn");
      saveBtn.disabled = true;
      try {
        const popRaw = (document.getElementById("ui-popular-crops")?.value ?? "").trim() || DEFAULT_POPULAR_CROPS_STR;
        const popular_crops = popRaw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 9);
        const payload = { popular_crops };
        for (const s of UI_ASSET_SLOTS) {
          const val = String(uiAssetsDraft[s.key] || "").trim();
          if (!val) continue;
          if (!isSafeHttpUrl(val) && !/^data:image\/[a-z0-9.+-]+;/i.test(val)) {
            setBannerMsg(msgEl, `Invalid image URL or data URI in "${s.label}".`, true);
            return;
          }
          payload[s.key] = val;
        }
        const { error } = await upsertAppSetting("ui_assets", payload, true);
        if (error) {
          setBannerMsg(msgEl, `Save failed: ${error.message}`, true);
          return;
        }
        setBannerMsg(msgEl, "Interface photos & Popular Crops saved live!");
      } catch (err) {
        setBannerMsg(msgEl, `Save failed: ${err?.message || "Unknown error"}`, true);
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
}
