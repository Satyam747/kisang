// ==========================================================================
// KisanG — Smart Crop Care Offline Agronomy Engine (Zero-Cost Rules Pack)
// Start-to-finish care plans (Sowing -> Harvest) in Hindi & English with
// field-size dose scaling and live weather awareness.
// ==========================================================================

const CROP_CARE_STAGE_KEYS = [
  { key: "sowing", daysLabelHi: "0–15 दिन", daysLabelEn: "Days 0–15", hi: "1. खेत तैयारी व बुवाई", en: "1. Land Prep & Sowing" },
  { key: "early", daysLabelHi: "16–35 दिन", daysLabelEn: "Days 16–35", hi: "2. जड़ बनना व पहली सिंचाई", en: "2. Root & 1st Irrigation" },
  { key: "vegetative", daysLabelHi: "36–60 दिन", daysLabelEn: "Days 36–60", hi: "3. पौधे की बढ़वार व पोषण", en: "3. Vegetative Growth" },
  { key: "flowering", daysLabelHi: "61–90 दिन", daysLabelEn: "Days 61–90", hi: "4. फूल व दाना/फली भरना", en: "4. Flowering & Pod/Grain" },
  { key: "harvest", daysLabelHi: "91+ दिन", daysLabelEn: "Days 91+", hi: "5. फसल पकना, कटाई व मंडी", en: "5. Maturity & Harvest" }
];

