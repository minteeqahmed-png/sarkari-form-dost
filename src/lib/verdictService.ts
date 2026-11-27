import { confirmReadyVerdict, evaluateChecklist } from "./checklistEngine";
import { getFixItGuidance } from "./guidance";
import type {
  ChecklistEvaluation,
  EvaluatedChecklistItem,
  ItemEvidence,
  LocalizedText,
  ReadyScore,
  ServiceId,
  Verdict,
  VerdictConfirmation,
} from "./types";

export interface VerdictItemCardModel {
  readonly evaluated: EvaluatedChecklistItem;
  readonly guidance: LocalizedText | null;
}

export interface ScoreRingGeometry {
  readonly radius: number;
  readonly circumference: number;
  readonly progressRatio: number;
  readonly strokeDashoffset: number;
  readonly ready: number;
  readonly total: number;
  readonly percentage: number;
}

export type VerdictDisplayMode = "scored_verdict" | "pending_verification";

export interface VerdictScreenModel {
  readonly serviceId: ServiceId;
  readonly displayMode: VerdictDisplayMode;
  readonly showVerdictBanner: boolean;
  readonly showScoreRing: boolean;
  /** Strictly null when displayMode === "pending_verification". */
  readonly finalVerdict: Verdict | null;
  /** Strictly null when displayMode === "pending_verification". */
  readonly ring: ScoreRingGeometry | null;
  readonly evaluation: ChecklistEvaluation;
  readonly checkerConfirmation: VerdictConfirmation;
  readonly checkerBlockedTamperedReady: boolean;
  readonly verifiedRequiredCards: readonly VerdictItemCardModel[];
  readonly nonScoredCards: readonly VerdictItemCardModel[];
  readonly spokenSummary: LocalizedText;
}

export function computeScoreRingGeometry(
  score: ReadyScore,
  radius = 54
): ScoreRingGeometry {
  const circumference = Number((2 * Math.PI * radius).toFixed(4));
  const rawRatio = score.total > 0 ? score.ready / score.total : 0;
  const progressRatio = Math.min(Math.max(rawRatio, 0), 1);
  const strokeDashoffset = Number(
    (circumference * (1 - progressRatio)).toFixed(4)
  );

  return {
    radius,
    circumference,
    progressRatio,
    strokeDashoffset,
    ready: score.ready,
    total: score.total,
    percentage: score.percentage,
  };
}

function toCardModels(
  entries: readonly EvaluatedChecklistItem[]
): VerdictItemCardModel[] {
  return entries.map((evaluated) => ({
    evaluated,
    guidance: getFixItGuidance(evaluated.item.id, evaluated.status),
  }));
}

function buildSpokenSummary(
  displayMode: VerdictDisplayMode,
  finalVerdict: Verdict | null,
  evaluation: ChecklistEvaluation
): LocalizedText {
  if (displayMode === "pending_verification") {
    return {
      ur: "اس سروس کی حتمی تیاری چیک ابھی دستیاب نہیں کیونکہ اس کی دستاویزات کی فہرست ابھی حتمی سرکاری تصدیق کے مرحلے میں ہے (رپورٹ شدہ فہرست کے مطابق آپ کے کاغذات نیچے دکھائے گئے ہیں)۔",
      romanUr:
        "Is service ki hatmi tayyari check abhi dastyab nahi kyunkay is ki dastawezaat ki fehrist abhi hatmi sarkari tasdeeq ke marhalay mein hai (labelled fehrist ke mutabiq aap ke kaghzaat neeche dikhaye gaye hain).",
      en: "Final check is not available for this service yet — its document list is currently reported and pending direct requirements-page verification. Your provided documents are listed below against the labelled items.",
    };
  }

  const { ready, total } = evaluation.score;
  const issuesCount = total - ready;

  if (finalVerdict === "ready") {
    return {
      ur: `ماشاءاللہ! آپ کی تمام ${total} تصدیق شدہ مطلوبہ دستاویزات مکمل اور درست ہیں۔ آپ دفتر جانے کے لیے تیار ہیں۔`,
      romanUr: `MashaAllah! Aap ki tamam ${total} tasdeeq-shuda matlooba dastawezaat mukammal aur durust hain. Aap daftar jaane ke liye tayyar hain.`,
      en: `All ${total} verified required documents are present and matching. You are Ready to visit the office.`,
    };
  }

  return {
    ur: `ابھی دفتر نہ جائیں — ${total} میں سے ${ready} تصدیق شدہ دستاویزات تیار ہیں اور ${issuesCount} میں کمی یا درستگی درکار ہے۔ نیچے دی گئی رہنمائی دیکھیں۔`,
    romanUr: `Abhi daftar na jayein — ${total} mein se ${ready} tasdeeq-shuda dastawezaat tayyar hain aur ${issuesCount} mein kami ya durustgi darkar hai. Neeche di gayi rehnumai dekhein.`,
    en: `Not Ready yet — ${ready} of ${total} verified required documents are ready, and ${issuesCount} item(s) need attention before you travel. Follow the Guidance steps below.`,
  };
}

