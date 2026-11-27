import { CHECKLISTS } from "./checklists";
import { maskCnic, sanitizeTextForCnic } from "./privacy";
import type {
  DocumentExtraction,
  EvidenceStatus,
  ExtractionFlag,
  ItemEvidence,
  LocalizedText,
  SampleVariantId,
  ScanAnalysisResult,
  ScanItemInput,
  ServiceId,
} from "./types";

/**
 * Below this confidence threshold, extracted values are NEVER guessed;
 * the item is marked "unreadable" and the UI asks for a re-take or manual confirmation.
 */
export const CONFIDENCE_THRESHOLD = 0.75;

export const DEFAULT_REFERENCE_DATE = "2026-11-26";

interface RawMockFixture {
  readonly documentType: LocalizedText;
  readonly applicantName: string | null;
  readonly guardianName: string | null;
  /** Synthetic SAMPLE CNIC — always masked via maskCnic before exposure. */
  readonly syntheticCnic: string | null;
  readonly issueDate: string | null;
  readonly expiryDate: string | null;
  readonly confidence: number;
  readonly forceUnreadable?: boolean;
}

/**
 * Clearly fake synthetic SAMPLE person names & numbers.
 * Never real citizen data.
 */
const SAMPLE_APPLICANT_CLEAN = "Muhammad Bilal Ahmed";
const SAMPLE_APPLICANT_MISMATCH = "Mohammad Belal Ahmad";
const SAMPLE_GUARDIAN_CLEAN = "Tariq Mehmood Ahmed";

const SAMPLE_APPLICANT_FAKE_CNIC = "00000-0000419-7";
const SAMPLE_GUARDIAN_FAKE_CNIC = "00000-0000882-3";
const SAMPLE_CHILD_FAKE_BFORM = "00000-0000512-9";

