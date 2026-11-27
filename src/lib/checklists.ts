import type { ServiceChecklist, ServiceId } from "./types";

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.freeze(value);

  for (const key of Object.keys(value) as Array<keyof T>) {
    const child = value[key];
    if (child !== null && typeof child === "object" && !Object.isFrozen(child)) {
      deepFreeze(child);
    }
  }

  return value;
}

const DASTAK_SOURCE = "Dastak official services list (dastak.punjab.gov.pk)";
const DASTAK_VERIFIED_DATE = "2026-11-24";

const NADRA_SOURCE = "NADRA official fee page (nadra.gov.pk/feeStructure)";
const NADRA_VERIFIED_DATE = "2026-11-27";

const NADRA_PAKID_FAQ_SOURCE =
  "NADRA Pak ID FAQs (nadra.gov.pk/pakIdentityFaqs)";
const NADRA_REPORTED_SOURCE =
  "NADRA Pak ID FAQs & secondary guidance (direct CNIC/CRC detail page pending browser verification)";
const PUNJAB_LGCD_REPORTED_SOURCE =
  "Punjab Local Government (LG&CD) birth registration procedure page";
const UC_FEE_CONFLICT_SOURCE =
  "to be verified (conflict: Punjab LG&CD page Rs 100 vs Punjab Birth & Death Registration Rules 2025 free <=7 yrs / Rs 200 >7 yrs)";

const TO_BE_VERIFIED_SOURCE = "to be verified";

