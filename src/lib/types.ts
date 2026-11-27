export type Locale = "ur" | "romanUr" | "en";

export interface LocalizedText {
  readonly ur: string;
  readonly romanUr: string;
  readonly en: string;
}

export type VerificationStatus = "verified" | "reported" | "unverified";

export type ServiceId =
  | "punjab-domicile"
  | "first-cnic-18"
  | "birth-cert-bform";

/**
 * Locked 6-screen architecture:
 * 1. home, 2. intake, 3. scan, 4. analysis, 5. verdict, 6. packet
 */
export type ScreenId =
  | "home"
  | "intake"
  | "scan"
  | "analysis"
  | "verdict"
  | "packet";

export type CnicCardType = "plain" | "smart";

export type ApplicantRelation = "self" | "family_member";

export type YesNoAnswer = "yes" | "no";

export interface DomicileIntakeAnswers {
  readonly district: string;
  readonly applicantRelation: ApplicantRelation | null;
}

export interface FirstCnicIntakeAnswers {
  readonly cardType: CnicCardType | null;
  readonly hasBForm: YesNoAnswer | null;
}

export interface BirthCertBFormIntakeAnswers {
  readonly currentStage: 1 | 2 | null;
}

export interface IntakeStateByService {
  readonly "punjab-domicile": DomicileIntakeAnswers;
  readonly "first-cnic-18": FirstCnicIntakeAnswers;
  readonly "birth-cert-bform": BirthCertBFormIntakeAnswers;
}

export interface ServiceInfoField {
  readonly value: LocalizedText;
  readonly source: string;
  readonly verifiedDate: string | null;
  readonly verificationStatus: VerificationStatus;
}

export interface ChecklistItem {
  readonly id: string;
  readonly label: LocalizedText;
  readonly required: boolean;
  readonly source: string;
  readonly verifiedDate: string | null;
  readonly verificationStatus: VerificationStatus;
  readonly stage?: 1 | 2;
  readonly notes?: LocalizedText;
}

export interface FeeOption {
  readonly id: string;
  readonly label: LocalizedText;
  readonly amountPkr: number | null;
  readonly amountDisplay: LocalizedText;
  readonly cardType?: CnicCardType;
  readonly tier?:
    | "normal"
    | "urgent"
    | "executive"
    | "platform"
    | "total"
    | "varies";
  readonly stage?: 1 | 2;
  readonly processingDays?: number | null;
  readonly processingDaysDisplay?: LocalizedText;
  readonly source: string;
  readonly verifiedDate: string | null;
  readonly verificationStatus: VerificationStatus;
  readonly breakdown?: LocalizedText;
}

export interface ServiceStage {
  readonly stage: 1 | 2;
  readonly id: string;
  readonly title: LocalizedText;
  readonly authority: LocalizedText;
  readonly description: LocalizedText;
  readonly processingDays: ServiceInfoField;
}

export interface ServiceChecklist {
  readonly id: ServiceId;
  readonly province: "Punjab";
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly requiresCardTypeChoice?: boolean;
  readonly stages?: readonly ServiceStage[];
  readonly office: ServiceInfoField;
  readonly processingDays: ServiceInfoField;
  readonly fees: readonly FeeOption[];
  readonly items: readonly ChecklistItem[];
}

export type EvidenceStatus =
  | "present"
  | "missing"
  | "mismatch"
  | "expired"
  | "unreadable";

export interface ItemEvidence {
  readonly itemId: string;
  readonly status: EvidenceStatus;
  readonly detail?: string;
}

export type Verdict = "ready" | "not_ready";

export type NotReadyReason =
  | "MISSING_VERIFIED_REQUIRED"
  | "MISMATCH_OR_EXPIRED"
  | "INVENTED_REQUIREMENT_DETECTED"
  | "NO_VERIFIED_REQUIREMENTS"
  | "UNKNOWN_SERVICE";

export interface EvaluatedChecklistItem {
  readonly item: ChecklistItem;
  readonly status: EvidenceStatus;
  readonly detail?: string;
  readonly countedInScore: boolean;
}

export interface ReadyScore {
  readonly ready: number;
  readonly total: number;
  readonly percentage: number;
}

export interface ChecklistEvaluation {
  readonly serviceId: ServiceId;
  readonly verdict: Verdict;
  readonly score: ReadyScore;
  readonly reasons: readonly NotReadyReason[];
  readonly verifiedRequiredItems: readonly EvaluatedChecklistItem[];
  readonly verifiedOptionalItems: readonly EvaluatedChecklistItem[];
  readonly reportedItems: readonly EvaluatedChecklistItem[];
  readonly unverifiedItems: readonly EvaluatedChecklistItem[];
  readonly missingVerifiedRequiredIds: readonly string[];
  readonly flaggedVerifiedRequiredIds: readonly string[];
  readonly inventedRequirementIds: readonly string[];
}

export interface VerdictConfirmation {
  readonly confirmed: boolean;
  readonly verdict: Verdict;
  readonly evaluation: ChecklistEvaluation;
  readonly discrepancyReason?: string;
}

// ==========================================
// Step 3: Document Scan & Mock Analysis Types
// ==========================================

export type ScanInputKind = "photo" | "sample" | "missing_declared";

export type SampleVariantId =
  | "clean"
  | "expired"
  | "mismatch_name"
  | "low_confidence";

export interface ScanItemInput {
  readonly itemId: string;
  readonly kind: ScanInputKind;
  readonly sampleVariant?: SampleVariantId;
  /** Held strictly in local browser memory for preview; never sent in mock mode. */
  readonly fileName?: string;
}

export type ExtractionFlagCode =
  | "MISSING_DECLARED"
  | "EXPIRED_DOCUMENT"
  | "NAME_SPELLING_MISMATCH"
  | "LOW_CONFIDENCE_OR_UNREADABLE";

export interface ExtractionFlag {
  readonly code: ExtractionFlagCode;
  readonly message: LocalizedText;
  readonly expectedValue?: string;
  readonly actualValue?: string;
}

export interface DocumentExtraction {
  readonly itemId: string;
  readonly isSample: boolean;
  readonly inputKind: ScanInputKind;
  readonly documentType: LocalizedText;
  readonly extractedName: string | null;
  readonly guardianName: string | null;
  /** Masked CNIC showing ONLY last 4 digits (e.g. *****-****419-7). */
  readonly maskedCnic: string | null;
  readonly issueDate: string | null;
  readonly expiryDate: string | null;
  /** 0.0 - 1.0; values below CONFIDENCE_THRESHOLD are never guessed. */
  readonly confidence: number;
  readonly status: EvidenceStatus;
  readonly flags: readonly ExtractionFlag[];
}

export interface ScanAnalysisResult {
  readonly mode: "mock" | "gemini";
  readonly serviceId: ServiceId;
  readonly referenceDate: string;
  readonly canonicalApplicantName: string | null;
  readonly extractions: readonly DocumentExtraction[];
  readonly mismatchCount: number;
  readonly expiredCount: number;
  readonly missingCount: number;
  readonly unreadableCount: number;
}
