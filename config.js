// ==========================================================================
// KisanG — Supabase Public Client Config (Step 1.1)
// Only use the public Project URL and anon key here.
// NEVER put your service_role / secret key in frontend files.
// ==========================================================================

const SUPABASE_URL = "https://iymwgsswxxytkaizgngn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vR69g-n9p1mb51viuPwt6A_ZOvqDb2p";

// Public MSG91 OTP Widget configuration (client-safe widgetId + tokenAuth;
// secret master authkey lives only in Supabase Edge Function secrets).
const MSG91_OTP_CONFIG = {
  provider: "msg91_widget",
  widgetId: "366c746e4376343535323834",
  tokenAuth: "601916TStVfzC56b27e6ffP1"
};

// Isolate admin and farmer auth storage keys so testing farmer OTP in index.html
// never overwrites the signed-in admin session in admin.html.
const isAdminPortalPage = /(?:^|[\\/])admin(?:\.html)?\/?$/i.test(window.location.pathname) ||
  Boolean(document.querySelector("#admin-login-form, #admin-dashboard-view"));

// Create a single shared Supabase client for app.js or admin.js
const db = window.supabase?.createClient
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storageKey: isAdminPortalPage ? "kisang-admin-auth" : "kisang-farmer-auth"
      }
    })
  : null;

if (db) {
  console.log("KisanG Supabase client initialized.");
} else {
  console.error("KisanG Supabase SDK failed to load; running without database client.");
}