const RAW_CHECKLISTS: Record<ServiceId, ServiceChecklist> = {
  "punjab-domicile": {
    id: "punjab-domicile",
    province: "Punjab",
    title: {
      ur: "پنجاب ڈومیسائل سرٹیفکیٹ",
      romanUr: "Punjab Domicile Certificate",
      en: "Punjab Domicile Certificate",
    },
    subtitle: {
      ur: "پنجاب کے رہائشیوں کے لیے سرکاری ڈومیسائل دستاویزات کی تیاری چیک کریں",
      romanUr:
        "Punjab ke rehaishiyon ke liye sarkari domicile documents ki tayyari check karein",
      en: "Pre-flight document readiness check for Punjab residents",
    },
    office: {
      value: {
        ur: "تصدیق باقی (ای خدمت مرکز / ڈی سی آفس / دستک)",
        romanUr: "Tasdeeq baqi (e-Khidmat Markaz / DC Office / Dastak)",
        en: "To be verified (e-Khidmat Markaz / DC Office / Dastak)",
      },
      source: TO_BE_VERIFIED_SOURCE,
      verifiedDate: null,
      verificationStatus: "unverified",
    },
    processingDays: {
      value: {
        ur: "تصدیق باقی",
        romanUr: "Tasdeeq baqi",
        en: "To be verified",
      },
      source: TO_BE_VERIFIED_SOURCE,
      verifiedDate: null,
      verificationStatus: "unverified",
    },
    fees: [
      {
        id: "domicile-dastak-service-fee",
        label: {
          ur: "دستک سروس فیس",
          romanUr: "Dastak service fee",
          en: "Dastak Service Fee",
        },
        amountPkr: null,
        amountDisplay: {
          ur: "مختلف (متغیر)",
          romanUr: "Mukhtalif (Varies)",
          en: "Varies",
        },
        tier: "varies",
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-dastak-platform-fee",
        label: {
          ur: "دستک پلیٹ فارم فیس",
          romanUr: "Dastak platform fee",
          en: "Dastak Platform Fee",
        },
        amountPkr: 19,
        amountDisplay: {
          ur: "19 روپے",
          romanUr: "PKR 19",
          en: "PKR 19",
        },
        tier: "platform",
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-cabinet-reported-total",
        label: {
          ur: "رپورٹ شدہ پنجاب کابینہ منظور شدہ کل فیس",
          romanUr: "Reported Punjab cabinet-approved kul fee",
          en: "Reported Punjab Cabinet-Approved Total Fee",
        },
        amountPkr: 550,
        amountDisplay: {
          ur: "550 روپے (رپورٹ شدہ)",
          romanUr: "Rs 550 (Reported)",
          en: "Rs 550 (Reported)",
        },
        tier: "total",
        source:
          "News reports: TechJuice, ProPakistani, Pakistan Observer (Apr 2026)",
        verifiedDate: "2026-04",
        verificationStatus: "reported",
        breakdown: {
          ur: "200 روپے بنیادی فیس + 300 روپے ای اسٹامپ حلف نامہ + 50 روپے PITB",
          romanUr: "Rs 200 base + Rs 300 e-affidavit + Rs 50 PITB",
          en: "Rs 200 base + Rs 300 e-affidavit + Rs 50 PITB",
        },
      },
    ],
    items: [
      {
        id: "domicile-photo",
        label: {
          ur: "درخواست گزار کی حالیہ تصویر",
          romanUr: "Darkhwast guzar ki haaliya tasveer",
          en: "Recent photograph of applicant",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-applicant-id",
        label: {
          ur: "درخواست گزار کا شناختی کارڈ یا بے فارم",
          romanUr: "Darkhwast guzar ka CNIC ya B-Form",
          en: "Applicant CNIC / B-Form",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-guardian-cnic",
        label: {
          ur: "والد، والدہ یا شوہر کا شناختی کارڈ",
          romanUr: "Walid, walida ya shohar ka CNIC",
          en: "CNIC of father / mother / husband",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-affidavit-300",
        label: {
          ur: "300 روپے کا حلف نامہ (ای اسٹامپ)",
          romanUr: "Rs 300 ka halafnama (Affidavit)",
          en: "Affidavit of Rs 300",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-education-cert",
        label: {
          ur: "حالیہ تعلیمی اسناد / سرٹیفکیٹ",
          romanUr: "Haaliya taleemi sanad / certificate",
          en: "Recent education certificate",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-utility-bill",
        label: {
          ur: "بجلی یا گیس کا یوٹیلیٹی بل",
          romanUr: "Bijli ya gas ka utility bill",
          en: "Utility bill",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "domicile-form-p1",
        label: {
          ur: "درخواست فارم P-1",
          romanUr: "Darkhwast Form P-1",
          en: "Application Form P-1",
        },
        required: true,
        source: DASTAK_SOURCE,
        verifiedDate: DASTAK_VERIFIED_DATE,
        verificationStatus: "verified",
      },
    ],
  },

  "first-cnic-18": {
    id: "first-cnic-18",
    province: "Punjab",
    title: {
      ur: "18 سال کی عمر میں پہلا شناختی کارڈ",
      romanUr: "18 saal ki umar mein pehla CNIC",
      en: "First CNIC at age 18",
    },
    subtitle: {
      ur: "سادہ شناختی کارڈ یا اسمارٹ کارڈ منتخب کریں اور فیس و تیاری چیک کریں",
      romanUr:
        "Sada CNIC ya Smart Card chunein aur fee aur tayyari check karein",
      en: "Select Plain CNIC or Smart Card to check fees and readiness",
    },
    requiresCardTypeChoice: true,
    office: {
      value: {
        ur: "تصدیق باقی (نادرا رجسٹریشن سینٹر)",
        romanUr: "Tasdeeq baqi (NADRA Registration Centre)",
        en: "To be verified (NADRA Registration Centre)",
      },
      source: TO_BE_VERIFIED_SOURCE,
      verifiedDate: null,
      verificationStatus: "unverified",
    },
    processingDays: {
      value: {
        ur: "سادہ کارڈ: 15 / 12 / 6 دن · اسمارٹ کارڈ: 31 / 23 / 9 دن",
        romanUr: "Sada CNIC: 15 / 12 / 6 din · Smart NIC: 31 / 23 / 9 din",
        en: "Plain CNIC: 15 / 12 / 6 days · Smart NIC: 31 / 23 / 9 days",
      },
      source: NADRA_SOURCE,
      verifiedDate: NADRA_VERIFIED_DATE,
      verificationStatus: "verified",
    },
    fees: [
      {
        id: "cnic-plain-normal",
        label: {
          ur: "سادہ شناختی کارڈ — نارمل (مفت)",
          romanUr: "Sada CNIC — Normal (Muft)",
          en: "Plain CNIC — Normal",
        },
        amountPkr: 0,
        amountDisplay: {
          ur: "0 روپے (مفت)",
          romanUr: "Rs 0 (Muft)",
          en: "Rs 0",
        },
        cardType: "plain",
        tier: "normal",
        processingDays: 15,
        processingDaysDisplay: {
          ur: "15 دن",
          romanUr: "15 din",
          en: "15 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
        breakdown: {
          ur: "صرف سادہ شناختی کارڈ نارمل کیٹیگری مفت ہے",
          romanUr: "Sirf sada CNIC Normal category muft hai",
          en: "Only plain CNIC Normal category is free",
        },
      },
      {
        id: "cnic-plain-urgent",
        label: {
          ur: "سادہ شناختی کارڈ — ارجنٹ",
          romanUr: "Sada CNIC — Urgent",
          en: "Plain CNIC — Urgent",
        },
        amountPkr: 1150,
        amountDisplay: {
          ur: "1,150 روپے",
          romanUr: "Rs 1,150",
          en: "Rs 1,150",
        },
        cardType: "plain",
        tier: "urgent",
        processingDays: 12,
        processingDaysDisplay: {
          ur: "12 دن",
          romanUr: "12 din",
          en: "12 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "cnic-plain-executive",
        label: {
          ur: "سادہ شناختی کارڈ — ایگزیکٹو",
          romanUr: "Sada CNIC — Executive",
          en: "Plain CNIC — Executive",
        },
        amountPkr: 2150,
        amountDisplay: {
          ur: "2,150 روپے",
          romanUr: "Rs 2,150",
          en: "Rs 2,150",
        },
        cardType: "plain",
        tier: "executive",
        processingDays: 6,
        processingDaysDisplay: {
          ur: "6 دن",
          romanUr: "6 din",
          en: "6 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "cnic-smart-normal",
        label: {
          ur: "اسمارٹ شناختی کارڈ — نارمل",
          romanUr: "Smart NIC — Normal",
          en: "Smart NIC — Normal",
        },
        amountPkr: 750,
        amountDisplay: {
          ur: "750 روپے",
          romanUr: "Rs 750",
          en: "Rs 750",
        },
        cardType: "smart",
        tier: "normal",
        processingDays: 31,
        processingDaysDisplay: {
          ur: "31 دن",
          romanUr: "31 din",
          en: "31 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "cnic-smart-urgent",
        label: {
          ur: "اسمارٹ شناختی کارڈ — ارجنٹ",
          romanUr: "Smart NIC — Urgent",
          en: "Smart NIC — Urgent",
        },
        amountPkr: 1500,
        amountDisplay: {
          ur: "1,500 روپے",
          romanUr: "Rs 1,500",
          en: "Rs 1,500",
        },
        cardType: "smart",
        tier: "urgent",
        processingDays: 23,
        processingDaysDisplay: {
          ur: "23 دن",
          romanUr: "23 din",
          en: "23 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
      {
        id: "cnic-smart-executive",
        label: {
          ur: "اسمارٹ شناختی کارڈ — ایگزیکٹو",
          romanUr: "Smart NIC — Executive",
          en: "Smart NIC — Executive",
        },
        amountPkr: 2500,
        amountDisplay: {
          ur: "2,500 روپے",
          romanUr: "Rs 2,500",
          en: "Rs 2,500",
        },
        cardType: "smart",
        tier: "executive",
        processingDays: 9,
        processingDaysDisplay: {
          ur: "9 دن",
          romanUr: "9 din",
          en: "9 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
    ],
    items: [
      {
        id: "cnic-bform-crc",
        label: {
          ur: "نادرا بے فارم (CRC) یا کمپیوٹرائزڈ پیدائش سرٹیفکیٹ (CRMS) — دونوں میں سے کوئی ایک",
          romanUr:
            "NADRA B-Form (CRC) ya Computerized Birth Certificate (CRMS) — dono mein se koi aik",
          en: "NADRA B-Form (CRC) OR Computerised Birth Certificate (CRMS) — either one",
        },
        required: true,
        source: NADRA_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "cnic-parent-cnic",
        label: {
          ur: "والدین یا خونی رشتہ دار کا درست شناختی کارڈ",
          romanUr: "Walidain ya khooni rishtedar ka durust CNIC",
          en: "Valid CNIC of parent or blood relative",
        },
        required: true,
        source: NADRA_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "cnic-relative-biometric",
        label: {
          ur: "نادرا سینٹر میں والدین یا 18+ بہن بھائی کی بائیومیٹرک تصدیق (نہ ہونے پر گزیٹڈ افسر / عوامی نمائندے کی تصدیق؛ پاک آئی ڈی صرف آغاز کے لیے)",
          romanUr:
            "NADRA centre mein walidain ya 18+ behan bhai ki biometric tasdeeq (na hone par gazetted officer / awami numainday ki tasdeeq; Pak ID sirf aaghaz ke liye)",
          en: "In-person biometric authentication by parent or 18+ sibling at NADRA centre (gazetted officer / public representative attestation if unavailable; Pak ID app is start-only)",
        },
        required: true,
        source: NADRA_PAKID_FAQ_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
    ],
  },

  "birth-cert-bform": {
    id: "birth-cert-bform",
    province: "Punjab",
    title: {
      ur: "پیدائش سرٹیفکیٹ + بے فارم (CRC)",
      romanUr: "Birth Certificate + B-Form (CRC)",
      en: "Birth Certificate + B-Form (CRC)",
    },
    subtitle: {
      ur: "پہلے یونین کونسل پیدائش سرٹیفکیٹ، پھر نادرا بے فارم (طے شدہ ترتیب)",
      romanUr:
        "Pehle Union Council Birth Certificate, phir NADRA B-Form (muqarrar tarteeb)",
      en: "Fixed order: Union Council Birth Certificate first, then NADRA B-Form",
    },
    stages: [
      {
        stage: 1,
        id: "stage-union-council-birth-cert",
        title: {
          ur: "مرحلہ 1: یونین کونسل پیدائش سرٹیفکیٹ",
          romanUr: "Marhala 1: Union Council Birth Certificate",
          en: "Stage 1: Union Council Birth Certificate",
        },
        authority: {
          ur: "متعلقہ یونین کونسل / لوکل گورنمنٹ پنجاب",
          romanUr: "Mutalliqa Union Council / Local Government Punjab",
          en: "Concerned Union Council / Punjab Local Government",
        },
        description: {
          ur: "سب سے پہلے یونین کونسل سے کمپیوٹرائزڈ پیدائش سرٹیفکیٹ حاصل کریں۔",
          romanUr:
            "Sab se pehle Union Council se computerized birth certificate hasil karein.",
          en: "Obtain the computerized birth certificate from the Union Council first.",
        },
        processingDays: {
          value: {
            ur: "تصدیق باقی",
            romanUr: "Tasdeeq baqi",
            en: "To be verified",
          },
          source: TO_BE_VERIFIED_SOURCE,
          verifiedDate: null,
          verificationStatus: "unverified",
        },
      },
      {
        stage: 2,
        id: "stage-nadra-bform-crc",
        title: {
          ur: "مرحلہ 2: نادرا بے فارم (CRC)",
          romanUr: "Marhala 2: NADRA B-Form (CRC)",
          en: "Stage 2: NADRA B-Form (CRC)",
        },
        authority: {
          ur: "نادرا رجسٹریشن سینٹر",
          romanUr: "NADRA Registration Centre",
          en: "NADRA Registration Centre",
        },
        description: {
          ur: "یونین کونسل کا پیدائش سرٹیفکیٹ بننے کے بعد نادرا سے بے فارم بنوائیں۔",
          romanUr:
            "Union Council ka birth certificate banne ke baad NADRA se B-Form banwayein.",
          en: "Apply for the NADRA B-Form (CRC) after the Union Council birth certificate is issued.",
        },
        processingDays: {
          value: {
            ur: "نارمل: 7 دن · ایگزیکٹو: 1 دن",
            romanUr: "Normal: 7 din · Executive: 1 din",
            en: "Normal: 7 days · Executive: 1 day",
          },
          source: NADRA_SOURCE,
          verifiedDate: NADRA_VERIFIED_DATE,
          verificationStatus: "verified",
        },
      },
    ],
    office: {
      value: {
        ur: "تصدیق باقی (مرحلہ 1: یونین کونسل، مرحلہ 2: نادرا سینٹر)",
        romanUr: "Tasdeeq baqi (Stage 1: Union Council, Stage 2: NADRA Centre)",
        en: "To be verified (Stage 1: Union Council, Stage 2: NADRA Centre)",
      },
      source: TO_BE_VERIFIED_SOURCE,
      verifiedDate: null,
      verificationStatus: "unverified",
    },
    processingDays: {
      value: {
        ur: "نادرا بے فارم (CRC): نارمل 7 دن · ایگزیکٹو 1 دن",
        romanUr: "NADRA B-Form (CRC): Normal 7 din · Executive 1 din",
        en: "NADRA B-Form (CRC): Normal 7 days · Executive 1 day",
      },
      source: NADRA_SOURCE,
      verifiedDate: NADRA_VERIFIED_DATE,
      verificationStatus: "verified",
    },
    fees: [
      {
        id: "uc-birth-cert-fee",
        label: {
          ur: "مرحلہ 1: یونین کونسل پیدائش سرٹیفکیٹ فیس",
          romanUr: "Stage 1: Union Council Birth Certificate fee",
          en: "Stage 1: Union Council Birth Certificate Fee",
        },
        amountPkr: null,
        amountDisplay: {
          ur: "تصدیق باقی",
          romanUr: "Tasdeeq baqi",
          en: "To be verified",
        },
        stage: 1,
        source: UC_FEE_CONFLICT_SOURCE,
        verifiedDate: null,
        verificationStatus: "unverified",
        breakdown: {
          ur: "سرکاری ذرائع میں تضاد: ایل جی اینڈ سی ڈی صفحہ 100 روپے جبکہ 2025 قواعد میں 7 سال تک مفت اور بعد میں 200 روپے",
          romanUr:
            "Sarkari zaraye mein tazaad: LG&CD page Rs 100 jabke 2025 Rules mein 7 saal tak muft aur baad mein Rs 200",
          en: "Official sources conflict: LG&CD page says Rs 100 vs 2025 Rules (free up to age 7, Rs 200 after age 7)",
        },
      },
      {
        id: "crc-normal",
        label: {
          ur: "مرحلہ 2: بے فارم (CRC) — نارمل",
          romanUr: "Stage 2: B-Form (CRC) — Normal",
          en: "Stage 2: B-Form (CRC) — Normal",
        },
        amountPkr: 50,
        amountDisplay: {
          ur: "50 روپے",
          romanUr: "Rs 50",
          en: "Rs 50",
        },
        stage: 2,
        tier: "normal",
        processingDays: 7,
        processingDaysDisplay: {
          ur: "7 دن",
          romanUr: "7 din",
          en: "7 days",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
        breakdown: {
          ur: "پاکستان میں ڈیلیوری 165 روپے الگ · میعاد: 3، 10 یا 18 سال کی عمر تک",
          romanUr:
            "Pakistan mein delivery Rs 165 alag · Miyad: 3, 10 ya 18 saal ki umar tak",
          en: "Delivery within Pakistan Rs 165 extra · Validity: until age 3, 10 or 18",
        },
      },
      {
        id: "crc-executive",
        label: {
          ur: "مرحلہ 2: بے فارم (CRC) — ایگزیکٹو",
          romanUr: "Stage 2: B-Form (CRC) — Executive",
          en: "Stage 2: B-Form (CRC) — Executive",
        },
        amountPkr: 500,
        amountDisplay: {
          ur: "500 روپے",
          romanUr: "Rs 500",
          en: "Rs 500",
        },
        stage: 2,
        tier: "executive",
        processingDays: 1,
        processingDaysDisplay: {
          ur: "1 دن",
          romanUr: "1 din",
          en: "1 day",
        },
        source: NADRA_SOURCE,
        verifiedDate: NADRA_VERIFIED_DATE,
        verificationStatus: "verified",
      },
    ],
    items: [
      {
        id: "bc-hospital-slip",
        stage: 1,
        label: {
          ur: "مرحلہ 1: اسپتال یا روایتی دائی (TBA) کا پیدائش سرٹیفکیٹ",
          romanUr: "Stage 1: Hospital ya riwayati dai (TBA) ka birth certificate",
          en: "Stage 1: Hospital or traditional birth attendant (TBA) birth certificate",
        },
        required: true,
        source: PUNJAB_LGCD_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "bc-parents-cnic",
        stage: 1,
        label: {
          ur: "مرحلہ 1: والدین کے شناختی کارڈ کی کاپیاں",
          romanUr: "Stage 1: Walidain ke CNIC ki copies",
          en: "Stage 1: NIC copies of parents",
        },
        required: true,
        source: PUNJAB_LGCD_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "bc-uc-form",
        stage: 1,
        label: {
          ur: "مرحلہ 1: یونین کونسل کا پُر شدہ پیدائش رجسٹریشن فارم",
          romanUr:
            "Stage 1: Union Council ka pur-shuda birth registration form",
          en: "Stage 1: Filled Union Council birth registration form",
        },
        required: true,
        source: PUNJAB_LGCD_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "bform-uc-birth-cert",
        stage: 2,
        label: {
          ur: "مرحلہ 2: یونین کونسل کا کمپیوٹرائزڈ پیدائش سرٹیفکیٹ (لازمی پیشگی دستاویز)",
          romanUr:
            "Stage 2: Union Council ka computerized birth certificate (laazmi peshgi dastawez)",
          en: "Stage 2: Computerised Union Council Birth Certificate (prerequisite)",
        },
        required: true,
        source: NADRA_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "bform-parents-cnic",
        stage: 2,
        label: {
          ur: "مرحلہ 2: درخواست دہندہ والد یا والدہ کا شناختی کارڈ (سرپرست کی صورت میں سرپرستی سرٹیفکیٹ سمیت)",
          romanUr:
            "Stage 2: Darkhwast dahinda walid ya walida ka CNIC (sarparast ki soorat mein guardianship certificate samait)",
          en: "Stage 2: Applying parent's CNIC (or legal guardian's CNIC with guardianship certificate)",
        },
        required: true,
        source: NADRA_REPORTED_SOURCE,
        verifiedDate: "2026-11-27",
        verificationStatus: "reported",
      },
      {
        id: "bform-marriage-cert",
        stage: 2,
        label: {
          ur: "مرحلہ 2 (مشروط): شادی سرٹیفکیٹ — صرف تب اگر والدین کی شادی نادرا ریکارڈ میں پہلے سے درج نہ ہو",
          romanUr:
            "Stage 2 (Mashroot): Marriage certificate — sirf tab agar walidain ki shadi NADRA record mein pehle se darj na ho",
          en: "Stage 2 (Conditional): Parents' marriage certificate — only if marriage is not already on NADRA record",
        },
        required: false,
        source: TO_BE_VERIFIED_SOURCE,
        verifiedDate: null,
        verificationStatus: "unverified",
      },
    ],
  },
};

export const CHECKLISTS: Readonly<Record<ServiceId, ServiceChecklist>> =
  deepFreeze(RAW_CHECKLISTS);

export const SERVICE_LIST: readonly ServiceChecklist[] = deepFreeze([
  CHECKLISTS["punjab-domicile"],
  CHECKLISTS["first-cnic-18"],
  CHECKLISTS["birth-cert-bform"],
]);