const CLEAN_FIXTURES: Readonly<Record<string, RawMockFixture>> = {
  // 1. Punjab Domicile (7 verified items)
  "domicile-photo": {
    documentType: {
      ur: "نمونہ (SAMPLE): پاسپورٹ سائز تصویر",
      romanUr: "SAMPLE: Passport size tasveer",
      en: "SAMPLE: Passport-size Photograph",
    },
    applicantName: null,
    guardianName: null,
    syntheticCnic: null,
    issueDate: "2026-11-01",
    expiryDate: null,
    confidence: 0.98,
  },
  "domicile-applicant-id": {
    documentType: {
      ur: "نمونہ (SAMPLE): درخواست گزار شناختی کارڈ",
      romanUr: "SAMPLE: Darkhwast guzar CNIC",
      en: "SAMPLE: Applicant CNIC",
    },
    applicantName: SAMPLE_APPLICANT_CLEAN,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_APPLICANT_FAKE_CNIC,
    issueDate: "2023-06-10",
    expiryDate: "2033-06-10",
    confidence: 0.96,
  },
  "domicile-guardian-cnic": {
    documentType: {
      ur: "نمونہ (SAMPLE): والد کا شناختی کارڈ",
      romanUr: "SAMPLE: Walid ka CNIC",
      en: "SAMPLE: Father CNIC",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2021-03-15",
    expiryDate: "2031-03-15",
    confidence: 0.95,
  },
  "domicile-affidavit-300": {
    documentType: {
      ur: "نمونہ (SAMPLE): 300 روپے ای اسٹامپ حلف نامہ",
      romanUr: "SAMPLE: Rs 300 e-Stamp Affidavit",
      en: "SAMPLE: Rs 300 e-Stamp Affidavit",
    },
    applicantName: SAMPLE_APPLICANT_CLEAN,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_APPLICANT_FAKE_CNIC,
    issueDate: "2026-11-18",
    expiryDate: null,
    confidence: 0.93,
  },
  "domicile-education-cert": {
    documentType: {
      ur: "نمونہ (SAMPLE): میٹرک تعلیمی سرٹیفکیٹ",
      romanUr: "SAMPLE: Matric taleemi certificate",
      en: "SAMPLE: Matriculation Education Certificate",
    },
    applicantName: SAMPLE_APPLICANT_CLEAN,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: null,
    issueDate: "2022-08-20",
    expiryDate: null,
    confidence: 0.94,
  },
  "domicile-utility-bill": {
    documentType: {
      ur: "نمونہ (SAMPLE): بجلی کا بل (LESCO)",
      romanUr: "SAMPLE: Bijli ka utility bill (LESCO)",
      en: "SAMPLE: Electricity Utility Bill (LESCO)",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: null,
    issueDate: "2026-10-25",
    expiryDate: null,
    confidence: 0.92,
  },
  "domicile-form-p1": {
    documentType: {
      ur: "نمونہ (SAMPLE): ڈومیسائل فارم P-1",
      romanUr: "SAMPLE: Domicile Form P-1",
      en: "SAMPLE: Application Form P-1",
    },
    applicantName: SAMPLE_APPLICANT_CLEAN,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_APPLICANT_FAKE_CNIC,
    issueDate: "2026-11-20",
    expiryDate: null,
    confidence: 0.95,
  },

  // 2. First CNIC at age 18 (3 reported candidate items)
  "cnic-bform-crc": {
    documentType: {
      ur: "نمونہ (SAMPLE): نادرا بے فارم (CRC) / پیدائش سرٹیفکیٹ (CRMS)",
      romanUr: "SAMPLE: NADRA B-Form (CRC) / CRMS Birth Certificate",
      en: "SAMPLE: NADRA B-Form (CRC) / CRMS Birth Certificate",
    },
    applicantName: SAMPLE_APPLICANT_CLEAN,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_CHILD_FAKE_BFORM,
    issueDate: "2015-04-12",
    expiryDate: null,
    confidence: 0.95,
  },
  "cnic-parent-cnic": {
    documentType: {
      ur: "نمونہ (SAMPLE): والدین / خونی رشتہ دار کا شناختی کارڈ",
      romanUr: "SAMPLE: Walidain / khooni rishtedar ka CNIC",
      en: "SAMPLE: Parent / Blood Relative CNIC",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2021-03-15",
    expiryDate: "2031-03-15",
    confidence: 0.94,
  },
  "cnic-relative-biometric": {
    documentType: {
      ur: "نمونہ (SAMPLE): بائیومیٹرک تصدیقی اقرار",
      romanUr: "SAMPLE: Biometric tasdeeq iqrar",
      en: "SAMPLE: Biometric Verification Confirmation",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2026-11-25",
    expiryDate: null,
    confidence: 0.97,
  },

  // 3. Birth Certificate + B-Form (6 reported items)
  "bc-hospital-slip": {
    documentType: {
      ur: "نمونہ (SAMPLE): اسپتال / دائی پیدائش سرٹیفکیٹ",
      romanUr: "SAMPLE: Hospital / TBA Birth Certificate",
      en: "SAMPLE: Hospital / TBA Birth Certificate",
    },
    applicantName: "Zainab Tariq",
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: null,
    issueDate: "2026-09-10",
    expiryDate: null,
    confidence: 0.93,
  },
  "bc-parents-cnic": {
    documentType: {
      ur: "نمونہ (SAMPLE): والدین کے شناختی کارڈ کاپیاں",
      romanUr: "SAMPLE: Walidain ke CNIC copies",
      en: "SAMPLE: Parents' NIC Copies",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2021-03-15",
    expiryDate: "2031-03-15",
    confidence: 0.95,
  },
  "bc-uc-form": {
    documentType: {
      ur: "نمونہ (SAMPLE): پُر شدہ یونین کونسل پیدائش فارم",
      romanUr: "SAMPLE: Pur-shuda Union Council Birth Registration Form",
      en: "SAMPLE: Filled Union Council Birth Registration Form",
    },
    applicantName: "Zainab Tariq",
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: null,
    issueDate: "2026-09-15",
    expiryDate: null,
    confidence: 0.92,
  },
  "bform-uc-birth-cert": {
    documentType: {
      ur: "نمونہ (SAMPLE): یونین کونسل پیدائش سرٹیفکیٹ",
      romanUr: "SAMPLE: Union Council Birth Certificate",
      en: "SAMPLE: Union Council Computerised Birth Certificate",
    },
    applicantName: "Zainab Tariq",
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: null,
    issueDate: "2026-10-05",
    expiryDate: null,
    confidence: 0.96,
  },
  "bform-parents-cnic": {
    documentType: {
      ur: "نمونہ (SAMPLE): درخواست دہندہ والد یا والدہ کا شناختی کارڈ",
      romanUr: "SAMPLE: Darkhwast dahinda walid ya walida ka CNIC",
      en: "SAMPLE: Applying Parent CNIC",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2021-03-15",
    expiryDate: "2031-03-15",
    confidence: 0.95,
  },
  "bform-marriage-cert": {
    documentType: {
      ur: "نمونہ (SAMPLE): والدین کا شادی سرٹیفکیٹ",
      romanUr: "SAMPLE: Walidain ka Marriage Certificate",
      en: "SAMPLE: Parents' Marriage Certificate",
    },
    applicantName: null,
    guardianName: SAMPLE_GUARDIAN_CLEAN,
    syntheticCnic: SAMPLE_GUARDIAN_FAKE_CNIC,
    issueDate: "2020-02-01",
    expiryDate: null,
    confidence: 0.94,
  },
};

function getVariantFixture(
  itemId: string,
  variant: SampleVariantId = "clean"
): RawMockFixture {
  const base = CLEAN_FIXTURES[itemId] ?? {
    documentType: {
      ur: "نمونہ (SAMPLE): سرکاری دستاویز",
      romanUr: "SAMPLE: Sarkari dastawez",
      en: "SAMPLE: Supporting Document",
    },
    applicantName: null,
    guardianName: null,
    syntheticCnic: null,
    issueDate: "2026-01-01",
    expiryDate: null,
    confidence: 0.9,
  };

  if (variant === "expired") {
    return {
      ...base,
      issueDate: "2014-05-15",
      expiryDate: "2024-05-15",
    };
  }

  if (variant === "mismatch_name") {
    return {
      ...base,
      applicantName: SAMPLE_APPLICANT_MISMATCH,
    };
  }

  if (variant === "low_confidence") {
    return {
      ...base,
      applicantName: null,
      guardianName: null,
      syntheticCnic: null,
      issueDate: null,
      expiryDate: null,
      confidence: 0.42,
      forceUnreadable: true,
    };
  }

  return base;
}

/**
 * Normalizes a person's name for cross-document spelling comparison
 * (collapses whitespace and lowercases, preserving exact spelling characters).
 */
export function normalizeNameForComparison(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Checks if an ISO YYYY-MM-DD expiry date is strictly in the past
 * relative to the reference date (YYYY-MM-DD).
 */
export function isExpiredDate(
  expiryDate: string | null,
  referenceDate: string = DEFAULT_REFERENCE_DATE
): boolean {
  if (!expiryDate) {
    return false;
  }
  return expiryDate < referenceDate;
}

/**
 * Preset (a): Clean SAMPLE packet for Punjab Domicile — all 7 items present & matching.
 */
export function buildDomicileCleanPresetInputs(): ScanItemInput[] {
  return CHECKLISTS["punjab-domicile"].items.map((item) => ({
    itemId: item.id,
    kind: "sample",
    sampleVariant: "clean",
  }));
}

/**
 * Preset (b): Flawed SAMPLE packet for Punjab Domicile with EXACTLY 3 planted problems:
 * 1. Missing affidavit ("domicile-affidavit-300" -> missing_declared)
 * 2. Expired parent CNIC ("domicile-guardian-cnic" -> sampleVariant: "expired")
 * 3. Name-spelling mismatch ("domicile-education-cert" -> sampleVariant: "mismatch_name",
 *    "Mohammad Belal Ahmad" vs "Muhammad Bilal Ahmed" on Applicant CNIC & Form P-1)
 */
export function buildDomicileFlawedPresetInputs(): ScanItemInput[] {
  return CHECKLISTS["punjab-domicile"].items.map((item) => {
    if (item.id === "domicile-affidavit-300") {
      return {
        itemId: item.id,
        kind: "missing_declared",
      };
    }
    if (item.id === "domicile-guardian-cnic") {
      return {
        itemId: item.id,
        kind: "sample",
        sampleVariant: "expired",
      };
    }
    if (item.id === "domicile-education-cert") {
      return {
        itemId: item.id,
        kind: "sample",
        sampleVariant: "mismatch_name",
      };
    }
    return {
      itemId: item.id,
      kind: "sample",
      sampleVariant: "clean",
    };
  });
}

/**
 * Generic clean SAMPLE preset builder for any of the 3 locked services.
 */
export function buildCleanSampleInputsForService(
  serviceId: ServiceId
): ScanItemInput[] {
  return CHECKLISTS[serviceId].items.map((item) => ({
    itemId: item.id,
    kind: "sample",
    sampleVariant: "clean",
  }));
}

export interface RunMockScanOptions {
  readonly referenceDate?: string;
}

/**
 * Deterministic mock extraction + cross-document verification engine.
 * Performs:
 * 1. Per-item mock extraction (handling missing, photo-in-mock-mode, and sample variants)
 * 2. Confidence check (never guesses when unreadable or confidence < CONFIDENCE_THRESHOLD)
 * 3. Expiry date check against referenceDate
 * 4. Cross-document applicant name spelling check across all readable documents
 * 5. Strict CNIC masking (last 4 digits only)
 */
export function runMockScanAnalysis(
  serviceId: ServiceId,
  inputs: readonly ScanItemInput[],
  options: RunMockScanOptions = {}
): ScanAnalysisResult {
  const referenceDate = options.referenceDate ?? DEFAULT_REFERENCE_DATE;
  const checklist = CHECKLISTS[serviceId];
  const inputMap = new Map(inputs.map((entry) => [entry.itemId, entry]));

  // First pass: extract individual document details
  interface PreliminaryExtraction {
    readonly itemId: string;
    readonly inputKind: ScanItemInput["kind"];
    readonly isSample: boolean;
    readonly documentType: LocalizedText;
    readonly extractedName: string | null;
    readonly guardianName: string | null;
    readonly maskedCnic: string | null;
    readonly issueDate: string | null;
    readonly expiryDate: string | null;
    readonly confidence: number;
    readonly isMissing: boolean;
    readonly isUnreadable: boolean;
    readonly isExpired: boolean;
  }

  const prelims: PreliminaryExtraction[] = checklist.items.map((item) => {
    const userEntry = inputMap.get(item.id);
    const kind = userEntry?.kind ?? "missing_declared";

    if (kind === "missing_declared") {
      return {
        itemId: item.id,
        inputKind: "missing_declared",
        isSample: false,
        documentType: item.label,
        extractedName: null,
        guardianName: null,
        maskedCnic: null,
        issueDate: null,
        expiryDate: null,
        confidence: 1,
        isMissing: true,
        isUnreadable: false,
        isExpired: false,
      };
    }

    // Both "sample" and "photo" in mock mode attach the mock fixture for that item
    const variant: SampleVariantId =
      kind === "sample" ? (userEntry?.sampleVariant ?? "clean") : "clean";
    const fixture = getVariantFixture(item.id, variant);

    const isUnreadable =
      Boolean(fixture.forceUnreadable) ||
      fixture.confidence < CONFIDENCE_THRESHOLD;

    if (isUnreadable) {
      return {
        itemId: item.id,
        inputKind: kind,
        isSample: true,
        documentType: fixture.documentType,
        // Never guess values on low-confidence or unreadable documents
        extractedName: null,
        guardianName: null,
        maskedCnic: null,
        issueDate: null,
        expiryDate: null,
        confidence: fixture.confidence,
        isMissing: false,
        isUnreadable: true,
        isExpired: false,
      };
    }

    const expired = isExpiredDate(fixture.expiryDate, referenceDate);

    return {
      itemId: item.id,
      inputKind: kind,
      isSample: true,
      documentType: fixture.documentType,
      extractedName: fixture.applicantName
        ? sanitizeTextForCnic(fixture.applicantName)
        : null,
      guardianName: fixture.guardianName
        ? sanitizeTextForCnic(fixture.guardianName)
        : null,
      maskedCnic: fixture.syntheticCnic
        ? maskCnic(fixture.syntheticCnic)
        : null,
      issueDate: fixture.issueDate,
      expiryDate: fixture.expiryDate,
      confidence: fixture.confidence,
      isMissing: false,
      isUnreadable: false,
      isExpired: expired,
    };
  });

  // Determine canonical applicant name from primary ID doc if available, else first readable doc with extractedName
  const primaryIdIds = new Set([
    "domicile-applicant-id",
    "cnic-bform-crc",
    "bform-uc-birth-cert",
    "bc-hospital-slip",
  ]);
  const primaryWithName = prelims.find(
    (p) => primaryIdIds.has(p.itemId) && p.extractedName !== null
  );
  const firstWithName = prelims.find((p) => p.extractedName !== null);
  const canonicalApplicantName =
    primaryWithName?.extractedName ?? firstWithName?.extractedName ?? null;
  const canonicalNormalized = canonicalApplicantName
    ? normalizeNameForComparison(canonicalApplicantName)
    : null;

  let mismatchCount = 0;
  let expiredCount = 0;
  let missingCount = 0;
  let unreadableCount = 0;

  // Second pass: cross-check names + finalize status & flags
  const extractions: DocumentExtraction[] = prelims.map((p) => {
    const flags: ExtractionFlag[] = [];

    if (p.isMissing) {
      missingCount += 1;
      flags.push({
        code: "MISSING_DECLARED",
        message: {
          ur: "یہ دستاویز ابھی موجود نہیں ہے (صارف کی نشاندہی)",
          romanUr: "Yeh dastawez abhi maujood nahi hai",
          en: "Marked as not available yet",
        },
      });
      return {
        itemId: p.itemId,
        isSample: p.isSample,
        inputKind: p.inputKind,
        documentType: p.documentType,
        extractedName: null,
        guardianName: null,
        maskedCnic: null,
        issueDate: null,
        expiryDate: null,
        confidence: p.confidence,
        status: "missing",
        flags,
      };
    }

    if (p.isUnreadable) {
      unreadableCount += 1;
      flags.push({
        code: "LOW_CONFIDENCE_OR_UNREADABLE",
        message: {
          ur: "تصویر دھندلی ہے یا اعتماد کم ہے — اندازہ نہیں لگایا گیا۔ دوبارہ تصویر لیں یا دستی تصدیق کریں۔",
          romanUr:
            "Tasveer dhundli hai ya confidence kam hai — andaza nahi lagaya gaya. Dobara tasveer lein ya dasti tasdeeq karein.",
          en: "Low confidence or unreadable image — values were not guessed. Please re-take the photo or manually confirm.",
        },
      });
      return {
        itemId: p.itemId,
        isSample: p.isSample,
        inputKind: p.inputKind,
        documentType: p.documentType,
        extractedName: null,
        guardianName: null,
        maskedCnic: null,
        issueDate: null,
        expiryDate: null,
        confidence: p.confidence,
        status: "unreadable",
        flags,
      };
    }

    const hasNameMismatch =
      canonicalApplicantName !== null &&
      canonicalNormalized !== null &&
      p.extractedName !== null &&
      normalizeNameForComparison(p.extractedName) !== canonicalNormalized;

    if (hasNameMismatch && p.extractedName && canonicalApplicantName) {
      flags.push({
        code: "NAME_SPELLING_MISMATCH",
        expectedValue: canonicalApplicantName,
        actualValue: p.extractedName,
        message: {
          ur: `نام کے ہجے میں فرق: بنیادی دستاویز پر "${canonicalApplicantName}" جبکہ اس دستاویز پر "${p.extractedName}" درج ہے۔`,
          romanUr: `Naam ke hijjay mein farq: bunyadi dastawez par "${canonicalApplicantName}" jabke is dastawez par "${p.extractedName}" darj hai.`,
          en: `Name spelling mismatch: "${canonicalApplicantName}" on primary ID vs "${p.extractedName}" on this document.`,
        },
      });
    }

    if (p.isExpired && p.expiryDate) {
      flags.push({
        code: "EXPIRED_DOCUMENT",
        actualValue: p.expiryDate,
        message: {
          ur: `دستاویز کی معیاد ختم ہو چکی ہے (تاریخِ تنسیخ: ${p.expiryDate})۔`,
          romanUr: `Dastawez ki miyad khatam ho chuki hai (Expiry: ${p.expiryDate}).`,
          en: `Document has expired (Expiry date: ${p.expiryDate}).`,
        },
      });
    }

    let status: EvidenceStatus = "present";
    if (hasNameMismatch) {
      status = "mismatch";
      mismatchCount += 1;
    } else if (p.isExpired) {
      status = "expired";
      expiredCount += 1;
    }

    return {
      itemId: p.itemId,
      isSample: p.isSample,
      inputKind: p.inputKind,
      documentType: p.documentType,
      extractedName: p.extractedName,
      guardianName: p.guardianName,
      maskedCnic: p.maskedCnic,
      issueDate: p.issueDate,
      expiryDate: p.expiryDate,
      confidence: p.confidence,
      status,
      flags,
    };
  });

  return {
    mode: "mock",
    serviceId,
    referenceDate,
    canonicalApplicantName,
    extractions,
    mismatchCount,
    expiredCount,
    missingCount,
    unreadableCount,
  };
}

/**
 * Converts reviewed extractions (plus any manual status overrides from the user)
 * into deterministic ItemEvidence[] for checklistEngine.evaluateChecklist().
 */
export function extractionsToEvidence(
  extractions: readonly DocumentExtraction[],
  manualStatusOverrides: Readonly<Record<string, EvidenceStatus>> = {}
): ItemEvidence[] {
  return extractions.map((extraction) => {
    const overriddenStatus = manualStatusOverrides[extraction.itemId];
    const finalStatus = overriddenStatus ?? extraction.status;
    const primaryFlag = extraction.flags[0]?.message.en;

    return {
      itemId: extraction.itemId,
      status: finalStatus,
      detail: overriddenStatus
        ? `Manually set to ${overriddenStatus}`
        : primaryFlag,
    };
  });
}