const CROP_CARE_GUIDES = {
  wheat: {
    durationDays: 125,
    seedKgPerAcre: 45,
    stages: {
      sowing: {
        dayRange: [0, 15],
        hi: {
          summary: "गहरी जुताई कर भुरभुरी मिट्टी तैयार करें और समय पर बुवाई करें।",
          irrigation: "पलेवा (बुवाई पूर्व सिंचाई) के बाद पर्याप्त नमी में बुवाई करें।",
          fertilizer: "बुवाई समय प्रति एकड़ DAP 50 किग्रा + पोटाश (MOP) 20 किग्रा + जिंक सल्फेट 5 किग्रा दें।",
          care: "कार्बोक्सिन + थिरम (2 ग्राम/किग्रा बीज) से बीजोपचार करें। कतार से कतार दूरी 20–22 सेमी रखें।"
        },
        en: {
          summary: "Prepare fine tilth after pre-sowing moisture conservation and sow on time.",
          irrigation: "Sow in optimal pre-sowing soil moisture (palewa) so germination exceeds 85%.",
          fertilizer: "Basal per acre: DAP 50 kg + MOP 20 kg + Zinc Sulphate 5 kg drilled below seed.",
          care: "Treat seed with Carboxin + Thiram (2 g/kg seed). Maintain 20–22 cm row spacing."
        }
      },
      early: {
        dayRange: [16, 35],
        hi: {
          summary: "21–25 दिन की CRI (ताज जड़) अवस्था गेहूं में उपज के लिए सबसे महत्वपूर्ण है।",
          irrigation: "21–25 दिन पर पहली हल्की सिंचाई अवश्य करें — इसमें देरी से कल्ले कम बनते हैं।",
          fertilizer: "पहली सिंचाई के बाद नमी में यूरिया 35 किग्रा/एकड़ की पहली टॉप ड्रेसिंग करें।",
          care: "सकरी व चौड़ी पत्ती के खरपतवार हेतु 25–30 दिन पर कृषि विशेषज्ञ की सलाह से नियंत्रण करें।"
        },
        en: {
          summary: "Crown Root Initiation (Days 21–25) determines tillers and final grain yield.",
          irrigation: "Give critical 1st light irrigation at 21–25 days; delay reduces tillering sharply.",
          fertilizer: "Top-dress Urea 35 kg/acre in moist soil 2–3 days after 1st irrigation.",
          care: "Inspect for early weeds (Phalaris minor / Chenopodium) at Days 25–30."
        }
      },
      vegetative: {
        dayRange: [36, 65],
        hi: {
          summary: "कल्ले फूटने व गाभा अवस्था में संतुलित नाइट्रोजन और पोटाश जरूरी है।",
          irrigation: "45–50 दिन (कल्ले) व 60–65 दिन (गांठ बनते समय) हल्की सिंचाई करें।",
          fertilizer: "45 दिन पर यूरिया 30 किग्रा/एकड़ की अंतिम खुराक दें। पीलापन दिखने पर 1% NPK 19:19:19 का छिड़काव करें।",
          care: "माहू (Aphid) या पीला रतुआ के शुरुआती लक्षण पत्तियों पर जांचते रहें।"
        },
        en: {
          summary: "Tillering and jointing stage needs balanced Nitrogen and disease monitoring.",
          irrigation: "Irrigate at Days 45–50 (late tillering) and Days 60–65 (booting).",
          fertilizer: "Apply final Urea split 30 kg/acre at Day 45. Use 1% NPK 19:19:19 foliar spray if yellowing appears.",
          care: "Monitor lower leaves for Yellow Rust streaks and shoot aphids during cool cloudy days."
        }
      },
      flowering: {
        dayRange: [66, 100],
        hi: {
          summary: "बाली निकलते व दूधिया दाना भरते समय नमी की कमी न आने दें।",
          irrigation: "80–85 दिन (फूल) और 95–100 दिन (दूधिया दाना) पर सिंचाई करें; तेज़ हवा में सिंचाई टालें वरना फसल गिर सकती है।",
          fertilizer: "इस अवस्था में यूरिया न डालें। दाना चमकदार व वजनी बनाने हेतु 0:52:34 (1 किग्रा/एकड़) का छिड़काव उपयोगी है।",
          care: "चेपा/माहू व गेरुआ रोग दिखे तो शांत हवा में अनुशंसित छिड़काव करें।"
        },
        en: {
          summary: "Protect flowering and milky grain filling from moisture stress and lodging.",
          irrigation: "Irrigate at Days 80–85 (flowering) & Days 95–100 (milky grain), avoiding windy evenings to prevent lodging.",
          fertilizer: "Avoid soil Urea now; foliar spray of 0:52:34 (1 kg/acre) supports bold grain filling.",
          care: "Check earheads for aphids and rust pustules; spray only when wind is calm."
        }
      },
      harvest: {
        dayRange: [101, 145],
        hi: {
          summary: "दाना सख्त होने पर सिंचाई बंद करें और सही नमी पर कटाई करें।",
          irrigation: "कटाई से 12–15 दिन पहले सिंचाई पूरी तरह बंद कर दें।",
          fertilizer: "इस अवस्था में किसी खाद या छिड़काव की आवश्यकता नहीं है।",
          care: "पौधे सुनहरे पीले पड़ने व दाने में 14–16% नमी आने पर कटाई करें। भंडारण से पहले दाने को 10–12% नमी तक सुखाएं और नजदीकी मंडी भाव जांचें।"
        },
        en: {
          summary: "Stop irrigation before physiological maturity and harvest without shattering.",
          irrigation: "Stop all irrigation 12–15 days prior to harvesting.",
          fertilizer: "No fertilizer or chemical spray needed near harvest.",
          care: "Harvest when straw turns golden yellow and grains feel hard (~14% moisture). Dry to 10–12% before storage and compare nearby Mandi rates."
        }
      }
    }
  },
  soybean: {
    durationDays: 100,
    seedKgPerAcre: 32,
    stages: {
      sowing: {
        dayRange: [0, 14],
        hi: {
          summary: "अच्छी जल-निकासी वाली मिट्टी व मेड़-नाली (BBF) पद्धति से बुवाई सर्वोत्तम है।",
          irrigation: "मानसून की 75–100 मिमी वर्षा के बाद बुवाई करें; खेत में पानी भराव न होने दें।",
          fertilizer: "बुवाई समय DAP 40 किग्रा + MOP 15 किग्रा + गंधक (Sulphur) 8 किग्रा/एकड़ दें।",
          care: "बीज को पहले फफूंदनाशी फिर राइजोबियम + PSB कल्चर से उपचारित करें।"
        },
        en: {
          summary: "Sow on Broad Bed Furrow (BBF) or ridges to protect from both drought and waterlogging.",
          irrigation: "Sow after 75–100 mm monsoon rain; keep drainage channels clear.",
          fertilizer: "Basal per acre: DAP 40 kg + MOP 15 kg + Sulphur 8 kg.",
          care: "Treat seed with fungicide followed by Rhizobium + PSB biofertilizer just before sowing."
        }
      },
      early: {
        dayRange: [15, 30],
        hi: {
          summary: "शुरुआती 30 दिन तक खेत खरपतवार-मुक्त रखें और तना मक्खी से बचाएं।",
          irrigation: "यदि 12–15 दिन सूखा रहे तो हल्की जीवन रक्षक सिंचाई या स्प्रिंकलर चलाएं।",
          fertilizer: "राइजोबियम जड़ ग्रंथियां बनने पर अतिरिक्त नाइट्रोजन की आवश्यकता कम होती है।",
          care: "20–25 दिन पर डोरा/कुलपा चलाकर निराई-गुड़ाई करें; गर्डल बीटल व तना मक्खी की निगरानी करें।"
        },
        en: {
          summary: "Keep the first 30 days weed-free and monitor stem fly / girdle beetle early.",
          irrigation: "Provide light sprinkler irrigation only if a 12–15 day dry spell stresses seedlings.",
          fertilizer: "Avoid excess Urea if root nodules look pink and healthy.",
          care: "Inter-cultivate at Days 20–25; inspect drooping petioles for girdle beetle."
        }
      },
      vegetative: {
        dayRange: [31, 50],
        hi: {
          summary: "शाखाएं व कलियां निकलते समय कीट व पीला मोज़ेक रोग नियंत्रण अहम है।",
          irrigation: "बारिश न होने पर हल्की सिंचाई कर नमी बनाए रखें।",
          fertilizer: "पत्ती वृद्धि कमजोर हो तो NPK 19:19:19 (1 किग्रा/एकड़) का छिड़काव करें।",
          care: "सफेद मक्खी (पीला मोज़ेक फैलाने वाली) व पत्ती खाने वाली इल्ली के लिए पीले चिपचिपे ट्रैप (6–8/एकड़) लगाएं।"
        },
        en: {
          summary: "Branching stage requires whitefly & defoliator caterpillar control.",
          irrigation: "Maintain soil moisture during dry spells prior to flowering.",
          fertilizer: "Optional foliar spray of NPK 19:19:19 (1 kg/acre) if foliage is pale.",
          care: "Install 6–8 yellow sticky traps/acre; remove YMV-infected stunted plants early."
        }
      },
      flowering: {
        dayRange: [51, 80],
        hi: {
          summary: "फूल व फली भरने की अवस्था में जल-तनाव से सीधे उपज घटती है।",
          irrigation: "फली भरते समय बारिश न हो तो एक हल्की सिंचाई अवश्य दें।",
          fertilizer: "0:52:34 (1 किग्रा/एकड़) + बोरॉन 100 ग्राम का छिड़काव फली व दाना बढ़ाता है।",
          care: "सेमीलूपर, तम्बाकू इल्ली व फली छेदक हेतु फेरोमोन ट्रैप लगाएं व शाम के शांत समय छिड़काव करें।"
        },
        en: {
          summary: "Flowering and pod-filling are peak water and pod-borer sensitivity windows.",
          irrigation: "Ensure supplemental irrigation during R3–R6 pod filling if monsoon pauses.",
          fertilizer: "Foliar spray of 0:52:34 (1 kg/acre) + Boron 100 g improves pod set and seed weight.",
          care: "Scout for semilooper and Spodoptera larvae; spray safely in calm weather."
        }
      },
      harvest: {
        dayRange: [81, 110],
        hi: {
          summary: "90–95% फलियां भूरे-पीले रंग की होने पर तुरंत कटाई करें।",
          irrigation: "फसल पकने पर सिंचाई बंद रखें।",
          fertilizer: "कटाई पूर्व कोई खाद/रसायन न डालें।",
          care: "अधिक देरी करने पर फलियां चटकने लगती हैं। थ्रेसिंग के बाद बीज 10–11% नमी पर सुखाकर मंडी भाव देखें।"
        },
        en: {
          summary: "Harvest promptly when 90–95% of pods turn brown/yellow to prevent shattering.",
          irrigation: "No irrigation required at physiological maturity.",
          fertilizer: "None required.",
          care: "Thresh carefully without seed splitting; dry to 10–11% moisture and compare Mandi prices."
        }
      }
    }
  },
  mustard: {
    durationDays: 120,
    seedKgPerAcre: 2,
    stages: {
      sowing: {
        dayRange: [0, 15],
        hi: {
          summary: "सही गहराई (3–4 सेमी) व पालेवा नमी में बुवाई करने से शानदार जमाव होता है।",
          irrigation: "बुवाई पूर्व नमी कम हो तो पलेवा करके बुवाई करें।",
          fertilizer: "बुवाई समय SSP 100 किग्रा (या DAP 35 किग्रा + सल्फर 10 किग्रा) + MOP 15 किग्रा/एकड़ दें।",
          care: "बीज दर केवल 1.5–2 किग्रा/एकड़ रखें। 15–20 दिन पर घने पौधों की छंटाई (Thinning) करें।"
        },
        en: {
          summary: "Shallow sowing (3–4 cm) with Sulphur boosts oil content and uniform stand.",
          irrigation: "Ensure adequate moisture at sowing; avoid crusting over tiny seeds.",
          fertilizer: "Basal per acre: SSP 100 kg (supplies P + Sulphur) + MOP 15 kg + Urea 25 kg.",
          care: "Keep seed rate 1.5–2 kg/acre; thin extra plants at 15–20 days to 10–12 cm spacing."
        }
      },
      early: {
        dayRange: [16, 35],
        hi: {
          summary: "पौध विरलीकरण (Thinning) व पहली सिंचाई से मजबूत शाखाएं बनती हैं।",
          irrigation: "25–30 दिन पर पहली हल्की सिंचाई करें।",
          fertilizer: "पहली सिंचाई के बाद यूरिया 30 किग्रा/एकड़ टॉप ड्रेसिंग करें।",
          care: "आरा मक्खी व पेंटेड बग के लिए शुरुआती पत्तियों की जांच करें।"
        },
        en: {
          summary: "Thinning + 1st irrigation around Day 25–30 drives primary branching.",
          irrigation: "Give 1st light irrigation at 25–30 days.",
          fertilizer: "Top-dress Urea 30 kg/acre after 1st irrigation.",
          care: "Inspect young leaves for sawfly larvae and painted bug."
        }
      },
      vegetative: {
        dayRange: [36, 65],
        hi: {
          summary: "शाखाएं व कलियां बनते समय सफ़ेद रतुआ व पाला से बचाव करें।",
          irrigation: "फूल से पहले यदि मिट्टी सूखे तो 50–55 दिन पर हल्की सिंचाई करें।",
          fertilizer: "जिंक या सल्फर की कमी दिखे तो 0.5% घोल का छिड़काव करें।",
          care: "बादल वाले मौसम में सफेद गेरुआ व डाउनी मिल्ड्यू की निगरानी करें।"
        },
        en: {
          summary: "Budding & branching stage needs frost alertness and White Rust scouting.",
          irrigation: "Irrigate lightly at Days 50–55 if soil is dry; avoid over-irrigation.",
          fertilizer: "Apply foliar micro-nutrients only if deficiency appears.",
          care: "Watch undersides of leaves for White Rust white blisters during humid mornings."
        }
      },
      flowering: {
        dayRange: [66, 95],
        hi: {
          summary: "फूल व फलियां बनते समय माहू (चेपा / Aphid) और पाला से सबसे अधिक खतरा होता है।",
          irrigation: "65–75 दिन पर दूसरी सिंचाई फली भराव बढ़ाती है; शीतलहर/पाला में शाम को हल्की सिंचाई लाभकारी है।",
          fertilizer: "फूल अवस्था में यूरिया न डालें; 0:52:34 का हल्का छिड़काव उपयोगी है।",
          care: "माहू प्रकोप बढ़ने पर मधुमक्खियों की सुरक्षा हेतु शाम के समय अनुशंसित कीटनाशक छिड़कें।"
        },
        en: {
          summary: "Protect flowering & siliqua formation from Mustard Aphid and winter frost.",
          irrigation: "Give 2nd irrigation at Days 65–75 (siliqua development); light irrigation protects against frost.",
          fertilizer: "Avoid Urea during flowering; 0:52:34 foliar spray supports siliqua fill.",
          care: "If aphid colonies exceed threshold on top shoots, spray late afternoon after bees stop foraging."
        }
      },
      harvest: {
        dayRange: [96, 130],
        hi: {
          summary: "75–80% फलियां पीली पड़ने पर कटाई करने से दाना झड़ने व तेल हानि से बचाव होता है।",
          irrigation: "कटाई से 15 दिन पहले सिंचाई बंद करें।",
          fertilizer: "कोई खाद या छिड़काव नहीं।",
          care: "सुबह हल्की ओस में कटाई करें ताकि फलियां न चटकें; 8–9% नमी पर भंडारण व मंडी बिक्री करें।"
        },
        en: {
          summary: "Harvest when 75–80% siliquae turn yellow so pods do not shatter.",
          irrigation: "Stop irrigation 15 days before harvest.",
          fertilizer: "None required.",
          care: "Harvest in early morning hours to cut shattering losses; dry to 8–9% moisture before storage."
        }
      }
    }
  },
  gram: {
    durationDays: 115,
    seedKgPerAcre: 30,
    stages: {
      sowing: {
        dayRange: [0, 15],
        hi: {
          summary: "चना मध्यम/गहरी मिट्टी में अच्छी नमी में 5–7 सेमी गहराई पर बोएं।",
          irrigation: "खेत में जल-निकासी का ध्यान रखें; बुवाई समय सिंचाई से बचें।",
          fertilizer: "बुवाई समय DAP 40 किग्रा + गंधक 8 किग्रा/एकड़ दें।",
          care: "उकठा (Wilt) से बचाव हेतु ट्राइकोडर्मा व कार्बेन्डाजिम + राइजोबियम से बीजोपचार करें।"
        },
        en: {
          summary: "Sow Gram 5–7 cm deep into well-drained moist soil; avoid water stagnation.",
          irrigation: "Avoid irrigation immediately after sowing.",
          fertilizer: "Basal per acre: DAP 40 kg + Sulphur 8 kg.",
          care: "Treat seed with fungicide/Trichoderma against Wilt followed by Rhizobium."
        }
      },
      early: {
        dayRange: [16, 35],
        hi: {
          summary: "25–30 दिन पर खुटाई (Nipping) करने से शाखाएं और फलियां बढ़ती हैं।",
          irrigation: "आवश्यकता न हो तो सिंचाई टालें; केवल हल्की दरार व सूखे में सिंचाई दें।",
          fertilizer: "प्रारंभिक विकास के बाद यूरिया की जरूरत नहीं होती।",
          care: "30 दिन के आसपास ऊपर की कोपलें तोड़ने (खुटाई) से कल्ले अधिक आते हैं।"
        },
        en: {
          summary: "Nipping apical shoots around Day 25–30 stimulates side branching and pod yield.",
          irrigation: "Avoid excessive watering; irrigate only on visible drought cracks.",
          fertilizer: "No top-dress Urea needed.",
          care: "Monitor early cutworm and collar rot symptoms; avoid wet soil accumulation."
        }
      },
      vegetative: {
        dayRange: [36, 60],
        hi: {
          summary: "प्री-फ्लावरिंग (45 दिन) में हल्की सिंचाई व फली छेदक ट्रैप लगाएं।",
          irrigation: "45–50 दिन (फूल आने से ठीक पहले) एक हल्की सिंचाई दें; फूल आने पर सिंचाई न करें।",
          fertilizer: "बढ़वार कमजोर हो तो NPK 19:19:19 (1 किग्रा/एकड़) का छिड़काव करें।",
          care: "एकड़ में 4–5 फेरोमोन ट्रैप व पक्षियों हेतु 'T' आकार के बैठने के डंडे (Bird perches) लगाएं।"
        },
        en: {
          summary: "Pre-flowering moisture and installing bird perches cut pod-borer losses sharply.",
          irrigation: "Give 1 light irrigation at Days 45–50 just before flowering; avoid watering in peak bloom.",
          fertilizer: "Optional 1% NPK 19:19:19 foliar feed if plants look stunted.",
          care: "Install 4–5 pheromone traps and 10–15 bird perches/acre against Helicoverpa pod borer."
        }
      },
      flowering: {
        dayRange: [61, 90],
        hi: {
          summary: "फूल व घेंटिया (फली) बनते समय फली छेदक इल्ली (Pod Borer) की नियमित जांच करें।",
          irrigation: "75–80 दिन (फली भरते समय) केवल हल्की सिंचाई दें।",
          fertilizer: "2% यूरिया या 0:52:34 (1 किग्रा/एकड़) का छिड़काव फली भरने में मदद करता है।",
          care: "प्रति मीटर कतार में 1–2 छोटी इल्ली दिखते ही जैविक (NPV/नीम तेल) या अनुशंसित छिड़काव शाम को करें।"
        },
        en: {
          summary: "Pod formation requires tight Helicoverpa pod borer scouting.",
          irrigation: "Give 1 light irrigation at Day 75–80 during pod fill if soil is dry.",
          fertilizer: "Foliar spray of 0:52:34 (1 kg/acre) boosts pod weight.",
          care: "Spray Neem oil / NPV or recommended larvicide in calm evening weather if larvae exceed 1–2 per meter row."
        }
      },
      harvest: {
        dayRange: [91, 120],
        hi: {
          summary: "पत्तियां झड़ने और घेंटियां सूखकर भूरी होने पर कटाई करें।",
          irrigation: "कटाई से 15–20 दिन पहले पानी बंद करें।",
          fertilizer: "कोई खाद नहीं।",
          care: "दाने 10% नमी तक सुखाएं और ग्रेडिंग कर नजदीकी मंडी भाव जांचें।"
        },
        en: {
          summary: "Harvest when leaves drop and pods turn straw-brown and rattle inside.",
          irrigation: "Keep completely dry before harvest.",
          fertilizer: "None.",
          care: "Dry threshed grain to ~10% moisture; store airtight or sell at best Mandi rate."
        }
      }
    }
  }
};

