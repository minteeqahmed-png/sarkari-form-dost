import { CHECKLISTS } from "./checklists";
import type {
  ChecklistEvaluation,
  ChecklistItem,
  EvaluatedChecklistItem,
  EvidenceStatus,
  ItemEvidence,
  NotReadyReason,
  ServiceId,
  Verdict,
  VerdictConfirmation,
} from "./types";

const STATUS_SEVERITY: Record<EvidenceStatus, number> = {
  mismatch: 5,
  expired: 4,
  unreadable: 3,
  missing: 2,
  present: 1,
};

function mergeEvidence(
  evidence: readonly ItemEvidence[]
): ReadonlyMap<string, ItemEvidence> {
  const merged = new Map<string, ItemEvidence>();

  for (const entry of evidence) {
    const existing = merged.get(entry.itemId);
    if (
      !existing ||
      STATUS_SEVERITY[entry.status] >= STATUS_SEVERITY[existing.status]
    ) {
      merged.set(entry.itemId, entry);
    }
  }

  return merged;
}

/**
 * Evaluates a specific list of checklist items against provided evidence.
 * Exported with a test-only name so mixed verification tiers can be unit-tested
 * without exposing an override path to production callers.
 */
export function _evaluateChecklistItemsForTest(
  serviceId: ServiceId,
  items: readonly ChecklistItem[],
  evidence: readonly ItemEvidence[]
): ChecklistEvaluation {
  const evidenceMap = mergeEvidence(evidence);
  const knownItemIds = new Set(items.map((item) => item.id));

  const inventedRequirementIds = Array.from(
    new Set(
      evidence.map((e) => e.itemId).filter((id) => !knownItemIds.has(id))
    )
  );

  const verifiedRequiredItems: EvaluatedChecklistItem[] = [];
  const verifiedOptionalItems: EvaluatedChecklistItem[] = [];
  const reportedItems: EvaluatedChecklistItem[] = [];
  const unverifiedItems: EvaluatedChecklistItem[] = [];
  const missingVerifiedRequiredIds: string[] = [];
  const flaggedVerifiedRequiredIds: string[] = [];

  for (const item of items) {
    const matched = evidenceMap.get(item.id);
    const status: EvidenceStatus = matched ? matched.status : "missing";
    const detail = matched?.detail;

    if (item.verificationStatus === "verified") {
      if (item.required) {
        verifiedRequiredItems.push({
          item,
          status,
          detail,
          countedInScore: true,
        });
        if (status === "missing") {
          missingVerifiedRequiredIds.push(item.id);
        } else if (status !== "present") {
          flaggedVerifiedRequiredIds.push(item.id);
        }
      } else {
        verifiedOptionalItems.push({
          item,
          status,
          detail,
          countedInScore: false,
        });
      }
    } else if (item.verificationStatus === "reported") {
      reportedItems.push({
        item,
        status,
        detail,
        countedInScore: false,
      });
    } else {
      unverifiedItems.push({
        item,
        status,
        detail,
        countedInScore: false,
      });
    }
  }

  const total = verifiedRequiredItems.length;
  const ready = verifiedRequiredItems.filter(
    (entry) => entry.status === "present"
  ).length;
  const percentage = total === 0 ? 0 : Math.round((ready / total) * 100);

  const reasons: NotReadyReason[] = [];
  if (inventedRequirementIds.length > 0) {
    reasons.push("INVENTED_REQUIREMENT_DETECTED");
  }
  if (total === 0) {
    reasons.push("NO_VERIFIED_REQUIREMENTS");
  }
  if (missingVerifiedRequiredIds.length > 0) {
    reasons.push("MISSING_VERIFIED_REQUIRED");
  }
  if (flaggedVerifiedRequiredIds.length > 0) {
    reasons.push("MISMATCH_OR_EXPIRED");
  }

  const verdict: Verdict = reasons.length === 0 ? "ready" : "not_ready";

  return {
    serviceId,
    verdict,
    score: { ready, total, percentage },
    reasons,
    verifiedRequiredItems,
    verifiedOptionalItems,
    reportedItems,
    unverifiedItems,
    missingVerifiedRequiredIds,
    flaggedVerifiedRequiredIds,
    inventedRequirementIds,
  };
}

/**
 * Deterministic checklist engine. Decides Ready / Not Ready exclusively from
 * the ground-truth checklists in src/lib/checklists.ts.
 */
export function evaluateChecklist(
  serviceId: ServiceId,
  evidence: readonly ItemEvidence[]
): ChecklistEvaluation {
  if (!Object.prototype.hasOwnProperty.call(CHECKLISTS, serviceId)) {
    const unknownIds = Array.from(
      new Set(evidence.map((entry) => entry.itemId))
    );
    return {
      serviceId,
      verdict: "not_ready",
      score: { ready: 0, total: 0, percentage: 0 },
      reasons:
        unknownIds.length > 0
          ? ["UNKNOWN_SERVICE", "INVENTED_REQUIREMENT_DETECTED"]
          : ["UNKNOWN_SERVICE"],
      verifiedRequiredItems: [],
      verifiedOptionalItems: [],
      reportedItems: [],
      unverifiedItems: [],
      missingVerifiedRequiredIds: [],
      flaggedVerifiedRequiredIds: [],
      inventedRequirementIds: unknownIds,
    };
  }

  const serviceChecklist = CHECKLISTS[serviceId];
  return _evaluateChecklistItemsForTest(
    serviceId,
    serviceChecklist.items,
    evidence
  );
}

/**
 * Mandatory deterministic checker pass run before any "ready" verdict is shown.
 * Re-evaluates against CHECKLISTS ground truth and fails closed on mismatch.
 */
export function confirmReadyVerdict(
  serviceId: ServiceId,
  evidence: readonly ItemEvidence[],
  proposedVerdict: Verdict
): VerdictConfirmation {
  const evaluation = evaluateChecklist(serviceId, evidence);

  if (proposedVerdict === "ready" && evaluation.verdict !== "ready") {
    return {
      confirmed: false,
      verdict: "not_ready",
      evaluation,
      discrepancyReason: `Checker pass rejected "ready" verdict (${evaluation.reasons.join(", ")}).`,
    };
  }

  if (proposedVerdict !== evaluation.verdict) {
    return {
      confirmed: false,
      verdict: evaluation.verdict,
      evaluation,
      discrepancyReason: `Proposed verdict "${proposedVerdict}" disagreed with deterministic engine verdict "${evaluation.verdict}".`,
    };
  }

  return {
    confirmed: true,
    verdict: evaluation.verdict,
    evaluation,
  };
}
