import type {
  EvidenceStatus,
  Locale,
  LocalizedText,
  VerificationStatus,
} from "./types";

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function isRtlLocale(locale: Locale): boolean {
  return locale === "ur";
}

export const UI_STRINGS = {
  appName: {
    ur: "سرکاری فارم دوست",
    romanUr: "Sarkari Form Dost",
    en: "Sarkari Form Dost",
  },
  positioningLine: {
    ur: "دفتر جانے سے پہلے، گھر بیٹھے چیک کرو۔",
    romanUr: "Daftar jaane se pehle, ghar baithe check karo.",
    en: "Check at home before going to the government office.",
  },
  punjabOnlyBadge: {
    ur: "صرف پنجاب",
    romanUr: "Sirf Punjab",
    en: "Punjab Only",
  },
  languageToggleAria: {
    ur: "زبان منتخب کریں",
    romanUr: "Zaban chunein",
    en: "Select language",
  },
  disclaimerTitle: {
    ur: "اہم وضاحت — صرف رہنمائی کے لیے",
    romanUr: "Ahem Wazahat — Sirf Rehnumai Ke Liye",
    en: "Important Notice — Guide Only",
  },
  disclaimerBody: {
    ur: "یہ کوئی سرکاری سروس یا پورٹل نہیں ہے۔ یہ ایپ کسی سرکاری ویب سائٹ پر درخواست جمع نہیں کراتی اور کبھی OTP، پاس ورڈ، ادائیگی یا اصلی شناختی کارڈ بطور ٹیسٹ ڈیٹا نہیں مانگتی۔",
    romanUr:
      "Yeh koi sarkari service ya portal nahi hai. Yeh app kisi sarkari website par darkhwast jama nahi karati aur kabhi OTP, password, payment ya asli CNIC bator test data nahi mangti.",
    en: "This is an informational pre-flight guide, not a government service. It never submits applications to government portals and never asks for OTPs, passwords, payment, or real CNICs as test data.",
  },
  dostName: {
    ur: "دوست",
    romanUr: "Dost",
    en: "Dost",
  },
  dostRole: {
    ur: "آپ کا کاغذات چیک مددگار",
    romanUr: "Aap ka kaghzaat check madadgar",
    en: "Your Document Pre-Flight Helper",
  },
  dostHomeGreetingTitle: {
    ur: "السلام علیکم! میں سرکاری فارم دوست ہوں۔",
    romanUr: "Assalam-o-Alaikum! Main Sarkari Form Dost hoon.",
    en: "Assalam-o-Alaikum! I am Sarkari Form Dost.",
  },
  dostHomeGreetingBody: {
    ur: "پنجاب کے سرکاری دفتر جانے سے پہلے اپنے کاغذات گھر بیٹھے چیک کریں۔ نیچے دی گئی 3 سروسز میں سے ایک منتخب کریں یا مائیک بٹن دبا کر بولیں۔",
    romanUr:
      "Punjab ke sarkari daftar jaane se pehle apne kaghzaat ghar baithe check karein. Neeche di gayi 3 services mein se aik chunein ya mic button daba kar bolein.",
    en: "Check your paperwork at home before travelling to a Punjab office. Pick one of the 3 services below or tap the microphone button to speak.",
  },
  dostIntakeGreetingTitle: {
    ur: "شاباش! بس چند مختصر سوال۔",
    romanUr: "Shabash! Bas chand mukhtasir sawal.",
    en: "Great choice! Just a couple of quick questions.",
  },
  dostIntakeGreetingBody: {
    ur: "آپ بٹن دبا کر یا مائیک کے ذریعے جواب دے سکتے ہیں۔ آپ کے جوابات صرف اس اسکرین پر رہتے ہیں اور شناختی کارڈ نمبر نہیں پوچھا جاتا۔",
    romanUr:
      "Aap button daba kar ya mic ke zariye jawab de sakte hain. Aap ke jawabaat sirf is screen par rehte hain aur CNIC number nahi poocha jata.",
    en: "Answer by tapping or using the microphone. Your answers stay in local screen state only and we never ask for your CNIC number.",
  },
  dostScanGreetingTitle: {
    ur: "اب ایک ایک کر کے اپنے کاغذات چیک کریں (موک موڈ)",
    romanUr: "Ab aik aik kar ke apne kaghzaat check karein (Mock Mode)",
    en: "Now review each checklist document one by one (Mock Mode)",
  },
  dostScanGreetingBody: {
    ur: "ہر دستاویز کے لیے تصویر لیں، جعلی نمونہ (SAMPLE) منتخب کریں، یا 'میرے پاس نہیں ہے' چنیں۔ موک موڈ میں تصاویر صرف میموری میں رہتی ہیں اور کہیں اپ لوڈ نہیں ہوتیں۔",
    romanUr:
      "Har dastawez ke liye tasveer lein, jaali SAMPLE muntakhib karein, ya 'Mere paas nahi hai' chunein. Mock Mode mein tasveerein sirf memory mein rehti hain aur kahin upload nahi hotin.",
    en: "For each item, take/select a photo, choose a fake SAMPLE document, or mark 'I don't have this'. In Mock Mode, photos stay strictly in memory and are never uploaded.",
  },
  dostAnalysisGreetingTitle: {
    ur: "کاغذات کی جانچ اور باہمی موازنہ مکمل!",
    romanUr: "Kaghzaat ki jaanch aur bahami mawazna mukammal!",
    en: "Document check and cross-verification complete!",
  },
  dostAnalysisGreetingBody: {
    ur: "نیچے ہر دستاویز کا نتیجہ دیکھیں۔ اگر کسی نام کے ہجے میں فرق ہو، تاریخ گزر چکی ہو یا تصویر دھندلی ہو تو آپ دوبارہ تصویر لے سکتے ہیں یا دستی درستگی کر سکتے ہیں۔",
    romanUr:
      "Neeche har dastawez ka nateeja dekhein. Agar kisi naam ke hijjay mein farq ho, tareekh guzar chuki ho ya tasveer dhundli ho to aap dobara tasveer le sakte hain ya dasti durustgi kar sakte hain.",
    en: "Review each item below. If there is a name spelling mismatch, an expired date, or an unreadable scan, you can re-take the photo or manually correct any status.",
  },
  dostVerdictGreetingTitle: {
    ur: "حتمی چیک اور تصدیقی پاس کا نتیجہ",
    romanUr: "Hatmi Check aur Checker Pass ka Nateeja",
    en: "Pre-Flight Check & Checker Pass Summary",
  },

  sectionChooseService: {
    ur: "سروس منتخب کریں (پنجاب)",
    romanUr: "Service Muntakhib Karein (Punjab)",
    en: "Select a Service (Punjab)",
  },
  badgeVerified: {
    ur: "تصدیق شدہ",
    romanUr: "Tasdeeq-shuda",
    en: "Verified",
  },
  badgeReported: {
    ur: "رپورٹ شدہ",
    romanUr: "Report-shuda",
    en: "Reported",
  },
  badgeUnverified: {
    ur: "غیر مصدقہ",
    romanUr: "Ghair-musaddaqah",
    en: "Unverified",
  },
  verifiedDocsCountLabel: {
    ur: "تصدیق شدہ مطلوبہ دستاویزات",
    romanUr: "Tasdeeq-shuda matlooba dastawezaat",
    en: "Verified documents needed",
  },
  unverifiedDocsNoteLabel: {
    ur: "غیر مصدقہ فہرست (اسکور میں شامل نہیں)",
    romanUr: "Ghair-musaddaqah fehrist (score mein shamil nahi)",
    en: "Unverified items (excluded from Ready Score)",
  },
  reportedDocsNoteLabel: {
    ur: "رپورٹ شدہ فہرست (اسکور میں شامل نہیں)",
    romanUr: "Report-shuda fehrist (score mein shamil nahi)",
    en: "Reported items (excluded from Ready Score)",
  },
  feeSummaryHeading: {
    ur: "فیس کی تفصیل",
    romanUr: "Fee ki tafseel",
    en: "Fee Summary",
  },
  processingDaysHeading: {
    ur: "پراسیسنگ کے دن",
    romanUr: "Processing ke din",
    en: "Processing Days",
  },
  selectServiceCardButton: {
    ur: "اس سروس کے سوالنامے پر جائیں",
    romanUr: "Is service ke sawalnamay par jayein",
    en: "Start Intake for This Service",
  },
  selectedCardPill: {
    ur: "منتخب شدہ",
    romanUr: "Muntakhib",
    en: "Selected",
  },
  homeStickyCtaPrefix: {
    ur: "آگے بڑھیں:",
    romanUr: "Aagay barhein:",
    en: "Continue:",
  },
  backToHome: {
    ur: "واپس ہوم اسکرین پر",
    romanUr: "Wapas Home par",
    en: "Back to Home",
  },
  backToIntake: {
    ur: "واپس سوالنامے پر",
    romanUr: "Wapas Sawalnamay par",
    en: "Back to Intake",
  },
  backToScan: {
    ur: "واپس دستاویزات اسکین پر",
    romanUr: "Wapas Document Scan par",
    en: "Back to Document Scan",
  },
  backToAnalysis: {
    ur: "واپس جائزہ لسٹ پر",
    romanUr: "Wapas Review List par",
    en: "Back to Analysis & Review",
  },
  backToVerdict: {
    ur: "واپس حتمی نتیجے (Verdict) پر",
    romanUr: "Wapas Verdict par",
    en: "Back to Verdict",
  },
  intakeStepIndicator: {
    ur: "مرحلہ 1: بنیادی معلومات",
    romanUr: "Marhala 1: Bunyadi Maloomat",
    en: "Step 1: Quick Intake",
  },
  scanStepIndicator: {
    ur: "مرحلہ 2: دستاویزات اسکین (موک موڈ)",
    romanUr: "Marhala 2: Document Scan (Mock Mode)",
    en: "Step 2: Document Scan (Mock Mode)",
  },
  analysisStepIndicator: {
    ur: "مرحلہ 3: تجزیہ اور جائزہ",
    romanUr: "Marhala 3: Tajziya aur Jaiza",
    en: "Step 3: Analysis & Review",
  },
  verdictStepIndicator: {
    ur: "مرحلہ 4: حتمی نتیجہ (Verdict)",
    romanUr: "Marhala 4: Hatmi Nateeja (Verdict)",
    en: "Step 4: Readiness Verdict",
  },
  packetStepIndicator: {
    ur: "میرا پیکٹ (My Packet)",
    romanUr: "Mera Packet (My Packet)",
    en: "My Packet",
  },
  localStatePrivacyNote: {
    ur: "رازداری: جوابات صرف عارضی لوکل اسٹیٹ میں ہیں، کوئی ڈیٹا بیس نہیں اور شناختی کارڈ نمبر نہیں مانگا جاتا۔",
    romanUr:
      "Privacy: Jawabaat sirf aarzi local state mein hain, koi database nahi aur CNIC number nahi manga jata.",
    en: "Privacy: Answers live in temporary local state only — no database, and no CNIC number is ever requested.",
  },

  // Domicile intake
  domicileDistrictLabel: {
    ur: "1. پنجاب کا ضلع منتخب کریں یا تلاش کریں",
    romanUr: "1. Punjab ka zila chunein ya talash karein",
    en: "1. Search or select your district in Punjab",
  },
  domicileDistrictSearchPlaceholder: {
    ur: "ضلع کا نام لکھیں (مثلاً لاہور، ملتان، راولپنڈی)...",
    romanUr: "Zilay ka naam likhein (maslan Lahore, Multan, Rawalpindi)...",
    en: "Filter Punjab districts (e.g. Lahore, Multan, Rawalpindi)...",
  },
  domicileDistrictSelectPlaceholder: {
    ur: "— پنجاب کا ضلع منتخب کریں —",
    romanUr: "— Punjab ka zila muntakhib karein —",
    en: "— Select a district in Punjab —",
  },
  domicileDistrictNoMatch: {
    ur: "اس نام کا کوئی ضلع پنجاب کی فہرست میں نہیں ملا۔",
    romanUr: "Is naam ka koi zila Punjab ki fehrist mein nahi mila.",
    en: "No matching district found in Punjab.",
  },
  domicileWhoForLabel: {
    ur: "2. یہ درخواست کس کے لیے ہے؟",
    romanUr: "2. Yeh darkhwast kis ke liye hai?",
    en: "2. Who is this application for?",
  },
  relationSelf: {
    ur: "اپنے لیے (خود درخواست گزار)",
    romanUr: "Apne liye (Khud darkhwast guzar)",
    en: "For Myself (Self)",
  },
  relationFamily: {
    ur: "گھر کے فرد کے لیے (فیملی ممبر)",
    romanUr: "Ghar ke fard ke liye (Family member)",
    en: "For a Family Member",
  },

  // First CNIC intake
  cnicCardTypeLabel: {
    ur: "1. آپ کون سا شناختی کارڈ بنوانا چاہتے ہیں؟",
    romanUr: "1. Aap kaun sa CNIC banwana chahte hain?",
    en: "1. Which card type do you want to apply for?",
  },
  cnicCardTypeHelper: {
    ur: "نوٹ: صرف سادہ شناختی کارڈ کی نارمل کیٹیگری مفت (0 روپے) ہے۔",
    romanUr: "Note: Sirf sada CNIC ki Normal category muft (Rs 0) hai.",
    en: "Note: Only the Plain CNIC Normal category is free (Rs 0).",
  },
  cnicPlainOptionTitle: {
    ur: "سادہ شناختی کارڈ (Plain CNIC)",
    romanUr: "Sada CNIC (Plain Card)",
    en: "Plain CNIC",
  },
  cnicPlainOptionSub: {
    ur: "پہلی بار نارمل فیس: 0 روپے (مفت)",
    romanUr: "Pehli baar Normal fee: Rs 0 (Muft)",
    en: "First-time Normal fee: Rs 0 (Free)",
  },
  cnicSmartOptionTitle: {
    ur: "اسمارٹ شناختی کارڈ (Smart Card)",
    romanUr: "Smart NIC (Chip wala Smart Card)",
    en: "Smart Card (Smart NIC)",
  },
  cnicSmartOptionSub: {
    ur: "نارمل فیس: 750 روپے",
    romanUr: "Normal fee: Rs 750",
    en: "Normal fee: Rs 750",
  },
  cnicVerifiedFeeTableHeading: {
    ur: "منتخب کارڈ کی تصدیق شدہ نادرا فیس اور دن",
    romanUr: "Muntakhib card ki tasdeeq-shuda NADRA fee aur din",
    en: "Verified NADRA Fees & Processing Days for Selected Card",
  },
  cnicHasBFormLabel: {
    ur: "2. کیا آپ کے پاس نادرا بے فارم (CRC) موجود ہے؟",
    romanUr: "2. Kya aap ke paas NADRA B-Form (CRC) maujood hai?",
    en: "2. Do you already have a NADRA B-Form (CRC)?",
  },
  answerYesBForm: {
    ur: "جی ہاں، بے فارم موجود ہے",
    romanUr: "Ji haan, B-Form maujood hai",
    en: "Yes, I have a B-Form",
  },
  answerNoBForm: {
    ur: "نہیں، بے فارم موجود نہیں",
    romanUr: "Nahi, B-Form maujood nahi",
    en: "No, I do not have a B-Form",
  },

  // Birth Certificate + B-Form intake
  bcFixedOrderHeading: {
    ur: "لازمی ترتیب (تبدیل نہیں ہو سکتی)",
    romanUr: "Laazmi Tarteeb (Tabdeel nahi ho sakti)",
    en: "Mandatory Fixed Order",
  },
  bcWhichStageLabel: {
    ur: "آپ اس وقت کس مرحلے پر ہیں؟",
    romanUr: "Aap is waqt kis marhalay par hain?",
    en: "Which stage are you currently at?",
  },
  bcStage1ChoiceTitle: {
    ur: "مرحلہ 1: پہلے یونین کونسل پیدائش سرٹیفکیٹ بنوانا ہے",
    romanUr: "Marhala 1: Pehle Union Council Birth Certificate banwana hai",
    en: "Stage 1: Need Union Council Birth Certificate first",
  },
  bcStage1ChoiceSub: {
    ur: "ابھی یونین کونسل کا کمپیوٹرائزڈ پیدائش سرٹیفکیٹ موجود نہیں ہے",
    romanUr:
      "Abhi Union Council ka computerized birth certificate maujood nahi hai",
    en: "We do not have the computerized Union Council birth certificate yet",
  },
  bcStage2ChoiceTitle: {
    ur: "مرحلہ 2: یونین کونسل سرٹیفکیٹ بن چکا، اب نادرا بے فارم (CRC) بنوانا ہے",
    romanUr:
      "Marhala 2: Union Council certificate ban chuka, ab NADRA B-Form (CRC) banwana hai",
    en: "Stage 2: Have Union Council certificate — now applying for NADRA B-Form (CRC)",
  },
  bcStage2ChoiceSub: {
    ur: "کمپیوٹرائزڈ پیدائش سرٹیفکیٹ تیار ہے، اب نادرا کے مرحلے پر ہیں",
    romanUr:
      "Computerized birth certificate tayyar hai, ab NADRA ke marhalay par hain",
    en: "Computerized birth certificate is ready; moving to NADRA CRC stage",
  },

  intakeIncompleteHint: {
    ur: "آگے بڑھنے کے لیے اوپر دیے گئے تمام سوالات کا جواب دیں۔",
    romanUr: "Aagay barhne ke liye upar diye gaye tamam sawalon ka jawab dein.",
    en: "Please answer the questions above to continue.",
  },
  intakeSubmitCta: {
    ur: "دستاویزات اسکین کی طرف بڑھیں",
    romanUr: "Dastawezaat Scan ki taraf barhein",
    en: "Continue to Document Scan",
  },

  // Step 3: Scan Screen
  mockModeBannerTitle: {
    ur: "موک موڈ فعال ہے (بغیر API کلید، صفر کلاؤڈ استعمال)",
    romanUr: "Mock Mode Fa'al Hai (Baghair API Key, Zero Cloud Use)",
    en: "Mock Mode Active (Zero API Key, Zero Cloud Calls)",
  },
  mockModeBannerBody: {
    ur: "تمام نمونہ دستاویزات جعلی (SAMPLE) ہیں۔ براہِ کرم ٹیسٹنگ کے دوران کبھی اصلی شناختی کارڈ اپ لوڈ نہ کریں۔ تصاویر صرف میموری میں رہتی ہیں اور ہٹانے پر فوراً ختم ہو جاتی ہیں۔",
    romanUr:
      "Tamam sample documents jaali (SAMPLE) hain. Barah-e-karam testing ke dauran kabhi asli CNIC upload na karein. Tasveerein sirf memory mein rehti hain aur hatane par fauran khatam ho jati hain.",
    en: "All sample documents are fake (SAMPLE). Never upload a real CNIC as test data. Photos are held strictly in memory for preview and discarded immediately on removal.",
  },
  demoPresetsHeading: {
    ur: "ڈیمو نمونہ پیکٹس (SAMPLE — ایک کلک میں لوڈ کریں)",
    romanUr: "Demo Sample Packets (SAMPLE — Aik click mein load karein)",
    en: "Demo SAMPLE Presets (One-Tap Load)",
  },
  presetDomicileCleanBtn: {
    ur: "نمونہ (a): مکمل درست پیکٹ (SAMPLE)",
    romanUr: "Preset (a): Mukammal Durust Packet (SAMPLE)",
    en: "Scenario (a): Clean SAMPLE Packet (All 7 Valid)",
  },
  presetDomicileFlawedBtn: {
    ur: "نمونہ (b): 3 مسائل والا پیکٹ (SAMPLE)",
    romanUr: "Preset (b): 3 Masail Wala Packet (SAMPLE)",
    en: "Scenario (b): Flawed SAMPLE Packet (3 Planted Issues)",
  },
  presetGenericCleanBtn: {
    ur: "جعلی نمونہ دستاویزات لوڈ کریں (SAMPLE)",
    romanUr: "Jaali SAMPLE dastawezaat load karein",
    en: "Load All Clean SAMPLE Documents",
  },
  itemProgressLabel: {
    ur: "دستاویز نمبر",
    romanUr: "Dastawez Number",
    en: "Checklist Item",
  },
  itemOfWord: {
    ur: "از",
    romanUr: "az",
    en: "of",
  },
  actionTakeOrUploadPhoto: {
    ur: "تصویر لیں یا منتخب کریں (صرف میموری پری ویو)",
    romanUr: "Tasveer lein ya upload karein (Sirf memory preview)",
    en: "Take / Select Photo (In-Memory Preview Only)",
  },
  actionRemovePhoto: {
    ur: "تصویر فوراً ہٹائیں (میموری صاف کریں)",
    romanUr: "Tasveer fauran hatayein (Memory saaf karein)",
    en: "Remove Photo Immediately",
  },
  actionPickSampleClean: {
    ur: "جعلی نمونہ دستاویز لگائیں (SAMPLE)",
    romanUr: "Jaali SAMPLE dastawez lagayein",
    en: "Use Fake SAMPLE Document",
  },
  actionPickSampleBlurry: {
    ur: "دھندلا نمونہ ٹیسٹ کریں (کم اعتماد SAMPLE)",
    romanUr: "Dhundla SAMPLE test karein (Low Confidence)",
    en: "Test Blurry / Low-Confidence SAMPLE",
  },
  actionMarkMissing: {
    ur: "میرے پاس یہ دستاویز نہیں ہے",
    romanUr: "Mere paas yeh dastawez nahi hai",
    en: "I Don't Have This Document",
  },
  sampleShortTag: {
    ur: "نمونہ SAMPLE",
    romanUr: "SAMPLE",
    en: "SAMPLE",
  },
  sampleBadgeLabel: {
    ur: "SAMPLE — جعلی نمونہ",
    romanUr: "SAMPLE — Jaali Namoona",
    en: "SAMPLE — FAKE DEMO DATA",
  },
  inMemoryPhotoAttached: {
    ur: "تصویر میموری پری ویو میں موجود ہے (موک موڈ میں اپ لوڈ نہیں ہوتی)",
    romanUr: "Tasveer memory preview mein maujood hai (upload nahi hoti)",
    en: "Photo held in memory preview only (never uploaded in mock mode)",
  },
  sampleVariantExpiredTag: {
    ur: "نمونہ: زائد المیعاد تاریخ (Expired)",
    romanUr: "SAMPLE: Expired tareekh",
    en: "SAMPLE Variant: Expired Date",
  },
  sampleVariantMismatchTag: {
    ur: "نمونہ: مختلف نام کے ہجے (Mismatch)",
    romanUr: "SAMPLE: Naam ke mukhtalif hijjay",
    en: "SAMPLE Variant: Name Spelling Difference",
  },
  sampleVariantBlurryTag: {
    ur: "نمونہ: دھندلی تصویر (Low Confidence)",
    romanUr: "SAMPLE: Dhundli tasveer (Low Confidence)",
    en: "SAMPLE Variant: Blurry / Low Confidence",
  },
  prevItemBtn: {
    ur: "پچھلی دستاویز",
    romanUr: "Pichhli Dastawez",
    en: "Previous Item",
  },
  nextItemBtn: {
    ur: "اگلی دستاویز",
    romanUr: "Agli Dastawez",
    en: "Next Item",
  },
  runAnalysisCta: {
    ur: "کاغذات کا تجزیہ اور موازنہ چلائیں",
    romanUr: "Kaghzaat ka tajziya aur mawazna chalayein",
    en: "Run Document Analysis & Cross-Check",
  },

  // Step 3: Analysis Screen & Timeline
  timelineHeading: {
    ur: "ایجنٹ ورکنگ ٹائم لائن",
    romanUr: "Agent Working Timeline",
    en: "Agent Working Timeline",
  },
  timelineStep1: {
    ur: "دستاویز موصول ہوئی",
    romanUr: "Dastawez mosool hui",
    en: "Document received",
  },
  timelineStep2: {
    ur: "دستاویز کی قسم پہچانی گئی",
    romanUr: "Dastawez ki qisam pehchani gayi",
    en: "Type identified",
  },
  timelineStep3: {
    ur: "تفصیلات اور تاریخیں پڑھی گئیں",
    romanUr: "Tafseelat aur tareekhein parhi gayin",
    en: "Details read",
  },
  timelineStep4: {
    ur: "دوسری دستاویزات سے نام اور تاریخ کا موازنہ",
    romanUr: "Doosri dastawezaat se naam aur tareekh ka mawazna",
    en: "Cross-checked against other documents",
  },
  timelineStep5: {
    ur: "سرکاری چیک لسٹ سے مقابلہ مکمل",
    romanUr: "Sarkari checklist se muqabla mukammal",
    en: "Compared with checklist",
  },
  skipTimelineBtn: {
    ur: "فوری نتیجہ دکھائیں",
    romanUr: "Fauri nateeja dikhayein",
    en: "Show Results Immediately",
  },

  crossCheckAlertHeading: {
    ur: "توجہ طلب نکات (کراس چیک نتائج)",
    romanUr: "Tawajju Talab Nukaat (Cross-Check Nataij)",
    en: "Attention Needed (Cross-Check Findings)",
  },
  reviewListHeading: {
    ur: "دستاویزات کی جائزہ لسٹ (آپ دستی درستگی کر سکتے ہیں)",
    romanUr: "Dastawezaat ki Jaiza List (Aap dasti durustgi kar sakte hain)",
    en: "Checklist Evidence Review (Manual Confirmation & Override)",
  },
  fieldDocumentType: {
    ur: "پہچانی گئی قسم",
    romanUr: "Pehchani gayi qisam",
    en: "Identified Type",
  },
  fieldExtractedName: {
    ur: "پڑھا گیا نام",
    romanUr: "Parha gaya naam",
    en: "Extracted Name",
  },
  fieldGuardianName: {
    ur: "والد / سرپرست کا نام",
    romanUr: "Walid / Sarparast ka naam",
    en: "Father / Guardian Name",
  },
  fieldMaskedCnic: {
    ur: "شناختی نمبر (صرف آخری 4 ہندسے)",
    romanUr: "CNIC Number (Sirf aakhri 4 hindsay)",
    en: "CNIC (Masked — Last 4 Digits Only)",
  },
  fieldExpiryDate: {
    ur: "تاریخِ تنسیخ (Expiry)",
    romanUr: "Expiry Tareekh",
    en: "Expiry Date",
  },
  fieldConfidence: {
    ur: "پڑھنے کا اعتماد",
    romanUr: "Parhne ka ehtimad (Confidence)",
    en: "Read Confidence",
  },
  retakePhotoBtn: {
    ur: "دوبارہ تصویر لیں / بدلیں",
    romanUr: "Dobara tasveer lein / badlein",
    en: "Re-take / Replace Document",
  },
  manualConfirmLabel: {
    ur: "یا دستی تصدیق شدہ نام لکھیں (اصلی شناختی کارڈ نمبر کبھی نہ لکھیں):",
    romanUr:
      "Ya dasti tasdeeq-shuda naam likhein (asli CNIC kabhi na likhein):",
    en: "Or manually confirm name/note (never enter a real CNIC number):",
  },
  manualConfirmBtn: {
    ur: "تصدیق کریں اور درست مارک کریں",
    romanUr: "Tasdeeq karein aur durust mark karein",
    en: "Confirm & Mark Present",
  },
  manualStatusSelectLabel: {
    ur: "دستی اسٹیٹس تبدیل کریں:",
    romanUr: "Dasti status tabdeel karein:",
    en: "Manual Status Override:",
  },
  manualOverrideAppliedBadge: {
    ur: "صارف کی دستی تبدیلی",
    romanUr: "User ki dasti tabdeeli",
    en: "Manually Adjusted",
  },

  statusPresent: {
    ur: "موجود اور درست",
    romanUr: "Maujood aur Durust",
    en: "Present",
  },
  statusMissing: {
    ur: "موجود نہیں",
    romanUr: "Maujood Nahi",
    en: "Missing",
  },
  statusMismatch: {
    ur: "نام میں فرق",
    romanUr: "Naam mein Farq",
    en: "Mismatch",
  },
  statusExpired: {
    ur: "میعاد ختم",
    romanUr: "Miyad Khatam",
    en: "Expired",
  },
  statusUnreadable: {
    ur: "ناقابلِ مطالعہ",
    romanUr: "Na-qabil-e-mutalia",
    en: "Unreadable",
  },

  proceedToVerdictHandoffCta: {
    ur: "حتمی نتیجہ (Verdict) دیکھیں",
    romanUr: "Hatmi Nateeja (Verdict) dekhein",
    en: "View Readiness Verdict",
  },

  // Step 4: Verdict Screen
  verdictReadyBadge: {
    ur: "تیار (Ready)",
    romanUr: "Tayyar (Ready)",
    en: "Ready",
  },
  verdictNotReadyBadge: {
    ur: "ابھی تیار نہیں (Not Ready)",
    romanUr: "Abhi Tayyar Nahi (Not Ready)",
    en: "Not Ready",
  },
  readyScoreLabel: {
    ur: "ریڈی اسکور",
    romanUr: "Ready Score",
    en: "Ready Score",
  },
  readyScoreSubnote: {
    ur: "صرف تصدیق شدہ لازمی دستاویزات شامل ہیں",
    romanUr: "Sirf tasdeeq-shuda laazmi dastawezaat shamil hain",
    en: "Counted from verified-required items only",
  },
  checkerPassConfirmedNote: {
    ur: "تصدیقی چیکر پاس مکمل (Deterministic Checker Verified)",
    romanUr: "Checker Pass mukammal (Deterministic Engine Confirmed)",
    en: "Checker Pass Confirmed (Deterministic Ground-Truth Engine)",
  },
  honestPendingTitle: {
    ur: "اس سروس کی حتمی چیک ابھی دستیاب نہیں — اس کی دستاویزات کی فہرست ابھی تصدیق کے مرحلے میں ہے",
    romanUr:
      "Is service ki hatmi check abhi dastyab nahi — is ki dastawezaat ki fehrist abhi tasdeeq ke marhalay mein hai",
    en: "Final check is not available for this service yet — its document list is still being verified",
  },
  honestPendingBody: {
    ur: "اس سروس کے دستاویزات ابھی ثانوی/رپورٹ شدہ ذرائع پر مبنی ہیں اور مرکزی سرکاری ضروریات کے صفحے سے حتمی تصدیق باقی ہے، اس لیے کوئی Ready / Not Ready فیصلہ یا ریڈی اسکور رنگ نہیں دکھایا جا رہا۔ آپ کے فراہم کردہ کاغذات نیچے لیبل شدہ فہرست کے ساتھ درج ہیں۔",
    romanUr:
      "Is service ke dastawezaat abhi report-shuda zaraye par mabni hain aur markazi sarkari zarooriyaat ke safhay se hatmi tasdeeq baqi hai, is liye koi Ready / Not Ready faisla ya Ready Score ring nahi dikhaya ja raha. Aap ke faraham karda kaghzaat neeche labelled fehrist ke saath darj hain.",
    en: "Because this service's document items are currently reported and pending direct verification against primary requirements pages, no Ready / Not Ready verdict or Ready Score ring is shown. Your provided documents are listed below against the labelled items.",
  },
  verifiedChecklistSectionHeading: {
    ur: "تصدیق شدہ لازمی دستاویزات (اسکور میں شامل)",
    romanUr: "Tasdeeq-shuda Laazmi Dastawezaat (Score mein shamil)",
    en: "Verified Required Documents (Counted in Ready Score)",
  },
  nonScoredChecklistSectionHeading: {
    ur: "رپورٹ شدہ / غیر مصدقہ دستاویزات (اسکور میں شامل نہیں)",
    romanUr: "Reported / Ghair-musaddaqah Dastawezaat (Score mein shamil nahi)",
    en: "Reported / Unverified Documents (Excluded from Ready Score)",
  },
  guidanceSectionHeading: {
    ur: "رہنمائی (Guidance)",
    romanUr: "Rehnumai (Guidance)",
    en: "Guidance",
  },
  openMyPacketCta: {
    ur: "میرا مکمل پیکٹ (My Packet) تیار کریں",
    romanUr: "Mera Mukammal Packet (My Packet) tayyar karein",
    en: "Open My Packet (Checklist, Fees, Share & Print)",
  },

  // Step 4: My Packet, WhatsApp Share & Print View
  myPacketTitle: {
    ur: "میرا دفتری پیکٹ (My Packet)",
    romanUr: "Mera Daftari Packet (My Packet)",
    en: "My Pre-Flight Packet",
  },
  packetGeneratedDateLabel: {
    ur: "تیاری کی تاریخ",
    romanUr: "Tayyari ki tareekh",
    en: "Packet Date",
  },
  packetOfficeHeading: {
    ur: "متعلقہ دفتر کی قسم",
    romanUr: "Mutalliqa Daftar ki Qisam",
    en: "Office Type to Visit",
  },
  packetReadyItemsHeading: {
    ur: "تیار دستاویزات (✓)",
    romanUr: "Tayyar Dastawezaat (✓)",
    en: "Ready Documents (✓)",
  },
  packetAttentionItemsHeading: {
    ur: "توجہ طلب / نامکمل دستاویزات اور رہنمائی",
    romanUr: "Tawajju Talab / Na-mukammal Dastawezaat aur Rehnumai",
    en: "Missing / Flagged Documents & Guidance",
  },
  whatsappShareBtn: {
    ur: "واٹس ایپ پر شیئر کریں (بغیر کسی شناختی نمبر کے)",
    romanUr: "WhatsApp par share karein (Baghair kisi CNIC number ke)",
    en: "Share on WhatsApp (Zero CNIC Data)",
  },
  printPacketBtn: {
    ur: "پرنٹ کریں (A4 چیک لسٹ)",
    romanUr: "Print karein (A4 Checklist)",
    en: "Print Checklist (A4)",
  },
  printChecklistHeading: {
    ur: "کاغذی چیک لسٹ (دفتر روانگی سے پہلے ٹک لگائیں)",
    romanUr: "Kaghazi Checklist (Daftar rawangi se pehle tick lagayein)",
    en: "Printable Checklist (Tick Before Leaving for the Office)",
  },
  startNewCheckBtn: {
    ur: "نئی چیک شروع کریں (ہوم اسکرین)",
    romanUr: "Nayi Check Shuru Karein (Home)",
    en: "Start New Check (Home)",
  },

  summaryServiceLabel: {
    ur: "منتخب سروس",
    romanUr: "Muntakhib Service",
    en: "Selected Service",
  },
  summaryDistrictLabel: {
    ur: "پنجاب کا ضلع",
    romanUr: "Punjab ka Zila",
    en: "District in Punjab",
  },
  summaryRelationLabel: {
    ur: "درخواست کس کے لیے",
    romanUr: "Darkhwast kis ke liye",
    en: "Application For",
  },
  summaryCardTypeLabel: {
    ur: "کارڈ کی قسم",
    romanUr: "Card ki Qisam",
    en: "Card Type",
  },
  summaryHasBFormLabel: {
    ur: "نادرا بے فارم موجودگی",
    romanUr: "NADRA B-Form Maujoodgi",
    en: "Has NADRA B-Form",
  },
  summaryCurrentStageLabel: {
    ur: "موجودہ مرحلہ",
    romanUr: "Maujooda Marhala",
    en: "Current Stage",
  },

  // Step 5: Voice Input & Voice Output (Web Speech API)
  voiceMicButtonLabel: {
    ur: "بول کر جواب دیں (مائیک دبائیں)",
    romanUr: "Bol kar jawab dein (Mic dabayein)",
    en: "Speak Your Choice (Tap Mic)",
  },
  voiceMicListeningLabel: {
    ur: "سن رہا ہے... اب بولیں (روکنے کے لیے دبائیں)",
    romanUr: "Sun raha hai... ab bolein (Rokne ke liye dabayein)",
    en: "Listening... Speak now (Tap to stop)",
  },
  voiceHeardPrefix: {
    ur: "سنا گیا:",
    romanUr: "Suna gaya:",
    en: "Heard:",
  },
  voiceMatchedProposalPrefix: {
    ur: "پہچانا گیا انتخاب:",
    romanUr: "Pehchana gaya intikhab:",
    en: "Matched choice:",
  },
  voiceConfirmMatchBtn: {
    ur: "جی ہاں، یہی منتخب کریں",
    romanUr: "Ji haan, yahi muntakhib karein",
    en: "Confirm Choice",
  },
  voiceDismissMatchBtn: {
    ur: "نہیں / منسوخ کریں",
    romanUr: "Nahi / Mansookh karein",
    en: "Cancel / Dismiss",
  },
  voiceNoMatchHint: {
    ur: "واضح انتخاب نہیں ملا — کچھ تبدیل نہیں کیا گیا۔ دوبارہ بولیں یا بٹن دبائیں۔",
    romanUr:
      "Wazeh intikhab nahi mila — kuch tabdeel nahi kiya gaya. Dobara bolein ya button dabayein.",
    en: "No exact match found — nothing was changed. Try speaking again or tap an option directly.",
  },
  voiceErrorHint: {
    ur: "آواز سنی نہیں جا سکی یا مائیک کی اجازت نہیں ملی — آپ بٹن دبا کر آگے بڑھ سکتے ہیں۔",
    romanUr:
      "Aawaz suni nahi ja saki ya mic ki ijazat nahi mili — aap button daba kar aagay barh sakte hain.",
    en: "Could not capture speech or mic permission was declined — tap any option below to continue.",
  },
  voiceUnsupportedNote: {
    ur: "اس براؤزر میں آواز کی سہولت دستیاب نہیں — بٹن اور ٹیکسٹ کے ذریعے مکمل استعمال جاری رکھیں۔",
    romanUr:
      "Is browser mein voice sahulat dastyab nahi — button aur text ke zariye mukammal istemal jari rakhein.",
    en: "Voice is not available in this browser — full tap and text controls work normally.",
  },
  voiceListenBtn: {
    ur: "سن کر دیکھیں (خلاصہ سنیں)",
    romanUr: "Sun kar dekhein (Khulasa sunein)",
    en: "Listen to Summary",
  },
  voiceStopBtn: {
    ur: "آواز روکیں",
    romanUr: "Aawaz Rokein",
    en: "Stop Audio",
  },
  voiceTtsUnsupportedNote: {
    ur: "اس براؤزر میں آواز سنانے کی سہولت دستیاب نہیں — تحریری خلاصہ اوپر موجود ہے۔",
    romanUr:
      "Is browser mein audio sunanay ki sahulat dastyab nahi — tehreeri khulasa upar maujood hai.",
    en: "Audio readout is not supported in this browser — the full text summary is shown above.",
  },
  headerHomeShortcut: {
    ur: "ہوم",
    romanUr: "Home",
    en: "Home",
  },
  headerHomeShortcutAria: {
    ur: "ہوم اسکرین پر واپس جائیں",
    romanUr: "Home screen par wapas jayein",
    en: "Return to Home screen",
  },
  cookieBannerTitle: {
    ur: "کوکیز کی اطلاع",
    romanUr: "Cookies ki Ittila",
    en: "Cookie Notice",
  },
  cookieBannerBody: {
    ur: "یہ ویب سائٹ کوئی ٹریکنگ یا اشتہاری کوکیز استعمال نہیں کرتی اور نہ ہی شناختی کارڈ، تصاویر یا ذاتی معلومات محفوظ کرتی ہے۔ قبول کرنے سے صرف اس پیغام کو بند رکھنے کی ترجیح محفوظ ہوگی۔",
    romanUr:
      "Yeh website koi tracking ya ishtehari cookies istemal nahi karti aur na hi CNIC, tasveerein ya zaati maloomat mehfooz karti hai. Qabool karne se sirf is paigham ko band rakhne ki tarjeeh mehfooz hogi.",
    en: "This site uses zero tracking or advertising cookies and never stores CNICs, photos, or personal data. Accepting only remembers that you dismissed this notice.",
  },
  cookieAcceptBtn: {
    ur: "کوکیز قبول کریں",
    romanUr: "Cookies Qabool Karein",
    en: "Accept Cookies",
  },
  cookieEssentialBtn: {
    ur: "صرف ضروری کوکیز",
    romanUr: "Sirf Zaroori Cookies",
    en: "Essential Only",
  },
  homeSourceStrip: {
    ur: "ماخذ: نادرا، دستک — آخری تصدیق: نومبر 2026",
    romanUr: "Makhaz: NADRA, Dastak — aakhri tasdeeq: November 2026",
    en: "Sources: NADRA, Dastak — last verified: November 2026",
  },
  mobileNavServices: {
    ur: "خدمات",
    romanUr: "Khidmat",
    en: "Services",
  },
  mobileNavCheck: {
    ur: "چیک لسٹ",
    romanUr: "Checklist",
    en: "Check",
  },
  mobileNavPacket: {
    ur: "میرا پیکٹ",
    romanUr: "Mera Packet",
    en: "My Packet",
  },
  mobileDetailsToggle: {
    ur: "فیس اور تفصیلات",
    romanUr: "Fees aur Tafseelat",
    en: "Fees & details",
  },
} as const satisfies Record<string, LocalizedText>;