// Shared Smart Template for all other crops (cash, pulses, oilseeds, millets, vegetables, spices & fruits)
const CROP_CARE_DEFAULTS = {
  cotton: { durationDays: 165, seedKgPerAcre: 1.8, irrigationDays: "30, 55, 80, 110", npk: "N 50 : P 25 : K 25 kg/acre", pests: "सफेद मक्खी, हरा तेला, गुलाबी सुंडी / Whitefly, Jassid, Pink Bollworm" },
  maize: { durationDays: 105, seedKgPerAcre: 8, irrigationDays: "20, 40, 60 (टैसलिंग), 75", npk: "N 50 : P 25 : K 15 + Zinc 5 kg/acre", pests: "फॉल आर्मीवर्म, तना छेदक / Fall Armyworm, Stem Borer" },
  paddy: { durationDays: 130, seedKgPerAcre: 12, irrigationDays: "रोपाई 15 दिन हल्का पानी, कल्ले व बाली पर 2–5 सेमी / Critical moisture at tillering & panicle", npk: "N 50 : P 25 : K 20 + Zinc 10 kg/acre", pests: "भूरा माहू, तना छेदक, झोंका / BPH, Stem Borer, Blast" },
  bajra: { durationDays: 85, seedKgPerAcre: 2, irrigationDays: "वर्षा आधारित; कल्ले व बाली बनते समय नमी ज़रूरी / Rainfed; critical at tillering & heading", npk: "N 32 : P 16 : K 10 kg/acre", pests: "डाउनी मिल्ड्यू, अर्गट / Downy Mildew, Ergot" },
  jowar: { durationDays: 105, seedKgPerAcre: 4, irrigationDays: "30, 55, 75 दिन पर नमी आवश्यक / 30, 55, 75 DAS if dry", npk: "N 35 : P 18 : K 15 kg/acre", pests: "शूट फ्लाई, तना छेदक / Shoot Fly, Stem Borer" },
  onion: { durationDays: 130, seedKgPerAcre: 3.5, irrigationDays: "हर 8–10 दिन हल्की सिंचाई; कटाई से 15 दिन पहले बंद / Light every 8–10d", npk: "N 40 : P 20 : K 30 + Sulphur 10 kg/acre", pests: "थ्रिप्स, बैंगनी धब्बा / Thrips, Purple Blotch" },
  garlic: { durationDays: 140, seedKgPerAcre: 200, irrigationDays: "हर 10–12 दिन हल्की सिंचाई; परिपक्वता पर बंद / Every 10–12d", npk: "N 40 : P 20 : K 25 + Sulphur 10 kg/acre", pests: "थ्रिप्स, स्टेमफिलियम झुलसा / Thrips, Blight" },
  potato: { durationDays: 100, seedKgPerAcre: 800, irrigationDays: "हर 7–10 दिन मेड़ों में हल्की सिंचाई / Light furrow every 7–10d", npk: "N 60 : P 35 : K 45 kg/acre", pests: "पछेती झुलसा, माहू / Late Blight, Aphids" },
  tomato: { durationDays: 120, seedKgPerAcre: 0.15, irrigationDays: "रोपाई के बाद हर 5–7 दिन ड्रिप/नाली / Every 5–7d", npk: "N 50 : P 30 : K 35 + Calcium/Boron", pests: "लीफ कर्ल, फल छेदक, अर्ली ब्लाइट / Leaf Curl, Fruit Borer" },
  chilli: { durationDays: 150, seedKgPerAcre: 0.25, irrigationDays: "हर 6–8 दिन हल्की सिंचाई / Light every 6–8d", npk: "N 45 : P 25 : K 25 kg/acre", pests: "थ्रिप्स, माइट्स, लीफ कर्ल / Thrips, Mites, Leaf Curl" },
  arhar: { durationDays: 160, seedKgPerAcre: 6, irrigationDays: "फूल व फली बनते समय 1–2 जीवन रक्षक सिंचाई / Bloom & Pod stage", npk: "DAP 40 : MOP 15 : Sulphur 8 kg/acre", pests: "फली छेदक, फली मक्खी, उकठा / Pod Borer, Pod Fly, Wilt" },
  moong: { durationDays: 68, seedKgPerAcre: 7, irrigationDays: "25 दिन (फूल) और 45 दिन (फली भरने) पर हल्की सिंचाई / 25 & 45 DAS light", npk: "DAP 35 : Sulphur 8 kg/acre (+ Rhizobium)", pests: "सफेद मक्खी, पीला मोज़ेक, फली छेदक / Whitefly, YMV, Pod Borer" },
  urad: { durationDays: 75, seedKgPerAcre: 7, irrigationDays: "वर्षा आधारित या फूल व फली अवस्था पर 1–2 सिंचाई / Bloom & Pod stage", npk: "DAP 35 : Sulphur 8 kg/acre (+ Rhizobium)", pests: "पीला मोज़ेक, सफेद मक्खी, रोमिल इल्ली / YMV, Whitefly, Caterpillar" },
  masoor: { durationDays: 115, seedKgPerAcre: 16, irrigationDays: "35 व 65 दिन (शाखा व फली बनते समय) / 35 & 65 DAS", npk: "DAP 40 : MOP 10 : Sulphur 8 kg/acre", pests: "माहू, उकठा, रतुआ / Aphids, Wilt, Rust" },
  groundnut: { durationDays: 115, seedKgPerAcre: 40, irrigationDays: "पेगिंग (35 दिन) व फली भरते समय (65–85 दिन) / Pegging & Pod fill", npk: "Gypsum 200 : DAP 45 : MOP 15 kg/acre", pests: "टिक्का रोग, सफेद लट, माहू / Tikka Leaf Spot, White Grub" },
  sesame: { durationDays: 85, seedKgPerAcre: 2, irrigationDays: "फूल (30 दिन) व फली (50 दिन) पर हल्की सिंचाई / Flowering & Capsule stage", npk: "N 18 : P 10 : Sulphur 8 kg/acre", pests: "फिलोडी, पत्ती लपेटक / Phyllody, Leaf Roller" },
  sugarcane: { durationDays: 330, seedKgPerAcre: 2600, irrigationDays: "गर्मी में 7–10 दिन, सर्दी में 15–20 दिन पर सिंचाई / 7–10d summer, 15–20d winter", npk: "N 100 : P 35 : K 35 kg/acre (3 खुराक)", pests: "अगेती व चोटी बेधक, लाल सड़न / Shoot/Top Borer, Red Rot" },
  turmeric: { durationDays: 240, seedKgPerAcre: 800, irrigationDays: "हर 7–10 दिन हल्की सिंचाई; कंद पकाव पर बंद / Every 7–10d until maturity", npk: "गोबर खाद + N 50 : P 25 : K 45 kg/acre", pests: "प्रकंद सड़न, पत्ती धब्बा / Rhizome Rot, Leaf Blotch" },
  coriander: { durationDays: 110, seedKgPerAcre: 6, irrigationDays: "30, 55, 80 दिन (फूल व दाने पर हल्की सिंचाई) / 30, 55, 80 DAS", npk: "N 25 : P 15 : K 10 : Sulphur 8 kg/acre", pests: "माहू, चूर्णिल आसिता (छाछ्या) / Aphids, Powdery Mildew" },
  cumin: { durationDays: 115, seedKgPerAcre: 5, irrigationDays: "बुवाई, 25, 50, 75 दिन हल्की सिंचाई / Light at 0, 25, 50, 75 DAS", npk: "N 15 : P 10 + Micro nutrients/acre", pests: "झुलसा, माहू, उकठा / Blight, Aphids, Wilt" },
  banana: { durationDays: 365, seedKgPerAcre: 1200, irrigationDays: "ड्रिप द्वारा हर 2–3 दिन या नाली हर 6–8 दिन / Drip every 2–3d", npk: "N 110 : P 35 : K 130 kg/acre (टुकड़ों में)", pests: "सिगाटोका, पनामा उकठा, राइज़ोम वीविल / Sigatoka, Panama Wilt" },
  mango: { durationDays: 365, seedKgPerAcre: 40, irrigationDays: "फल लगने से तुड़ाई तक हर 12–15 दिन / Fruit set to harvest every 12–15d", npk: "गोबर खाद + परिपक्व पेड़ NPK प्रति वर्ष", pests: "आम का भुनगा (हॉपर), चूर्णिल आसिता / Mango Hopper, Powdery Mildew" }
};

