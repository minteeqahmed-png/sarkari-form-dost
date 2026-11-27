import type { EvidenceStatus, LocalizedText } from "./types";

const MISSING_ITEM_GUIDANCE: Readonly<Record<string, LocalizedText>> = {
  "domicile-photo": {
    ur: "دفتر جانے سے پہلے سفید یا سادہ پس منظر والی حالیہ پاسپورٹ سائز تصاویر بنوا لیں۔",
    romanUr:
      "Daftar jaane se pehle safaid ya sada background wali haaliya passport-size tasveerein banwa lein.",
    en: "Prepare recent passport-size photographs with a plain background before you go.",
  },
  "domicile-applicant-id": {
    ur: "درخواست گزار کا اصل شناختی کارڈ یا نادرا بے فارم (CRC) اور اس کی کاپی ساتھ رکھیں۔",
    romanUr:
      "Darkhwast guzar ka asal CNIC ya NADRA B-Form (CRC) aur us ki copy saath rakhein.",
    en: "Bring the applicant's original CNIC or NADRA B-Form (CRC) along with a copy.",
  },
  "domicile-guardian-cnic": {
    ur: "والد، والدہ یا شوہر کا درست اور کارآمد شناختی کارڈ ساتھ لے کر جائیں۔",
    romanUr: "Walid, walida ya shohar ka durust aur valid CNIC saath le kar jayein.",
    en: "Bring a valid CNIC of your father, mother, or spouse.",
  },
  "domicile-affidavit-300": {
    ur: "دفتر جانے سے پہلے 300 روپے کے اسٹامپ پیپر (ای اسٹامپ) پر ڈومیسائل حلف نامہ بنوا لیں۔",
    romanUr:
      "Daftar jaane se pehle Rs 300 ke stamp paper (e-Stamp) par domicile halafnama banwa lein.",
    en: "Get a Rs 300 affidavit on stamp paper before you go.",
  },
  "domicile-education-cert": {
    ur: "اپنی حالیہ تعلیمی سند / سرٹیفکیٹ اصل اور فوٹو کاپی سمیت تیار رکھیں۔",
    romanUr:
      "Apni haaliya taleemi sanad / certificate asal aur photocopy samait tayyar rakhein.",
    en: "Bring your recent education certificate (original and photocopy).",
  },
  "domicile-utility-bill": {
    ur: "پنجاب کے رہائشی پتے والا حالیہ بجلی یا گیس کا یوٹیلیٹی بل ساتھ رکھیں۔",
    romanUr:
      "Punjab ke rehaishi patay wala haaliya bijli ya gas ka utility bill saath rakhein.",
    en: "Bring a recent electricity or gas utility bill showing your Punjab address.",
  },
  "domicile-form-p1": {
    ur: "درخواست جمع کرانے سے پہلے فارم P-1 مکمل کر کے دستخط کر لیں۔",
    romanUr: "Darkhwast jama karane se pehle Form P-1 mukammal kar ke dastakhat kar lein.",
    en: "Complete and sign Application Form P-1 before visiting the office.",
  },
  "cnic-bform-crc": {
    ur: "اپنا نادرا بے فارم (CRC) یا یونین کونسل کا کمپیوٹرائزڈ پیدائش سرٹیفکیٹ (CRMS) — دونوں میں سے کوئی ایک ساتھ رکھیں۔",
    romanUr:
      "Apna NADRA B-Form (CRC) ya Union Council ka computerized birth certificate (CRMS) — dono mein se koi aik saath rakhein.",
    en: "Bring either your NADRA B-Form (CRC) or computerised birth certificate (CRMS) — not both.",
  },
  "cnic-parent-cnic": {
    ur: "والدین یا خونی رشتہ دار کا درست اور کارآمد شناختی کارڈ ساتھ رکھیں۔",
    romanUr:
      "Walidain ya khooni rishtedar ka durust aur valid CNIC saath rakhein.",
    en: "Bring a valid CNIC of a parent or blood relative.",
  },
  "cnic-relative-biometric": {
    ur: "بائیومیٹرک تصدیق کے لیے والدین یا 18+ بہن بھائی کو نادرا سینٹر ساتھ لے جائیں (نہ ہونے پر گزیٹڈ افسر یا عوامی نمائندے کی تصدیق لائیں؛ پاک آئی ڈی صرف آغاز کے لیے ہے)۔",
    romanUr:
      "Biometric tasdeeq ke liye walidain ya 18+ behan bhai ko NADRA centre saath le jayein (na hone par gazetted officer ya awami numainday ki tasdeeq layein; Pak ID sirf aaghaz ke liye hai).",
    en: "Have a parent or 18+ sibling attend the NADRA centre for biometric authentication (or bring gazetted officer / public representative attestation if unavailable; Pak ID app is start-only).",
  },
  "bc-hospital-slip": {
    ur: "یونین کونسل جانے سے پہلے اسپتال یا روایتی دائی (TBA) کا پیدائش سرٹیفکیٹ ساتھ رکھیں۔",
    romanUr:
      "Union Council jaane se pehle hospital ya riwayati dai (TBA) ka birth certificate saath rakhein.",
    en: "Bring the hospital or traditional birth attendant (TBA) birth certificate to the Union Council.",
  },
  "bc-parents-cnic": {
    ur: "والدین کے درست شناختی کارڈ کی کاپیاں ساتھ رکھیں۔",
    romanUr: "Walidain ke durust CNIC ki copies saath rakhein.",
    en: "Bring NIC copies of the parents to the Union Council.",
  },
  "bc-uc-form": {
    ur: "متعلقہ یونین کونسل کا پیدائش رجسٹریشن فارم پُر کر کے ساتھ جمع کروائیں۔",
    romanUr:
      "Mutalliqa Union Council ka birth registration form pur kar ke saath jama karwayein.",
    en: "Complete and bring the filled Union Council birth registration form.",
  },
  "bform-uc-birth-cert": {
    ur: "پہلے مرحلہ 1 مکمل کریں: یونین کونسل سے کمپیوٹرائزڈ پیدائش سرٹیفکیٹ بنوائیں۔",
    romanUr:
      "Pehle Marhala 1 mukammal karein: Union Council se computerized birth certificate banwayein.",
    en: "Complete Stage 1 first: obtain the computerised birth certificate from your Union Council.",
  },
  "bform-parents-cnic": {
    ur: "نادرا جانے سے پہلے درخواست دہندہ والد یا والدہ کا درست شناختی کارڈ (یا قانونی سرپرست کی صورت میں سرپرستی سرٹیفکیٹ سمیت) ساتھ رکھیں۔",
    romanUr:
      "NADRA jaane se pehle darkhwast dahinda walid ya walida ka durust CNIC (ya qanooni sarparast ki soorat mein guardianship certificate samait) saath rakhein.",
    en: "Bring the applying parent's valid CNIC (or legal guardian's CNIC with guardianship certificate) to NADRA.",
  },
  "bform-marriage-cert": {
    ur: "شادی سرٹیفکیٹ صرف تب درکار ہے اگر والدین کی شادی پہلے سے نادرا ریکارڈ میں درج نہ ہو — ایسی صورت میں پہلے نادرا میں شادی کا ریکارڈ اپڈیٹ کروائیں۔",
    romanUr:
      "Marriage certificate sirf tab darkar hai agar walidain ki shadi pehle se NADRA record mein darj na ho — aisi soorat mein pehle NADRA mein shadi ka record update karwayein.",
    en: "Only needed if parents' marriage is not yet on NADRA record — update the marriage record at NADRA first using the marriage certificate.",
  },
};