export interface BuildVerdictScreenOptions {
  /**
   * Defaults to evaluateChecklist(serviceId, evidence).verdict.
   * Injectable so tests (or untrusted upstream callers) claiming "ready"
   * are verified through confirmReadyVerdict and forced to fail closed.
   */
  readonly claimedVerdict?: Verdict;
}

/**
 * Verdict Screen Pipeline:
 * 1. Runs checklistEngine.evaluateChecklist(serviceId, evidence).
 * 2. Runs mandatory confirmReadyVerdict(...) checker pass BEFORE anything is shown.
 * 3. Fails closed: if checker disagrees with a "ready" claim, forces "not_ready".
 * 4. Handles NO_VERIFIED_REQUIREMENTS cleanly (no Ready/Not Ready banner, no score ring).
 */
export function buildVerdictScreenModel(
  serviceId: ServiceId,
  evidence: readonly ItemEvidence[],
  options: BuildVerdictScreenOptions = {}
): VerdictScreenModel {
  const initialEvaluation = evaluateChecklist(serviceId, evidence);
  const proposedVerdict = options.claimedVerdict ?? initialEvaluation.verdict;
  const checkerConfirmation = confirmReadyVerdict(
    serviceId,
    evidence,
    proposedVerdict
  );

  const evaluation = checkerConfirmation.evaluation;
  const hasNoVerifiedRequirements = evaluation.reasons.includes(
    "NO_VERIFIED_REQUIREMENTS"
  );

  const checkerBlockedTamperedReady =
    proposedVerdict === "ready" && !checkerConfirmation.confirmed;

  const verifiedRequiredCards = toCardModels(evaluation.verifiedRequiredItems);
  const nonScoredCards = toCardModels([
    ...evaluation.verifiedOptionalItems,
    ...evaluation.reportedItems,
    ...evaluation.unverifiedItems,
  ]);

  if (hasNoVerifiedRequirements) {
    return {
      serviceId,
      displayMode: "pending_verification",
      showVerdictBanner: false,
      showScoreRing: false,
      finalVerdict: null,
      ring: null,
      evaluation,
      checkerConfirmation,
      checkerBlockedTamperedReady,
      verifiedRequiredCards,
      nonScoredCards,
      spokenSummary: buildSpokenSummary("pending_verification", null, evaluation),
    };
  }

  // Fail closed: ONLY show "ready" when both confirmation.confirmed === true AND verdict === "ready"
  const finalVerdict: Verdict =
    checkerConfirmation.confirmed && checkerConfirmation.verdict === "ready"
      ? "ready"
      : "not_ready";

  const ring = computeScoreRingGeometry(evaluation.score);

  return {
    serviceId,
    displayMode: "scored_verdict",
    showVerdictBanner: true,
    showScoreRing: true,
    finalVerdict,
    ring,
    evaluation,
    checkerConfirmation,
    checkerBlockedTamperedReady,
    verifiedRequiredCards,
    nonScoredCards,
    spokenSummary: buildSpokenSummary("scored_verdict", finalVerdict, evaluation),
  };
}
