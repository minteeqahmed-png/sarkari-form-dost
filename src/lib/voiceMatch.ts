import type {
  ApplicantRelation,
  CnicCardType,
  ServiceId,
  YesNoAnswer,
} from "./types";

export interface VoiceMatchResult<T> {
  readonly matched: boolean;
  readonly value: T | null;
  readonly matchedKeyword: string | null;
  readonly normalizedTranscript: string;
}

export interface KeywordRule<T> {
  readonly value: T;
  readonly keywords: readonly string[];
}

/**
 * Normalizes Urdu script, Roman Urdu, and English transcripts for deterministic matching.
 * Zero LLM calls, zero network calls.
 */
export function normalizeSpeechTranscript(raw: string): string {
  return raw
    .toLowerCase()
    // Remove Arabic/Urdu diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    // Normalize Arabic kaf/yeh variants to standard Urdu characters
    .replace(/ك/g, "ک")
    .replace(/ي/g, "ی")
    .replace(/ئ/g, "ی")
    // Replace punctuation with spaces
    .replace(/[.,!?؟،؛:"'()[\]{}\-_/\\|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(haystack: string, rawKeyword: string): boolean {
  const keyword = normalizeSpeechTranscript(rawKeyword);
  if (!keyword) return false;

  const paddedHaystack = ` ${haystack} `;
  const paddedKeyword = ` ${keyword} `;
  return paddedHaystack.includes(paddedKeyword);
}

function matchByRules<T>(
  rawTranscript: string,
  rules: readonly KeywordRule<T>[]
): VoiceMatchResult<T> {
  const normalizedTranscript = normalizeSpeechTranscript(rawTranscript);
  if (!normalizedTranscript) {
    return {
      matched: false,
      value: null,
      matchedKeyword: null,
      normalizedTranscript,
    };
  }

  let bestValue: T | null = null;
  let bestKeyword: string | null = null;
  let bestLength = -1;
  let tiedDifferentValue = false;

  for (const rule of rules) {
    for (const kw of rule.keywords) {
      if (containsPhrase(normalizedTranscript, kw)) {
        const normKw = normalizeSpeechTranscript(kw);
        const score = normKw.length;
        if (score > bestLength) {
          bestLength = score;
          bestValue = rule.value;
          bestKeyword = kw;
          tiedDifferentValue = false;
        } else if (score === bestLength && bestValue !== rule.value) {
          tiedDifferentValue = true;
        }
      }
    }
  }

  if (bestValue === null || tiedDifferentValue) {
    return {
      matched: false,
      value: null,
      matchedKeyword: null,
      normalizedTranscript,
    };
  }

  return {
    matched: true,
    value: bestValue,
    matchedKeyword: bestKeyword,
    normalizedTranscript,
  };
}

/**
 * Exported keyword dictionaries so tests and documentation can inspect every supported phrase.
 */
export const SERVICE_VOICE_RULES: readonly KeywordRule<ServiceId>[] = [
  {
    value: "punjab-domicile",
    keywords: [
      "پنجاب ڈومیسائل",
      "ڈومیسائل سرٹیفکیٹ",
      "ڈومیسائل",
      "ڈومیسائیل",
      "سکونتی سرٹیفکیٹ",
      "رہائشی سرٹیفکیٹ",
      "punjab domicile",
      "domicile certificate",
      "domicile",
      "domisael",
      "rehaishi certificate",
      "first service",
      "pehli service",
    ],
  },
  {
    value: "first-cnic-18",
    keywords: [
      "پہلا شناختی کارڈ",
      "شناختی کارڈ",
      "سی این آئی سی",
      "اٹھارہ سال",
      "18 سال",
      "اسمارٹ شناختی کارڈ",
      "سمارٹ شناختی کارڈ",
      "first cnic",
      "pehla cnic",
      "pehla shanakhti card",
      "shanakhti card",
      "shinakhti card",
      "cnic",
      "id card",
      "national id",
      "18 saal",
      "atharah saal",
      "second service",
      "doosri service",
    ],
  },
  {
    value: "birth-cert-bform",
    keywords: [
      "پیدائش سرٹیفکیٹ",
      "پیدائشی سرٹیفکیٹ",
      "بے فارم",
      "ب فارم",
      "برتھ سرٹیفکیٹ",
      "یونین کونسل پیدائش",
      "سی آر سی",
      "birth certificate",
      "paidaish certificate",
      "paidashi certificate",
      "b form",
      "bay form",
      "be form",
      "bform",
      "crc",
      "child registration",
      "third service",
      "teesri service",
    ],
  },
];

export const RELATION_VOICE_RULES: readonly KeywordRule<ApplicantRelation>[] = [
  {
    value: "self",
    keywords: [
      "اپنے لیے",
      "اپنے لئے",
      "میرے لیے",
      "خود درخواست گزار",
      "میرا اپنا",
      "خود",
      "ذاتی",
      "apne liye",
      "apnay liye",
      "mere liye",
      "mera apna",
      "khud",
      "zaati",
      "for myself",
      "myself",
      "self",
      "for me",
    ],
  },
  {
    value: "family_member",
    keywords: [
      "گھر کے فرد کے لیے",
      "گھر کے فرد",
      "فیملی ممبر",
      "خاندان کے فرد",
      "فیملی",
      "خاندان",
      "بیٹے",
      "بیٹی",
      "بچے",
      "بھائی",
      "بہن",
      "والد",
      "والدہ",
      "شوہر",
      "بیوی",
      "ghar ke fard ke liye",
      "ghar ke fard",
      "family member",
      "for a family member",
      "family",
      "khandan",
      "beta",
      "beti",
      "bachay",
      "bhai",
      "behan",
      "walid",
      "walida",
      "shohar",
      "biwi",
      "relative",
    ],
  },
];

export const CARD_TYPE_VOICE_RULES: readonly KeywordRule<CnicCardType>[] = [
  {
    value: "plain",
    keywords: [
      "سادہ شناختی کارڈ",
      "سادہ کارڈ",
      "سادہ",
      "بغیر چپ",
      "مفت والا",
      "saada cnic",
      "sada cnic",
      "saada card",
      "sada card",
      "saada",
      "sada",
      "plain cnic",
      "plain card",
      "plain",
      "regular card",
      "standard card",
    ],
  },
  {
    value: "smart",
    keywords: [
      "اسمارٹ شناختی کارڈ",
      "سمارٹ شناختی کارڈ",
      "اسمارٹ کارڈ",
      "سمارٹ کارڈ",
      "چپ والا کارڈ",
      "چپ والا",
      "اسمارٹ",
      "سمارٹ",
      "smart nic",
      "smart cnic",
      "smart card",
      "chip wala card",
      "chip wala",
      "chip card",
      "smart",
    ],
  },
];

const NO_KEYWORDS: readonly string[] = [
  "جی نہیں",
  "بالکل نہیں",
  "موجود نہیں ہے",
  "موجود نہیں",
  "پاس نہیں ہے",
  "پاس نہیں",
  "نہیں ہے",
  "نہیں",
  "نہ",
  "ji nahi",
  "jee nahi",
  "bilkul nahi",
  "maujood nahi",
  "paas nahi",
  "nahi hai",
  "naheen",
  "nahi",
  "do not have",
  "dont have",
  "not available",
  "no",
  "nope",
];

const YES_KEYWORDS: readonly string[] = [
  "جی ہاں",
  "جی بالکل",
  "موجود ہے",
  "پاس ہے",
  "بن چکا ہے",
  "ہاں جی",
  "ہاں",
  "ji haan",
  "jee haan",
  "haan ji",
  "maujood hai",
  "paas hai",
  "ban chuka hai",
  "haan",
  "han",
  "yes i have",
  "i have",
  "yes",
  "yeah",
  "yep",
];

export const YES_NO_VOICE_RULES: readonly KeywordRule<YesNoAnswer>[] = [
  { value: "no", keywords: NO_KEYWORDS },
  { value: "yes", keywords: YES_KEYWORDS },
];

export const STAGE_VOICE_RULES: readonly KeywordRule<1 | 2>[] = [
  {
    value: 1,
    keywords: [
      "مرحلہ ایک",
      "مرحلہ 1",
      "پہلا مرحلہ",
      "یونین کونسل پیدائش سرٹیفکیٹ",
      "یونین کونسل",
      "پہلے یونین کونسل",
      "پہلا",
      "marhala 1",
      "marhala aik",
      "pehla marhala",
      "pehle union council",
      "union council",
      "stage 1",
      "stage one",
      "first stage",
      "step 1",
      "step one",
    ],
  },
  {
    value: 2,
    keywords: [
      "مرحلہ دو",
      "مرحلہ 2",
      "دوسرا مرحلہ",
      "نادرا بے فارم",
      "نادرا ب فارم",
      "بے فارم کا مرحلہ",
      "یونین کونسل سرٹیفکیٹ بن چکا",
      "دوسرا",
      "marhala 2",
      "marhala do",
      "doosra marhala",
      "nadra b form",
      "b form stage",
      "stage 2",
      "stage two",
      "second stage",
      "step 2",
      "step two",
    ],
  },
];

export function matchServiceVoice(
  transcript: string
): VoiceMatchResult<ServiceId> {
  return matchByRules(transcript, SERVICE_VOICE_RULES);
}

export function matchRelationVoice(
  transcript: string
): VoiceMatchResult<ApplicantRelation> {
  return matchByRules(transcript, RELATION_VOICE_RULES);
}

export function matchCardTypeVoice(
  transcript: string
): VoiceMatchResult<CnicCardType> {
  return matchByRules(transcript, CARD_TYPE_VOICE_RULES);
}

/**
 * Evaluates negative keywords BEFORE affirmative keywords so phrases like
 * "جی نہیں" or "بے فارم موجود نہیں ہے" always match "no" rather than "ہاں/ہے".
 */
export function matchYesNoVoice(
  transcript: string
): VoiceMatchResult<YesNoAnswer> {
  const normalizedTranscript = normalizeSpeechTranscript(transcript);
  if (!normalizedTranscript) {
    return {
      matched: false,
      value: null,
      matchedKeyword: null,
      normalizedTranscript,
    };
  }

  for (const noKw of NO_KEYWORDS) {
    if (containsPhrase(normalizedTranscript, noKw)) {
      return {
        matched: true,
        value: "no",
        matchedKeyword: noKw,
        normalizedTranscript,
      };
    }
  }

  for (const yesKw of YES_KEYWORDS) {
    if (containsPhrase(normalizedTranscript, yesKw)) {
      return {
        matched: true,
        value: "yes",
        matchedKeyword: yesKw,
        normalizedTranscript,
      };
    }
  }

  return {
    matched: false,
    value: null,
    matchedKeyword: null,
    normalizedTranscript,
  };
}

export function matchStageVoice(transcript: string): VoiceMatchResult<1 | 2> {
  return matchByRules(transcript, STAGE_VOICE_RULES);
}