const DEFAULT_MISSING_GUIDANCE: LocalizedText = {
  ur: "دفتر جانے سے پہلے یہ دستاویز مکمل کر کے اپنے ہمراہ رکھیں۔",
  romanUr: "Daftar jaane se pehle yeh dastawez mukammal kar ke apne hamrah rakhein.",
  en: "Prepare and bring this document before visiting the office.",
};

const CNIC_ITEM_IDS = new Set([
  "domicile-applicant-id",
  "domicile-guardian-cnic",
  "cnic-parent-cnic",
  "bc-parents-cnic",
  "bform-parents-cnic",
]);

/**
 * Returns one short line of generic "how to fix it" guidance for missing or flagged items.
 * Returns null when status === "present".
 * Never invents requirements and never references personal data.
 */
export function getFixItGuidance(
  itemId: string,
  status: EvidenceStatus
): LocalizedText | null {
  if (status === "present") {
    return null;
  }

  if (status === "mismatch") {
    return {
      ur: "آپ کی تمام دستاویزات پر نام کے ہجے یکساں ہونے چاہئیں — تصحیح متعلقہ دستاویز جاری کرنے والے ادارے سے کروائیں۔",
      romanUr:
        "Aap ki tamam dastawezaat par naam ke hijjay yaksan hone chahiyein — tasheeh mutalliqa dastawez jari karne walay idaray se karwayein.",
      en: "The names on your documents must match — correction is done by the office that issued the document.",
    };
  }

  if (status === "expired") {
    if (CNIC_ITEM_IDS.has(itemId)) {
      return {
        ur: "درخواست جمع کرانے سے پہلے نادرا سے اس شناختی کارڈ کی تجدید (Renew) کروائیں۔",
        romanUr:
          "Darkhwast jama karane se pehle NADRA se is CNIC ki tajdeed (renew) karwayein.",
        en: "Renew this CNIC at NADRA first.",
      };
    }
    return {
      ur: "دفتر جانے سے پہلے متعلقہ ادارے سے اس زائد المیعاد دستاویز کی تجدید کروائیں۔",
      romanUr:
        "Daftar jaane se pehle mutalliqa idaray se is expired dastawez ki tajdeed karwayein.",
      en: "Renew or obtain a valid updated copy of this expired document before you go.",
    };
  }

  if (status === "unreadable") {
    return {
      ur: "اصل دستاویز کی صاف روشنی میں دوبارہ تصویر چیک کریں اور اصل دستاویز اپنے ساتھ لے کر جائیں۔",
      romanUr:
        "Asal dastawez ki saaf roshni mein dobara tasveer check karein aur asal dastawez apne saath le kar jayein.",
      en: "Re-check with a clear, well-lit photo and bring the clear physical original to the office.",
    };
  }

  return MISSING_ITEM_GUIDANCE[itemId] ?? DEFAULT_MISSING_GUIDANCE;
}
