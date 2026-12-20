// ==========================================================================
// KisanG — Bilingual Engine (Phase 2 + Phase 4 + Phase 6 AI & Voice Keys)
// Default language: Hindi ('hi'). Switchable to English ('en').
// ==========================================================================

const KISANG_LANG_KEY = "kisang_lang";
const DEFAULT_LANG = "hi";

const KISANG_DICT = {
  hi: {
    // Brand & Header
    "app.name": "KisanG — किसान जी",
    "header.location_default": "स्थान चुनें",
    "header.lang_toggle": "EN",

    // Bottom Navigation (5 tabs)
    "nav.home": "होम",
    "nav.mandi": "मंडी भाव",
    "nav.videos": "वीडियो",
    "nav.schemes": "योजनाएं",
    "nav.account": "खाता",

    // Floating AI Assistant & Drawer (Phase 6)
    "ai.fab": "AI मित्र",
    "ai.title": "KisanG AI Mitra",
    "ai.subtitle": "फसल, मौसम, मंडी या योजना के बारे में पूछें",
    "ai.placeholder": "अपनी फसल या खेती के बारे में पूछें...",
    "ai.send": "भेजें",
    "ai.mic_label": "बोलकर पूछें",
    "ai.listening": "बोलिए... सुन रहे हैं",
    "ai.mic_unsupported": "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया लिखकर पूछें।",
    "ai.welcome": "नमस्ते! मैं KisanG AI Mitra हूँ। अपनी फसल, सिंचाई, खाद, मंडी भाव या सरकारी योजनाओं के बारे में पूछें।",
    "ai.chip_spray": "छिड़काव व सिंचाई सलाह",
    "ai.chip_mandi": "मंडी भाव कैसे देखें?",
    "ai.chip_schemes": "योजनाओं के दस्तावेज़",

    // Home Screen
    "home.weather_title": "आज का मौसम",
    "home.rain_chance": "बारिश के आसार",
    "home.wind": "हवा की रफ़्तार",
    "home.spray_tip_safe": "दवा छिड़काव के लिए मौसम सही है।",
    "home.spray_tip_wind": "हवा तेज़ है, अभी दवा छिड़काव न करें।",
    "home.tile_mandi": "आज का मंडी भाव",
    "home.tile_mandi_sub": "नज़दीकी व लाइव रेट",
    "home.tile_schemes": "सरकारी योजनाएं",
    "home.tile_schemes_sub": "केंद्र, राज्य व पोर्टल",
    "home.tile_eligibility": "पात्रता जांचें",
    "home.tile_eligibility_sub": "1 मिनट में जांच",
    "home.tile_products": "हमारे उत्पाद",
    "home.tile_products_sub": "किसानजी स्टोर व अपडेट",
    "home.news_title": "खेती की ताज़ा खबरें",

    // Dynamic Loaders
    "loader.weather_title": "ताज़ा मौसम लाया जा रहा है...",
    "loader.weather_sub": "तापमान, बारिश और हवा की रफ़्तार जुड़ रही है",
    "loader.news_title": "ताज़ा खेती खबरें आ रही हैं...",
    "loader.news_sub": "सरकारी सूचनाएं और कृषि अपडेट लोड हो रहे हैं",
    "loader.mandi_title": "नज़दीकी मंडी के भाव खोजे जा रहे हैं...",
    "loader.mandi_sub": "फसल दर, न्यूनतम-अधिकतम और दूरी मिलान हो रहा है",
    "loader.schemes_title": "सरकारी योजनाएं लोड हो रही हैं...",
    "loader.schemes_sub": "दस्तावेज़ व आधिकारिक पोर्टल तैयार हो रहे हैं",
    "loader.videos_title": "खेती के वीडियो तैयार हो रहे हैं...",
    "loader.products_title": "किसानजी उत्पाद लोड हो रहे हैं...",

    // Smart Crop Care & Advanced Weather
    "care.title": "स्मार्ट फसल केयर",
    "care.home_title": "स्मार्ट फसल केयर",
    "care.home_subtitle": "बुवाई से कटाई तक सिंचाई, खाद और रोग सलाह",
    "care.home_cta": "पूरी गाइड देखें →",
    "care.select_crop": "अपनी फसल चुनें",
    "care.edit_crops": "+ फसल जोड़ें/बदलें",
    "care.sowing_date": "बुवाई की तारीख (वैकल्पिक)",
    "care.stage_label": "फसल की अभी की अवस्था",
    "care.stage_sowing": "1. बुवाई व खेत तैयारी",
    "care.stage_early": "2. जड़ व पहली सिंचाई",
    "care.stage_vegetative": "3. पौधे की बढ़वार व कल्ले",
    "care.stage_flowering": "4. फूल व दाना भरना",
    "care.stage_harvest": "5. फसल पकना, कटाई व मंडी",
    "care.area_label": "खेत का क्षेत्रफल",
    "care.unit_label": "इकाई",
    "care.unit_acre": "एकड़",
    "care.unit_bigha": "बीघा",
    "care.gemini_btn": "✨ KisanG AI Mitra से सलाह पाएं",
    "care.photo_btn": "📷 पत्ती/रोग फोटो जांचें",
    "care.ask_ai_btn": "💬 AI चैट",
    "care.mandi_btn": "🌾 मंडी भाव देखें",
    "care.timeline_title": "बुवाई से कटाई तक चरणबद्ध देखभाल",
    "weather.tap_details": "हर घंटे व 7 दिन का मौसम देखें →",
    "weather.adv_title": "विस्तृत मौसम पूर्वानुमान",
    "weather.hourly_title": "अगले 24 घंटे का मौसम",
    "weather.daily_title": "आने वाले 7 दिन का मौसम",
    "weather.refresh_label": "मौसम ताज़ा करें",
    "ai.photo_label": "फसल की फोटो जांचें",
    "ai.clear_label": "चैट साफ़ करें",
    "ai.photo_attached": "फोटो जुड़ी",
    "mandi.refresh_label": "मंडी भाव ताज़ा करें",
    "common.close": "बंद करें",

    // Auth Gate & Onboarding
    "auth.checking": "आपका खाता जांचा जा रहा है...",
    "auth.badge": "🇮🇳 भारतीय किसानों का स्मार्ट साथी",
    "auth.welcome_title": "किसानजी में आपका स्वागत है",
    "auth.welcome_sub": "सटीक मौसम, नज़दीकी मंडी भाव, सरकारी योजनाएं और AI फसल सलाह पाने के लिए मोबाइल नंबर से लॉगिन करें।",
    "auth.mandatory_note": "सुरक्षा व आपकी फसल जानकारी सहेजने के लिए OTP लॉगिन आवश्यक है।",
    "account.login_heading": "मोबाइल OTP लॉगिन",
    "account.otp_placeholder": "OTP कोड",
    "account.default_name": "किसान मित्र",
    "account.verified_badge": "✓ सत्यापित",
    "onb.title": "अपनी किसान प्रोफ़ाइल पूरी करें",
    "onb.subtitle": "यह जानकारी एक बार सहेजने पर हर बार लॉगिन करने पर अपने आप लोड होगी।",
    "onb.location_label": "अपना क्षेत्र चुनें *",
    "onb.save_continue": "सहेजें और ऐप शुरू करें →",
    "crops.search_placeholder": "फसल खोजें (जैसे गेहूं, धान, मूंग)...",
    "crops.selected_count": "चुनी गई फसलें",
    "crops.empty_cat": "इस श्रेणी में कोई फसल नहीं मिली।",

    // Mandi Bhav Screen
    "mandi.title": "मंडी भाव",
    "mandi.search_placeholder": "फसल या मंडी खोजें...",
    "mandi.saved_only": "पसंदीदा मंडी",
    "mandi.modal_price": "मॉडल भाव",
    "mandi.min_max": "न्यूनतम - अधिकतम",
    "mandi.per_quintal": "प्रति क्विंटल",
    "mandi.share_wa": "WhatsApp पर भेजें",
    "mandi.change_location": "स्थान बदलें",
    "mandi.all_mandis": "सभी निकटतम मंडियां",
    "mandi.filter_this": "इसी मंडी की फसलें",
    "mandi.empty": "अभी कोई मंडी भाव उपलब्ध नहीं है।",

    // Schemes Screen
    "schemes.title": "सरकारी योजनाएं व पोर्टल",
    "schemes.central": "केंद्र सरकार",
    "schemes.state": "राज्य सरकार",
    "schemes.docs_needed": "जरूरी कागज़ात",
    "schemes.external_note": "यह सरकारी वेबसाइट बाहर खुलेगी। वापस आने के लिए बैक दबाएं।",
    "schemes.show_all_states": "सभी राज्य देखें",
    "schemes.empty": "इस हिस्से में अभी कोई योजना नहीं है।",

    // Eligibility & Support
    "elig.subtitle": "PM-KISAN, फसल बीमा, KCC और उपार्जन के लिए अपनी पात्रता तुरंत जांचें:",
    "elig.q1": "1. क्या आपके नाम या परिवार के पास खेती की ज़मीन है?",
    "elig.q2": "2. क्या आपका बैंक खाता आधार से लिंक (e-KYC) है?",
    "elig.q3": "3. क्या आप इनकम टैक्स (आयकर) भरते हैं?",
    "elig.q4": "4. क्या आपको खेती के लिए लोन / किसान क्रेडिट कार्ड (KCC) चाहिए?",
    "elig.yes": "हाँ",
    "elig.no": "नहीं",
    "elig.check_btn": "पात्रता देखें",
    "support.title": "किसान सहायता केंद्र",

    // Location Page
    "location.page_title": "अपना स्थान चुनें",
    "location.gps_heading": "ऑटो GPS लोकेशन",
    "location.manual_heading": "सभी राज्य व ज़िले",
    "location.district_search_label": "ज़िला खोजें (वैकल्पिक)",
    "location.district_search_placeholder": "ज़िले का नाम लिखें...",
    "location.save_apply": "स्थान सहेजें व लागू करें",
    "common.alert": "⚠️ अलर्ट",
    "common.active": "सक्रिय",
    "account.otp_verified": "OTP सत्यापित",
    "mandi.empty_saved": "पसंदीदा मंडियों के लिए अभी कोई भाव नहीं मिला।",
    "mandi.empty_search": "खोज से मेल खाने वाला कोई मंडी भाव नहीं मिला।",
    "mandi.reset_filters": "फ़िल्टर साफ़ करें",

    // Videos & Products
    "videos.title": "खेती के वीडियो",
    "videos.tap_to_play": "वीडियो चलाने के लिए टैप करें",
    "products.title": "हमारे उत्पाद (जल्द आ रहा है)",
    "products.coming_soon": "जल्द आ रहा है",
    "products.notify_me": "सूचना पाएं",
    "products.notified": "सूचना चालू है",

    // Account & Onboarding (Phase 4)
    "account.title": "मेरा खाता",
    "account.phone_label": "मोबाइल नंबर (+91)",
    "account.phone_placeholder": "10 अंकों का मोबाइल नंबर",
    "account.otp_label": "6 अंकों का OTP दर्ज करें",
    "account.otp_sent": "आपके नंबर पर OTP भेज दिया गया है।",
    "account.send_otp": "OTP भेजें",
    "account.verify_otp": "OTP सत्यापित करें",
    "account.resend_otp": "OTP दोबारा भेजें",
    "account.hero_login": "OTP लॉगिन",
    "account.change_number": "नंबर बदलें",
    "account.logged_in_as": "लॉग इन नंबर",
    "account.logout": "लॉग आउट",
    "perms.title": "ऐप अनुमतियाँ",
    "perms.subtitle": "तेज़ मौसम, मंडी भाव, वॉइस AI, पत्ती फोटो और ज़रूरी अलर्ट के लिए",
    "perms.loc": "लोकेशन",
    "perms.notif": "नोटिफिकेशन",
    "perms.mic": "माइक्रोफ़ोन",
    "perms.cam": "कैमरा",
    "perms.grant_all": "सभी अनुमतियाँ चालू करें",
    "perms.granted": "चालू ✓",
    "perms.missing": "बंद",
    "notif.title": "किसान अलर्ट और सूचनाएं",
    "notif.subtitle": "मंडी भाव, मौसम चेतावनी और सरकारी सूचनाएं",
    "notif.enable_prompt": "नए मंडी व मौसम अलर्ट पाने के लिए नोटिफिकेशन चालू करें",
    "notif.enable_btn": "चालू करें",
    "notif.empty": "अभी कोई नई सूचना नहीं है।",
    "notif.tap_open": "खोलने के लिए टैप करें →",
    "account.profile_title": "किसान विवरण व फसलें",
    "account.saved_location_label": "सहेजा गया स्थान",
    "account.name_label": "आपका नाम",
    "account.name_placeholder": "अपना पूरा नाम लिखें",
    "account.crops_label": "मुख्य फसलें चुनें",
    "account.gps_reason": "आपके खेत के पास का मौसम और सही मंडी भाव दिखाने के लिए लोकेशन जरूरी है।",
    "account.use_gps": "वर्तमान GPS लोकेशन लें",
    "account.manual_location_note": "यदि लोकेशन बंद है या नहीं मिल रही है, तो नीचे से अपना राज्य और ज़िला चुनें:",
    "account.state_label": "राज्य चुनें",
    "account.state_placeholder": "-- राज्य चुनें --",
    "account.district_label": "ज़िला चुनें",
    "account.district_placeholder": "-- ज़िला चुनें --",
    "account.save_profile": "प्रोफ़ाइल सहेजें",
    "account.profile_saved": "प्रोफ़ाइल और स्थान सहेजा गया।",

    // Shared / Offline
    "common.back": "← वापस",
    "common.last_updated": "आखिरी अपडेट",
    "common.offline_banner": "इंटरनेट बंद है — पहले से सहेजी जानकारी दिख रही है।",
    "common.loading": "लोड हो रहा है..."
  },

  en: {
    // Brand & Header
    "app.name": "KisanG",
    "header.location_default": "Select Location",
    "header.lang_toggle": "हिंदी",

    // Bottom Navigation (5 tabs)
    "nav.home": "Home",
    "nav.mandi": "Mandi Bhav",
    "nav.videos": "Videos",
    "nav.schemes": "Schemes",
    "nav.account": "Account",

    // Floating AI Assistant & Drawer (Phase 6)
    "ai.fab": "AI Mitra",
    "ai.title": "KisanG AI Mitra",
    "ai.subtitle": "Ask about crops, weather, mandi prices, or schemes",
    "ai.placeholder": "Ask about your crop or farming...",
    "ai.send": "Send",
    "ai.mic_label": "Speak your question",
    "ai.listening": "Speak now... listening",
    "ai.mic_unsupported": "Voice input isn't supported in this browser. Type your question instead.",
    "ai.welcome": "Namaste! I'm KisanG AI Mitra. Ask about crop care, irrigation, spraying, mandi rates, or government schemes.",
    "ai.chip_spray": "Spraying & irrigation tip",
    "ai.chip_mandi": "How to check Mandi Bhav?",
    "ai.chip_schemes": "Documents for schemes",

    // Home Screen
    "home.weather_title": "Today's Weather",
    "home.rain_chance": "Rain Chance",
    "home.wind": "Wind Speed",
    "home.spray_tip_safe": "Conditions look good for spraying.",
    "home.spray_tip_wind": "High wind—avoid pesticide spraying.",
    "home.tile_mandi": "Today's Mandi Bhav",
    "home.tile_mandi_sub": "Nearby & live rates",
    "home.tile_schemes": "Govt Schemes",
    "home.tile_schemes_sub": "Portals & benefits",
    "home.tile_eligibility": "Check Eligibility",
    "home.tile_eligibility_sub": "1-minute quick check",
    "home.tile_products": "Our Products",
    "home.tile_products_sub": "KisanG store & alerts",
    "home.news_title": "Agri News & Updates",

    // Dynamic Loaders
    "loader.weather_title": "Fetching live weather...",
    "loader.weather_sub": "Checking temperature, rain chance & wind speed",
    "loader.news_title": "Loading agri news & alerts...",
    "loader.news_sub": "Bringing state & farming updates",
    "loader.mandi_title": "Fetching nearest mandi rates...",
    "loader.mandi_sub": "Sorting crops, modal prices & distance",
    "loader.schemes_title": "Loading government schemes...",
    "loader.schemes_sub": "Preparing official portals & document lists",
    "loader.videos_title": "Loading farming videos...",
    "loader.products_title": "Loading KisanG products...",

    // Smart Crop Care & Advance Weather
    "care.title": "Smart Crop Care",
    "care.home_title": "Smart Crop Care",
    "care.home_subtitle": "Start-to-harvest irrigation, fertilizer & pest guide",
    "care.home_cta": "Open Care Plan →",
    "care.select_crop": "Select Crop",
    "care.edit_crops": "+ Add / Change Crops",
    "care.sowing_date": "Sowing Date (optional)",
    "care.stage_label": "Current Stage",
    "care.stage_sowing": "1. Sowing & Land Prep",
    "care.stage_early": "2. Root & 1st Irrigation",
    "care.stage_vegetative": "3. Vegetative Growth",
    "care.stage_flowering": "4. Flowering & Grain Fill",
    "care.stage_harvest": "5. Maturity & Harvest",
    "care.area_label": "Field Area",
    "care.unit_label": "Unit",
    "care.unit_acre": "Acre",
    "care.unit_bigha": "Bigha",
    "care.gemini_btn": "✨ Get KisanG AI Mitra Plan",
    "care.photo_btn": "📷 Scan Leaf Photo",
    "care.ask_ai_btn": "💬 Ask AI",
    "care.mandi_btn": "🌾 Check Mandi Rates",
    "care.timeline_title": "End-to-End Stage Care Roadmap",
    "weather.tap_details": "Hourly & 7-Day Forecast →",
    "weather.adv_title": "Advanced Farm Weather",
    "weather.hourly_title": "Next 24 Hours Forecast",
    "weather.daily_title": "7-Day Detailed Forecast",
    "weather.refresh_label": "Refresh weather",
    "ai.photo_label": "Analyze crop photo",
    "ai.clear_label": "Clear chat",
    "ai.photo_attached": "Photo attached",
    "mandi.refresh_label": "Refresh Mandi Bhav",
    "common.close": "Close",

    // Auth Gate & Onboarding
    "auth.checking": "Checking your account...",
    "auth.badge": "🇮🇳 Smart Companion for Indian Farmers",
    "auth.welcome_title": "Welcome to KisanG",
    "auth.welcome_sub": "Sign in with your mobile OTP for accurate local weather, live mandi rates, govt schemes, and AI crop guidance.",
    "auth.mandatory_note": "Mobile OTP sign-in is required to protect and sync your farm profile.",
    "account.login_heading": "Mobile OTP Sign-In",
    "account.otp_placeholder": "Enter OTP",
    "account.default_name": "KisanG Farmer",
    "account.verified_badge": "✓ Verified",
    "onb.title": "Complete Your Farmer Profile",
    "onb.subtitle": "Save these details once and they will auto-load every time you sign in.",
    "onb.location_label": "Select Your Location *",
    "onb.save_continue": "Save & Continue to App →",
    "crops.search_placeholder": "Search crop (e.g. Wheat, Paddy, Moong)...",
    "crops.selected_count": "Selected Crops",
    "crops.empty_cat": "No crops matched in this category.",

    // Mandi Bhav Screen
    "mandi.title": "Mandi Bhav",
    "mandi.search_placeholder": "Search crop or mandi...",
    "mandi.saved_only": "Saved Mandis",
    "mandi.modal_price": "Modal Price",
    "mandi.min_max": "Min - Max",
    "mandi.per_quintal": "per quintal",
    "mandi.share_wa": "Share on WhatsApp",
    "mandi.change_location": "Change Location",
    "mandi.all_mandis": "All Nearby Mandis",
    "mandi.filter_this": "Only this mandi",
    "mandi.empty": "No mandi prices available right now.",

    // Schemes Screen
    "schemes.title": "Government Schemes & Portals",
    "schemes.central": "Central Govt",
    "schemes.state": "State Govt",
    "schemes.docs_needed": "Documents Required",
    "schemes.external_note": "Opens official government portal externally. Press Back to return.",
    "schemes.show_all_states": "Show All States",
    "schemes.empty": "No schemes available in this tab yet.",

    // Eligibility & Support
    "elig.subtitle": "Check individual eligibility for PM-KISAN, PMFBY Crop Insurance, KCC & State Procurement:",
    "elig.q1": "1. Do you own agricultural land?",
    "elig.q2": "2. Is your bank account Aadhaar-linked (e-KYC)?",
    "elig.q3": "3. Do you pay Income Tax?",
    "elig.q4": "4. Do you want a crop loan / Kisan Credit Card (KCC)?",
    "elig.yes": "Yes",
    "elig.no": "No",
    "elig.check_btn": "Check Eligibility",
    "support.title": "Kisan Help & Support",

    // Location Page
    "location.page_title": "Select Your Location",
    "location.gps_heading": "Auto GPS Location",
    "location.manual_heading": "All States & Districts (India)",
    "location.district_search_label": "Search District (optional)",
    "location.district_search_placeholder": "Type district name...",
    "location.save_apply": "Save & Apply Location",

    // Videos & Products
    "videos.title": "Farming Videos",
    "videos.tap_to_play": "Tap to play video",
    "products.title": "Our Products (Coming Soon)",
    "products.coming_soon": "Coming Soon",
    "products.notify_me": "Notify Me",
    "products.notified": "Notified",

    // Account & Onboarding (Phase 4)
    "account.title": "My Account",
    "account.phone_label": "Mobile Number (+91)",
    "account.phone_placeholder": "10-digit mobile number",
    "account.otp_label": "Enter 6-digit OTP",
    "account.otp_sent": "OTP has been sent to your phone.",
    "account.send_otp": "Send OTP",
    "account.verify_otp": "Verify OTP",
    "account.resend_otp": "Resend OTP",
    "account.hero_login": "Sign In",
    "account.change_number": "Change Number",
    "account.logged_in_as": "Signed in as",
    "account.logout": "Log Out",
    "perms.title": "App Permissions",
    "perms.subtitle": "For live local weather, mandi rates, Voice AI, crop photos & alerts",
    "perms.loc": "Location",
    "perms.notif": "Notifications",
    "perms.mic": "Microphone",
    "perms.cam": "Camera",
    "perms.grant_all": "Allow All Permissions",
    "perms.granted": "Allowed ✓",
    "perms.missing": "Needed",
    "notif.title": "Farmer Alerts & Notifications",
    "notif.subtitle": "Mandi updates, weather warnings & official advisories",
    "notif.enable_prompt": "Enable notifications to receive urgent mandi & weather alerts",
    "notif.enable_btn": "Enable Alerts",
    "notif.empty": "No alerts or notifications yet.",
    "notif.tap_open": "Tap to open →",
    "account.profile_title": "Farmer Profile & Crops",
    "account.saved_location_label": "Saved Location",
    "account.name_label": "Your Name",
    "account.name_placeholder": "Enter your full name",
    "account.crops_label": "Select Primary Crops",
    "account.gps_reason": "Location is used to show accurate weather for your area and nearby mandi rates.",
    "account.use_gps": "Detect GPS Location",
    "account.manual_location_note": "If GPS is off or unavailable, select your State and District below:",
    "account.state_label": "Select State",
    "account.state_placeholder": "-- Select State --",
    "account.district_label": "Select District",
    "account.district_placeholder": "-- Select District --",
    "account.save_profile": "Save Profile",
    "account.profile_saved": "Profile and location saved.",

    // Shared / Offline
    "common.back": "← Back",
    "common.alert": "⚠️ Alert",
    "common.active": "Active",
    "account.otp_verified": "OTP Verified",
    "mandi.empty_saved": "No mandi rates found for your saved mandis.",
    "mandi.empty_search": "No mandi prices match your search.",
    "mandi.reset_filters": "Reset Filters",
    "common.last_updated": "Last updated",
    "common.offline_banner": "You are offline — showing cached data.",
    "common.loading": "Loading..."
  }
};

function getLang() {
  try {
    const saved = localStorage.getItem(KISANG_LANG_KEY);
    return saved && KISANG_DICT[saved] ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function setLang(lang) {
  const next = KISANG_DICT[lang] ? lang : DEFAULT_LANG;
  try {
    localStorage.setItem(KISANG_LANG_KEY, next);
  } catch {
    // ignore storage-restricted WebView contexts
  }
  document.documentElement.lang = next;
  return next;
}

function t(key, lang = getLang()) {
  const pack = KISANG_DICT[lang] || KISANG_DICT[DEFAULT_LANG];
  return pack[key] ?? KISANG_DICT[DEFAULT_LANG][key] ?? key;
}

document.documentElement.lang = getLang();
console.log("KisanG i18n initialized. Active lang:", getLang());