function normalizeCareCropKey(rawKeyOrName) {
  const s = String(rawKeyOrName || "").trim().toLowerCase();
  if (!s) return "wheat";
  if (s.includes("wheat") || s.includes("गेहूं") || s.includes("गेहूँ")) return "wheat";
  if (s.includes("soy") || s.includes("सोया")) return "soybean";
  if (s.includes("groundnut") || s.includes("peanut") || s.includes("मूंगफली")) return "groundnut";
  if (s.includes("mustard") || s.includes("सरसों") || s.includes("sarson")) return "mustard";
  if (/\b(?:green\s*gram|moong|mung)\b/.test(s) || s.includes("मूंग")) return "moong";
  if (/\b(?:black\s*gram|urad)\b/.test(s) || s.includes("उड़द")) return "urad";
  if (/\b(?:lentil|masoor|masur)\b/.test(s) || s.includes("मसूर")) return "masoor";
  if (/\b(?:turmeric|haldi)\b/.test(s) || s.includes("हल्दी")) return "turmeric";
  if (/\b(?:bengal\s*gram|gram|chana|chickpea)\b/.test(s) || s.includes("चना")) return "gram";
  if (s.includes("cotton") || s.includes("कपास")) return "cotton";
  if (s.includes("sugarcane") || s.includes("गन्ना")) return "sugarcane";
  if (s.includes("sesame") || /\btil\b/.test(s) || s.includes("तिल")) return "sesame";
  if (s.includes("bajra") || s.includes("pearl millet") || s.includes("बाजरा")) return "bajra";
  if (s.includes("jowar") || s.includes("sorghum") || s.includes("ज्वार")) return "jowar";
  if (s.includes("maize") || s.includes("मक्का") || /\bcorn\b/.test(s)) return "maize";
  if (s.includes("paddy") || /\brice\b/.test(s) || s.includes("धान")) return "paddy";
  if (s.includes("onion") || s.includes("प्याज") || s.includes("प्याज़")) return "onion";
  if (s.includes("garlic") || s.includes("लहसुन")) return "garlic";
  if (s.includes("potato") || s.includes("आलू")) return "potato";
  if (s.includes("tomato") || s.includes("टमाटर")) return "tomato";
  if (s.includes("chilli") || s.includes("chili") || s.includes("मिर्च")) return "chilli";
  if (s.includes("coriander") || s.includes("dhaniya") || s.includes("धनिया")) return "coriander";
  if (s.includes("cumin") || s.includes("jeera") || s.includes("जीरा")) return "cumin";
  if (s.includes("banana") || s.includes("केला")) return "banana";
  if (s.includes("mango") || s.includes("आम")) return "mango";
  if (s.includes("arhar") || /\btur\b/.test(s) || s.includes("अरहर") || s.includes("तुअर")) return "arhar";
  return s;
}

