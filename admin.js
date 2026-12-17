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
let profilesCache = [];
let mandiPreviewRecords = [];
let currentAdminUser = null;
let appSettingsAvailable = true;

const DEFAULT_CHATBOT_CFG = {
  enabled: true,
  voice_enabled: true,
  provider: "built_in",
  model: "gemini-2.5-flash-lite",
  endpoint: "",
  api_key: "",
  client_direct: false,
  bot_name_hi: "KisanG Mitra AI",
  bot_name_en: "KisanG Mitra AI",
  welcome_hi: "नमस्ते! मैं KisanG Mitra AI हूँ। अपनी फसल, सिंचाई, खाद, मंडी भाव या सरकारी योजनाओं के बारे में पूछें।",
  welcome_en: "Namaste! I'm KisanG Mitra AI. Ask about crop care, irrigation, spraying, mandi rates, or government schemes.",
  system_prompt:
    "You are KisanG Mitra AI inside the KisanG app (never mention Gemini). Write clean text without asterisks (* or **). Personalize by farmer name, location, crops, stage, and live data. Direct users ONLY to KisanG tabs (Weather, Smart Crop Care, Mandi Bhav, Schemes, Videos/Products, Leaf Scan). Confirm chemical doses with KVK.",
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
  maintenance_msg_en: ""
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
    profilesCache = [];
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
      .single();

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

function populateMandiCropSelect() {
  const select = document.getElementById("mandi-crop-select");
  if (!select) return;

  const currentVal = select.value;
  select.innerHTML =
    `<option value="">-- Select Crop --</option>` +
    cropsCache
      .map(
        (c) =>
          `<option value="${escapeAttr(c.id)}">${escapeHtml(c.name_hi)} / ${escapeHtml(c.name_en)}</option>`
      )
      .join("");

  if (currentVal) select.value = currentVal;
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
  refreshAdminSummaryBadge();

  if (cropsCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No crops added yet.</p>`;
    return;
  }

  listEl.innerHTML = cropsCache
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

function initCropsManager() {
  const form = document.getElementById("crop-form");
  const urlInput = document.getElementById("crop-image-url");
  const cancelBtn = document.getElementById("crop-cancel-btn");
  const refreshBtn = document.getElementById("crop-refresh-btn");
  if (!form) return;

  urlInput.addEventListener("input", () => updateCropPreview(urlInput.value));
  cancelBtn.addEventListener("click", resetCropForm);
  refreshBtn.addEventListener("click", loadCrops);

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

  const prior = data.find((r) => r.id !== editingId);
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
  document.getElementById("mandi-diff").value = "";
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

async function loadMandiPrices() {
  const listEl = document.getElementById("mandi-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading mandi rates...</p>`;

  const { data, error } = await db
    .from("mandi_prices")
    .select("*, crops(name_hi, name_en, image_url)")
    .order("price_date", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(40);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading mandi rates: ${escapeHtml(error.message)}</p>`;
    return;
  }

  mandiCache = data || [];
  refreshAdminSummaryBadge();

  if (mandiCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No mandi rates recorded yet.</p>`;
    return;
  }

  listEl.innerHTML = mandiCache
    .map((row) => {
      const cropLabel = row.crops
        ? `${escapeHtml(row.crops.name_hi)} / ${escapeHtml(row.crops.name_en)}`
        : "Crop";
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

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("mandi-form-msg");
    clearBannerMsg(msgEl);

    const id = document.getElementById("mandi-row-id").value;
    const cropId = document.getElementById("mandi-crop-select").value || null;
    const mandiName = document.getElementById("mandi-name").value.trim();
    const district = document.getElementById("mandi-district").value.trim();
    const state = document.getElementById("mandi-state").value.trim();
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
      const modalChangedOnEdit = Boolean(id) && String(modalPrice) !== String(diffEl.dataset.origModal || "") && rawDiff === String(diffEl.dataset.origDiff || "");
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
  document.getElementById("scheme-docs-hi").value = (scheme.documents_hi || []).join(", ");
  document.getElementById("scheme-docs-en").value = (scheme.documents_en || []).join(", ");
  document.getElementById("scheme-save-btn").textContent = "Update Scheme";
  document.getElementById("scheme-cancel-btn").classList.remove("hidden");
  clearBannerMsg(document.getElementById("scheme-form-msg"));
}

function openLinksForScheme(id) {
  resetSchemeLinkForm();
  switchAdminTab("links");
  const select = document.getElementById("links-scheme-select");
  if (select) {
    select.value = id;
    loadSchemeLinks(id);
  }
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
  refreshAdminSummaryBadge();

  if (schemesCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No schemes created yet.</p>`;
    return;
  }

  listEl.innerHTML = schemesCache
    .map((s) => {
      const statesText = (s.states && s.states.length > 0) ? s.states.join(", ") : "All States";
      return `
        <div class="card-compact row-between" style="flex-wrap:wrap;">
          <div>
            <div class="row" style="flex-wrap:wrap;">
              <strong>${escapeHtml(s.title_hi)} / ${escapeHtml(s.title_en)}</strong>
              <span class="badge badge-info">${escapeHtml(s.level)}</span>
              <span class="badge ${s.status === "active" ? "badge-up" : "badge-accent"}">${escapeHtml(s.status)}</span>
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

function initSchemesManager() {
  const form = document.getElementById("scheme-form");
  const cancelBtn = document.getElementById("scheme-cancel-btn");
  const refreshBtn = document.getElementById("scheme-refresh-btn");
  if (!form) return;

  cancelBtn.addEventListener("click", resetSchemeForm);
  refreshBtn.addEventListener("click", loadSchemes);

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
      states: levelVal === "central" ? [] : parseCommaList(document.getElementById("scheme-states").value),
      category: document.getElementById("scheme-category").value.trim() || "subsidy",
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
  if (videosCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No videos added yet.</p>`;
    return;
  }

  listEl.innerHTML = videosCache
    .map(
      (v) => `
      <div class="card-compact row-between" style="flex-wrap:wrap;">
        <div class="row">
          <img src="https://img.youtube.com/vi/${escapeAttr(v.youtube_video_id)}/hqdefault.jpg" alt="${escapeAttr(v.title_en)}" style="width:84px;height:48px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" />
          <div>
            <strong>${escapeHtml(v.title_hi)} / ${escapeHtml(v.title_en)}</strong>
            <div class="muted" style="font-size:0.85rem;">ID: ${escapeHtml(v.youtube_video_id)} · ${escapeHtml(v.category || "general")} · ${v.is_published ? "Published" : "Draft"}</div>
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

function resetNewsForm() {
  document.getElementById("news-form")?.reset();
  const idEl = document.getElementById("news-id");
  if (idEl) idEl.value = "";
  document.getElementById("news-published").checked = true;
  document.getElementById("news-save-btn").textContent = "Publish News";
  document.getElementById("news-cancel-btn")?.classList.add("hidden");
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

async function loadNews() {
  const listEl = document.getElementById("news-list");
  if (!listEl) return;
  listEl.innerHTML = `<p class="muted">Loading news...</p>`;

  const { data, error } = await db
    .from("news")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(30);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading news: ${escapeHtml(error.message)}</p>`;
    return;
  }

  newsCache = data || [];
  if (newsCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No news or alerts published yet.</p>`;
    return;
  }

  listEl.innerHTML = newsCache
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

function initVideosAndNewsManager() {
  const videoInput = document.getElementById("video-url-or-id");
  const videoForm = document.getElementById("video-form");
  const videoCancelBtn = document.getElementById("video-cancel-btn");
  const newsForm = document.getElementById("news-form");
  const newsCancelBtn = document.getElementById("news-cancel-btn");

  if (videoInput) videoInput.addEventListener("input", updateVideoPreview);
  if (videoCancelBtn) videoCancelBtn.addEventListener("click", resetVideoForm);
  if (newsCancelBtn) newsCancelBtn.addEventListener("click", resetNewsForm);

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
        state: document.getElementById("news-state").value.trim() || null,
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
  document.getElementById("product-launch").value = "जल्द आ रहा है / Coming Soon";
  const statusEl = document.getElementById("product-status");
  if (statusEl) statusEl.value = "coming_soon";
  document.getElementById("product-save-btn").textContent = "Save Product";
  document.getElementById("product-cancel-btn")?.classList.add("hidden");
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
  document.getElementById("product-save-btn").textContent = "Update Product";
  document.getElementById("product-cancel-btn")?.classList.remove("hidden");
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

  const intWarn = intError
    ? `<p class="badge badge-accent" style="margin-bottom:8px;">Could not load Notify Me counts: ${escapeHtml(intError.message)}</p>`
    : "";

  listEl.innerHTML = intWarn + productsCache
    .map((p) => {
      const notifyCount = countsByProduct[p.id] || 0;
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

function initProductsManager() {
  const form = document.getElementById("product-form");
  const cancelBtn = document.getElementById("product-cancel-btn");
  if (!form) return;

  if (cancelBtn) cancelBtn.addEventListener("click", resetProductForm);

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
      status: document.getElementById("product-status")?.value || "coming_soon"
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
    showSchemaWarningIfNeeded(error, true);
    const chatbotMsg = document.getElementById("chatbot-form-msg");
    if (chatbotMsg) setBannerMsg(chatbotMsg, `Could not load saved settings (${error.message}). Defaults shown — avoid saving until resolved.`, true);
    populateChatbotForm(DEFAULT_CHATBOT_CFG);
    populateWeatherForm(DEFAULT_WEATHER_CFG);
    populateMandiApiForm(DEFAULT_MANDI_API_CFG);
    populateNewsApiForm(DEFAULT_NEWS_API_CFG);
    populateAppControlsForm(DEFAULT_APP_CONTROLS);
    return;
  }

  appSettingsAvailable = true;
  document.getElementById("settings-schema-warning")?.classList.add("hidden");

  const map = {};
  (data || []).forEach((row) => {
    map[row.key] = row.value || {};
  });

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
    temperature: Number(document.getElementById("ai-temperature").value || 0.4),
    history_turns: Number(document.getElementById("ai-history-turns").value || 6)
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
    const genCfg = { temperature: cfg.temperature, maxOutputTokens: 280 };
    if (/2\.5|3\./i.test(modelName)) genCfg.thinkingConfig = { thinkingBudget: 0 };
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemText }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: genCfg
      })
    });
    const { json, text: rawText } = await safeReadJson(res);
    if (!res.ok) throw new Error(json?.error?.message || rawText.slice(0, 140) || `HTTP ${res.status}`);
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n").trim();
    if (!text) throw new Error("Gemini returned an empty response.");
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
          system_prompt: allowDirect ? cfg.system_prompt : "",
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
    "app_settings"
  ];

  const tableChecks = await Promise.all(
    tables.map(async (tbl) => {
      const { count, error } = await db.from(tbl).select("*", { count: "exact", head: true });
      return { tbl, ok: !error, count: count ?? 0, error: error?.message };
    })
  );

  const rpcCheck = await db.rpc("get_product_interest_counts");
  let weatherStatus = "";
  try {
    weatherStatus = await testWeatherProvider(readWeatherForm());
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
        <strong>Weather API</strong>
        <span class="badge ${weatherStatus.includes("OK") ? "badge-up" : "badge-down"}">${escapeHtml(weatherStatus)}</span>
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

async function loadAdminProfiles() {
  const listEl = document.getElementById("admin-profiles-list");
  if (!listEl || !db) return;
  listEl.innerHTML = `<p class="muted">Loading user profiles...</p>`;

  const { data, error } = await db
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    listEl.innerHTML = `<p class="badge badge-down">Error loading profiles: ${escapeHtml(error.message)}</p>`;
    return;
  }

  profilesCache = data || [];
  if (profilesCache.length === 0) {
    listEl.innerHTML = `<p class="muted">No user profiles registered yet.</p>`;
    return;
  }

  listEl.innerHTML = profilesCache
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

        const existingKeys = new Set(
          dbExisting.map((r) => `${(r.mandi_name || "").toLowerCase()}|${normVarietyKey(r.variety)}|${r.price_date || ""}`)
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
          price_date: r.price_date
        }));

        const batchSeen = new Set();
        const insertPayload = candidates.filter((r) => {
          const k = `${r.mandi_name.toLowerCase()}|${normVarietyKey(r.variety)}|${r.price_date}`;
          if (existingKeys.has(k) || batchSeen.has(k)) return false;
          batchSeen.add(k);
          return true;
        });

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
        maintenance_msg_en: document.getElementById("maintenance-msg-en").value.trim()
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
  initCropsManager();
  initMandiManager();
  initSchemesManager();
  initPortalLinksManager();
  initVideosAndNewsManager();
  initProductsManager();
  initChatbotManager();
  initApisAndSystemManager();
  checkExistingSession();
  console.log("KisanG Admin Portal (All Modules Ready).");
});