export function getStatusLabel(
  status: EvidenceStatus,
  locale: Locale
): string {
  switch (status) {
    case "present":
      return t(UI_STRINGS.statusPresent, locale);
    case "missing":
      return t(UI_STRINGS.statusMissing, locale);
    case "mismatch":
      return t(UI_STRINGS.statusMismatch, locale);
    case "expired":
      return t(UI_STRINGS.statusExpired, locale);
    case "unreadable":
      return t(UI_STRINGS.statusUnreadable, locale);
  }
}

export function getStatusSymbol(status: EvidenceStatus): "✓" | "!" | "✗" {
  if (status === "present") return "✓";
  if (status === "missing") return "✗";
  return "!";
}

export function getVerificationLabel(
  status: VerificationStatus,
  locale: Locale
): string {
  if (status === "verified") return t(UI_STRINGS.badgeVerified, locale);
  if (status === "reported") return t(UI_STRINGS.badgeReported, locale);
  return t(UI_STRINGS.badgeUnverified, locale);
}

export function getStatusSurfaceClass(status: EvidenceStatus): string {
  if (status === "present") {
    return "border border-[#0B3D24]/15 bg-[#DFF5EA] shadow-[0_6px_20px_rgba(11,61,36,0.06)]";
  }
  if (status === "missing") {
    return "stitch-missing-accent border border-[#C62828]/30 bg-[#FDECEC] shadow-[0_6px_20px_rgba(198,40,40,0.06)]";
  }
  return "stitch-warn-accent border border-[#FFB231]/55 bg-[#FFB231]/18 shadow-[0_6px_20px_rgba(11,61,36,0.05)]";
}

export function getStatusPillClass(status: EvidenceStatus): string {
  if (status === "present") return "bg-[#0B3D24] text-[#FAF6EF]";
  if (status === "missing") return "bg-[#C62828] text-[#FAF6EF]";
  return "border border-[#0B3D24]/40 bg-[#FFB231] text-[#0B3D24]";
}