function pickCareLangSegment(raw, isHi) {
  const str = String(raw || "");
  if (!str.includes(" / ")) return str;
  const parts = str.split(" / ");
  return (isHi ? parts[0] : parts.slice(1).join(" / ")).trim() || str;
}

function buildCropCarePlan(cropKey, options = {}) {
  const lang = options.lang === "en" ? "en" : "hi";
  const isHi = lang === "hi";
  const parsedArea = Number(options.area);
  const area = Number.isFinite(parsedArea) && parsedArea > 0 ? Math.max(0.25, Math.min(200, parsedArea)) : 1;
  const unit = options.unit === "bigha" ? "bigha" : "acre";
  const acreFactor = unit === "bigha" ? area * 0.625 : area;
  const normKey = normalizeCareCropKey(cropKey);
  const specific = CROP_CARE_GUIDES[normKey];
  const rawMeta = CROP_CARE_DEFAULTS[normKey] || {
    durationDays: 110,
    seedKgPerAcre: 10,
    irrigationDays: isHi ? "अंकुरण, बढ़वार, फूल व दाना भरते समय हल्की सिंचाई" : "Vegetative, Flowering & Pod/Grain Fill",
    npk: "DAP 40 kg + Urea 45 kg + MOP 20 kg/acre",
    pests: isHi ? "माहू, इल्ली व पत्ती धब्बा रोग" : "Aphids, Caterpillars & Leaf Spot"
  };
  const meta = {
    ...rawMeta,
    irrigationDays: pickCareLangSegment(rawMeta.irrigationDays, isHi),
    pests: pickCareLangSegment(rawMeta.pests, isHi),
    npk: isHi ? String(rawMeta.npk || "").replace(/kg\/acre/gi, "किग्रा/एकड़") : rawMeta.npk
  };

  let activeStage = options.stageKey || "sowing";
  let daysAfterSowing = null;
  if (options.sowingDate && /^\d{4}-\d{2}-\d{2}$/.test(String(options.sowingDate))) {
    const [yy, mm, dd] = String(options.sowingDate).split("-").map(Number);
    const sowingLocal = new Date(yy, mm - 1, dd);
    const now = new Date();
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!Number.isNaN(sowingLocal.getTime())) {
      const diffDays = Math.round((todayLocal.getTime() - sowingLocal.getTime()) / 86400000);
      if (diffDays >= 0) {
        daysAfterSowing = diffDays;
        const total = specific?.durationDays || meta.durationDays || 115;
        const pct = daysAfterSowing / total;
        if (pct < 0.14) activeStage = "sowing";
        else if (pct < 0.32) activeStage = "early";
        else if (pct < 0.56) activeStage = "vegetative";
        else if (pct < 0.82) activeStage = "flowering";
        else activeStage = "harvest";
      }
    }
  }

  const areaLabel = `${area} ${unit === "bigha" ? (isHi ? "बीघा" : "Bigha") : (isHi ? "एकड़" : "Acre")}`;
  const estSeedKg = specific?.seedKgPerAcre || meta.seedKgPerAcre || 10;
  const scaledSeed = (estSeedKg * acreFactor).toFixed(estSeedKg < 5 ? 2 : 0);

  const stages = CROP_CARE_STAGE_KEYS.map((stMeta) => {
    const specificBlock = specific?.stages?.[stMeta.key];
    const range = Array.isArray(specificBlock?.dayRange) ? specificBlock.dayRange : null;
    const stageDaysLabel = range
      ? (isHi ? `${range[0]}–${range[1]} दिन` : `Days ${range[0]}–${range[1]}`)
      : (isHi ? stMeta.daysLabelHi : stMeta.daysLabelEn);
    const specificStage = specificBlock?.[lang];
    if (specificStage) {
      const fertNote = stMeta.key === "sowing" && Math.abs(acreFactor - 1) > 0.01
        ? `${specificStage.fertilizer} ${isHi ? `(${areaLabel} हेतु अनुमानित बीज: ~${scaledSeed} किग्रा)` : `(Est. seed for ${areaLabel}: ~${scaledSeed} kg)`}`
        : specificStage.fertilizer;
      return {
        key: stMeta.key,
        title: isHi ? stMeta.hi : stMeta.en,
        daysLabel: stageDaysLabel,
        summary: specificStage.summary,
        irrigation: specificStage.irrigation,
        fertilizer: fertNote,
        care: specificStage.care,
        isCurrent: stMeta.key === activeStage
      };
    }

    // Dynamic agronomy template for crops without a static deep-entry block
    const fallbackByStage = {
      sowing: {
        summary: isHi ? `${areaLabel} में अच्छी जुताई व बीज उपचार के साथ बुवाई करें।` : `Prepare clean seedbed for ${areaLabel} and treat seed before sowing.`,
        irrigation: isHi ? "पलेवा या सही नमी में बुवाई करें; खेत में पानी न भरने दें।" : "Sow in optimal soil moisture; ensure good drainage.",
        fertilizer: isHi ? `बुवाई समय खाद (${meta.npk}) में फास्फोरस, पोटाश व 1/3 नाइट्रोजन दें। अनुमानित बीज: ~${scaledSeed} किग्रा (${areaLabel})।` : `Apply basal P, K & 1/3 N (${meta.npk}). Estimated seed for ${areaLabel}: ~${scaledSeed} kg.`,
        care: isHi ? "बुवाई से पहले फफूंदनाशी और जैव उर्वरक से बीज उपचार करें।" : "Treat seed with recommended fungicide/biofertilizer."
      },
      early: {
        summary: isHi ? "पौधे की शुरुआती जड़ मजबूत होने और खरपतवार रोकने का समय।" : "Early root establishment and weed-free window.",
        irrigation: isHi ? `सिंचाई कब करें: ${meta.irrigationDays}।` : `Irrigation schedule: ${meta.irrigationDays}.`,
        fertilizer: isHi ? "पहली सिंचाई के बाद नमी में यूरिया (नाइट्रोजन) की पहली खुराक डालें।" : "Apply 1st Nitrogen split in moist soil after initial irrigation.",
        care: isHi ? "20–30 दिन में निराई-गुड़ाई कर घास-खरपतवार साफ करें।" : "Perform weeding / inter-cultivation between Days 20–30."
      },
      vegetative: {
        summary: isHi ? "पौधे की अच्छी बढ़वार, नई शाखाएं और कल्ले निकलने का समय।" : "Active canopy, branching, and vegetative growth.",
        irrigation: isHi ? "जड़ों के पास हल्की और बराबर नमी बनाए रखें।" : "Maintain consistent moderate moisture in the root zone.",
        fertilizer: isHi ? "नाइट्रोजन की दूसरी खुराक और जरूरत होने पर जिंक/बोरॉन डालें।" : "Apply 2nd Nitrogen split and micronutrients (Zinc/Sulphur) if pale.",
        care: isHi ? `प्रमुख कीटों (${meta.pests}) की जांच के लिए फेरोमोन या पीले चिपचिपे ट्रैप लगाएं।` : `Scout for major pests (${meta.pests}); use sticky/pheromone traps.`
      },
      flowering: {
        summary: isHi ? "फूल आने और दाने या फली भरने का सबसे जरूरी समय।" : "Peak flowering and fruit/grain/pod filling stage.",
        irrigation: isHi ? "फूल व दाना भरते समय खेत में सूखा बिल्कुल न पड़ने दें।" : "Avoid moisture stress during flowering and grain/pod fill.",
        fertilizer: isHi ? "फूल आने के बाद 0:52:34 या पोटाश छिड़काव से दाने वजनदार बनते हैं।" : "Foliar 0:52:34 or potassium spray improves grain/pod filling.",
        care: isHi ? `मधुमक्खियों को बचाने के लिए केवल शाम को शांत हवा में छिड़काव करें (${meta.pests})।` : `Watch ${meta.pests}; spray in calm evening hours to protect pollinators.`
      },
      harvest: {
        summary: isHi ? "फसल पकने, सही नमी पर कटाई और सुरक्षित रखने का समय।" : "Physiological maturity, harvest timing & Mandi check.",
        irrigation: isHi ? "कटाई से 10–15 दिन पहले पानी देना बंद कर दें।" : "Stop irrigation 10–15 days prior to harvest.",
        fertilizer: isHi ? "कटाई के पास किसी खाद या दवा का उपयोग न करें।" : "No fertilizers or sprays prior to harvest.",
        care: isHi ? "दाने को 10–12% नमी तक सुखाएं और नजदीकी मंडी भाव देखकर बेचें।" : "Dry to safe storage moisture (10–12%) and compare Mandi prices before selling."
      }
    };
    const item = fallbackByStage[stMeta.key];
    return {
      key: stMeta.key,
      title: isHi ? stMeta.hi : stMeta.en,
      daysLabel: isHi ? stMeta.daysLabelHi : stMeta.daysLabelEn,
      ...item,
      isCurrent: stMeta.key === activeStage
    };
  });

  // Live weather action status
  const weather = options.weather || null;
  const parsedWindLimit = Number(options.windLimit);
  const windLimit = Number.isFinite(parsedWindLimit) && parsedWindLimit > 0 ? parsedWindLimit : 18;
  let weatherAdvisories = [];
  if (weather) {
    const rRaw = Number(weather.rainProb);
    const wRaw = Number(weather.windSpeed);
    const tRaw = Number(weather.tempC);
    const rainProb = Number.isFinite(rRaw) ? Math.round(rRaw) : 0;
    const windSpeed = Number.isFinite(wRaw) ? Math.round(wRaw) : 0;
    const tempC = Number.isFinite(tRaw) ? Math.round(tRaw) : 25;

    const irrAction = rainProb >= 45
      ? (isHi ? `🌧️ बारिश संभावित (${rainProb}%) — आज सिंचाई रोकें` : `🌧️ Rain likely (${rainProb}%) — Delay irrigation today`)
      : activeStage === "harvest"
      ? (isHi ? "🌾 कटाई अवस्था — सिंचाई बंद रखें" : "🌾 Harvest stage — Keep dry")
      : tempC >= 36
      ? (isHi ? "☀️ तेज़ गर्मी — हल्की सिंचाई शाम/सुबह करें" : "☀️ High heat — Irrigate lightly morning/evening")
      : (isHi ? "💧 सिंचाई आवश्यकतानुसार सुरक्षित" : "💧 Safe to irrigate if topsoil is dry");

    const fertAction = rainProb >= 50
      ? (isHi ? "⚠️ तेज़ बारिश आसार — यूरिया/खाद डालना टालें" : "⚠️ Rain expected — Hold top-dress Urea")
      : (isHi ? "🧪 सूक्ष्म नमी में खाद उपयोग अनुकूल" : "🧪 Suitable window for soil fertilizer");

    const sprayAction = windSpeed > windLimit || rainProb >= 40
      ? (isHi ? `🚫 छिड़काव टालें (हवा ${windSpeed} km/h, बारिश ${rainProb}%)` : `🚫 Avoid spraying (Wind ${windSpeed} km/h, Rain ${rainProb}%)`)
      : (isHi ? `✅ छिड़काव अनुकूल (हवा ${windSpeed} km/h)` : `✅ Good spray window (Wind ${windSpeed} km/h)`);

    weatherAdvisories = [
      { icon: "💧", title: isHi ? "सिंचाई" : "Irrigation", text: irrAction, ok: rainProb < 45 },
      { icon: "🧪", title: isHi ? "खाद" : "Fertilizer", text: fertAction, ok: rainProb < 50 },
      { icon: "🛡️", title: isHi ? "छिड़काव" : "Spray", text: sprayAction, ok: windSpeed <= windLimit && rainProb < 40 }
    ];
  }

  return {
    cropKey: normKey,
    activeStage,
    daysAfterSowing,
    areaLabel,
    scaledSeedKg: scaledSeed,
    stages,
    weatherAdvisories
  };
}
