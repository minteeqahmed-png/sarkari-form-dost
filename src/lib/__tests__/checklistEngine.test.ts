import { describe, expect, it } from "vitest";
import { CHECKLISTS, SERVICE_LIST } from "../checklists";
import {
  _evaluateChecklistItemsForTest,
  confirmReadyVerdict,
  evaluateChecklist,
} from "../checklistEngine";
import type { ChecklistItem, ItemEvidence, ServiceId } from "../types";

function allDomicilePresentEvidence(): ItemEvidence[] {
  return CHECKLISTS["punjab-domicile"].items.map((item) => ({
    itemId: item.id,
    status: "present",
  }));
}

describe("CHECKLISTS ground-truth integrity", () => {
  it("contains exactly the 3 locked Punjab services", () => {
    expect(SERVICE_LIST).toHaveLength(3);
    expect(SERVICE_LIST.map((s) => s.id)).toEqual([
      "punjab-domicile",
      "first-cnic-18",
      "birth-cert-bform",
    ]);
    for (const service of SERVICE_LIST) {
      expect(service.province).toBe("Punjab");
    }
  });

  it("encodes exact verified Punjab Domicile items and fee rules", () => {
    const domicile = CHECKLISTS["punjab-domicile"];
    expect(domicile.items).toHaveLength(7);
    for (const item of domicile.items) {
      expect(item.verificationStatus).toBe("verified");
      expect(item.required).toBe(true);
      expect(item.source).toContain("dastak.punjab.gov.pk");
      expect(item.verifiedDate).toBe("2026-11-24");
    }

    const serviceFee = domicile.fees.find(
      (f) => f.id === "domicile-dastak-service-fee"
    );
    const platformFee = domicile.fees.find(
      (f) => f.id === "domicile-dastak-platform-fee"
    );
    const cabinetFee = domicile.fees.find(
      (f) => f.id === "domicile-cabinet-reported-total"
    );

    expect(serviceFee?.verificationStatus).toBe("verified");
    expect(serviceFee?.amountDisplay.en).toBe("Varies");
    expect(platformFee?.verificationStatus).toBe("verified");
    expect(platformFee?.amountPkr).toBe(19);

    expect(cabinetFee?.verificationStatus).toBe("reported");
    expect(cabinetFee?.verificationStatus).not.toBe("verified");
    expect(cabinetFee?.amountPkr).toBe(550);
    expect(cabinetFee?.breakdown?.en).toContain("200");
    expect(cabinetFee?.breakdown?.en).toContain("300");
    expect(cabinetFee?.breakdown?.en).toContain("50");
  });

  it("encodes exact verified NADRA Plain & Smart CNIC fees and card-type intake flag", () => {
    const cnic = CHECKLISTS["first-cnic-18"];
    expect(cnic.requiresCardTypeChoice).toBe(true);

    const byId = new Map(cnic.fees.map((fee) => [fee.id, fee]));
    expect(byId.get("cnic-plain-normal")?.amountPkr).toBe(0);
    expect(byId.get("cnic-plain-urgent")?.amountPkr).toBe(1150);
    expect(byId.get("cnic-plain-executive")?.amountPkr).toBe(2150);
    expect(byId.get("cnic-smart-normal")?.amountPkr).toBe(750);
    expect(byId.get("cnic-smart-urgent")?.amountPkr).toBe(1500);
    expect(byId.get("cnic-smart-executive")?.amountPkr).toBe(2500);

    for (const fee of cnic.fees) {
      expect(fee.verificationStatus).toBe("verified");
      expect(fee.source).toContain("nadra.gov.pk");
      expect(fee.verifiedDate).toBe("2026-11-27");
    }

    for (const item of cnic.items) {
      expect(item.verificationStatus).toBe("reported");
      expect(item.source.trim().length).toBeGreaterThan(0);
      expect(item.source).not.toBe("to be verified");
    }

    const cnicOrItem = cnic.items.find((i) => i.id === "cnic-bform-crc");
    expect(cnicOrItem?.label.en).toContain("OR");
  });

  it("encodes Birth Certificate + B-Form in fixed Union Council -> NADRA order with verified CRC fees", () => {
    const bcBform = CHECKLISTS["birth-cert-bform"];
    expect(bcBform.stages?.map((s) => s.stage)).toEqual([1, 2]);
    expect(bcBform.stages?.[0].id).toBe("stage-union-council-birth-cert");
    expect(bcBform.stages?.[1].id).toBe("stage-nadra-bform-crc");

    const crcNormal = bcBform.fees.find((f) => f.id === "crc-normal");
    const crcExec = bcBform.fees.find((f) => f.id === "crc-executive");
    const ucFee = bcBform.fees.find((f) => f.id === "uc-birth-cert-fee");

    expect(crcNormal?.verificationStatus).toBe("verified");
    expect(crcNormal?.amountPkr).toBe(50);
    expect(crcNormal?.breakdown?.en).toContain("Rs 165");
    expect(crcExec?.verificationStatus).toBe("verified");
    expect(crcExec?.amountPkr).toBe(500);
    expect(ucFee?.verificationStatus).toBe("unverified");
    expect(ucFee?.source).toContain("to be verified");

    const reportedBcIds = [
      "bc-hospital-slip",
      "bc-parents-cnic",
      "bc-uc-form",
      "bform-uc-birth-cert",
      "bform-parents-cnic",
    ];
    for (const id of reportedBcIds) {
      const item = bcBform.items.find((entry) => entry.id === id);
      expect(item?.verificationStatus).toBe("reported");
      expect(item?.source.trim().length).toBeGreaterThan(0);
      expect(item?.source).not.toBe("to be verified");
    }

    const marriageItem = bcBform.items.find(
      (i) => i.id === "bform-marriage-cert"
    );
    expect(marriageItem?.verificationStatus).toBe("unverified");
    expect(marriageItem?.source).toBe("to be verified");

    expect(bcBform.items.some((i) => i.id === "bc-uc-form")).toBe(true);
    expect(bcBform.items.some((i) => i.id === "bc-nikah-nama")).toBe(false);
    const bformParentItem = bcBform.items.find(
      (i) => i.id === "bform-parents-cnic"
    );
    expect(bformParentItem?.label.en).toContain("Applying parent");
  });

  it("provides non-empty Urdu, Roman Urdu, and English labels for all items and fees", () => {
    for (const service of SERVICE_LIST) {
      for (const item of service.items) {
        expect(item.label.ur.trim().length).toBeGreaterThan(0);
        expect(item.label.romanUr.trim().length).toBeGreaterThan(0);
        expect(item.label.en.trim().length).toBeGreaterThan(0);
      }
      for (const fee of service.fees) {
        expect(fee.label.ur.trim().length).toBeGreaterThan(0);
        expect(fee.label.romanUr.trim().length).toBeGreaterThan(0);
        expect(fee.label.en.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("is deeply frozen so callers cannot mutate requirements at runtime", () => {
    expect(Object.isFrozen(CHECKLISTS)).toBe(true);
    expect(Object.isFrozen(CHECKLISTS["punjab-domicile"].items)).toBe(true);
    expect(() => {
      (CHECKLISTS["punjab-domicile"].items as ChecklistItem[]).push({
        id: "injected",
        label: { ur: "x", romanUr: "x", en: "x" },
        required: true,
        source: "fake",
        verifiedDate: null,
        verificationStatus: "verified",
      });
    }).toThrow(TypeError);
  });
});

describe("evaluateChecklist deterministic engine", () => {
  it("returns READY (7/7 = 100%) when all verified-required Punjab Domicile items are present", () => {
    const result = evaluateChecklist(
      "punjab-domicile",
      allDomicilePresentEvidence()
    );

    expect(result.verdict).toBe("ready");
    expect(result.score).toEqual({ ready: 7, total: 7, percentage: 100 });
    expect(result.reasons).toEqual([]);
    expect(result.missingVerifiedRequiredIds).toEqual([]);
    expect(result.flaggedVerifiedRequiredIds).toEqual([]);
    expect(result.inventedRequirementIds).toEqual([]);
  });

  it("returns NOT READY when one verified-required item is missing", () => {
    const sixItems = allDomicilePresentEvidence().slice(0, 6);
    const omittedId = CHECKLISTS["punjab-domicile"].items[6].id;

    const result = evaluateChecklist("punjab-domicile", sixItems);

    expect(result.verdict).toBe("not_ready");
    expect(result.score).toEqual({ ready: 6, total: 7, percentage: 86 });
    expect(result.reasons).toContain("MISSING_VERIFIED_REQUIRED");
    expect(result.missingVerifiedRequiredIds).toEqual([omittedId]);
  });

  it("returns NOT READY when a verified-required item has a mismatch or is expired", () => {
    const withMismatch = allDomicilePresentEvidence();
    withMismatch[2] = {
      itemId: withMismatch[2].itemId,
      status: "mismatch",
      detail: "Father name spelling mismatch",
    };

    const mismatchResult = evaluateChecklist("punjab-domicile", withMismatch);
    expect(mismatchResult.verdict).toBe("not_ready");
    expect(mismatchResult.score).toEqual({ ready: 6, total: 7, percentage: 86 });
    expect(mismatchResult.reasons).toContain("MISMATCH_OR_EXPIRED");
    expect(mismatchResult.flaggedVerifiedRequiredIds).toEqual([
      withMismatch[2].itemId,
    ]);

    const withExpired = allDomicilePresentEvidence();
    withExpired[1] = {
      itemId: withExpired[1].itemId,
      status: "expired",
      detail: "CNIC expired",
    };
    const expiredResult = evaluateChecklist("punjab-domicile", withExpired);
    expect(expiredResult.verdict).toBe("not_ready");
    expect(expiredResult.reasons).toContain("MISMATCH_OR_EXPIRED");
    expect(expiredResult.flaggedVerifiedRequiredIds).toEqual([
      withExpired[1].itemId,
    ]);
  });

  it("excludes reported and unverified items from Ready Score while returning them labelled", () => {
    const mixedItems: ChecklistItem[] = [
      {
        id: "ver-1",
        label: { ur: "1", romanUr: "1", en: "Verified 1" },
        required: true,
        source: "official",
        verifiedDate: "2026-11-24",
        verificationStatus: "verified",
      },
      {
        id: "ver-2",
        label: { ur: "2", romanUr: "2", en: "Verified 2" },
        required: true,
        source: "official",
        verifiedDate: "2026-11-24",
        verificationStatus: "verified",
      },
      {
        id: "rep-1",
        label: { ur: "3", romanUr: "3", en: "Reported 1" },
        required: true,
        source: "news report",
        verifiedDate: "2026-04",
        verificationStatus: "reported",
      },
      {
        id: "unv-1",
        label: { ur: "4", romanUr: "4", en: "Unverified 1" },
        required: true,
        source: "to be verified",
        verifiedDate: null,
        verificationStatus: "unverified",
      },
    ];

    // Missing reported and unverified items must NOT fail or lower Ready Score
    const readyWhenVerifiedPresent = _evaluateChecklistItemsForTest(
      "punjab-domicile",
      mixedItems,
      [
        { itemId: "ver-1", status: "present" },
        { itemId: "ver-2", status: "present" },
      ]
    );

    expect(readyWhenVerifiedPresent.verdict).toBe("ready");
    expect(readyWhenVerifiedPresent.score).toEqual({
      ready: 2,
      total: 2,
      percentage: 100,
    });
    expect(readyWhenVerifiedPresent.reportedItems).toHaveLength(1);
    expect(readyWhenVerifiedPresent.reportedItems[0].countedInScore).toBe(
      false
    );
    expect(
      readyWhenVerifiedPresent.reportedItems[0].item.verificationStatus
    ).toBe("reported");
    expect(readyWhenVerifiedPresent.unverifiedItems).toHaveLength(1);
    expect(readyWhenVerifiedPresent.unverifiedItems[0].countedInScore).toBe(
      false
    );
    expect(
      readyWhenVerifiedPresent.unverifiedItems[0].item.verificationStatus
    ).toBe("unverified");

    // Present reported/unverified items must NOT inflate Ready Score
    const cannotInflateScore = _evaluateChecklistItemsForTest(
      "punjab-domicile",
      mixedItems,
      [
        { itemId: "ver-1", status: "present" },
        { itemId: "rep-1", status: "present" },
        { itemId: "unv-1", status: "present" },
      ]
    );
    expect(cannotInflateScore.verdict).toBe("not_ready");
    expect(cannotInflateScore.score).toEqual({
      ready: 1,
      total: 2,
      percentage: 50,
    });
  });

  it("fails closed when a service has zero verified-required items (even if all reported/unverified items are present)", () => {
    const cnicPresent = CHECKLISTS["first-cnic-18"].items.map((item) => ({
      itemId: item.id,
      status: "present" as const,
    }));
    const cnicResult = evaluateChecklist("first-cnic-18", cnicPresent);
    expect(cnicResult.verdict).toBe("not_ready");
    expect(cnicResult.score).toEqual({ ready: 0, total: 0, percentage: 0 });
    expect(cnicResult.reasons).toContain("NO_VERIFIED_REQUIREMENTS");
    expect(cnicResult.reportedItems).toHaveLength(3);
    expect(cnicResult.unverifiedItems).toHaveLength(0);

    const bcPresent = CHECKLISTS["birth-cert-bform"].items.map((item) => ({
      itemId: item.id,
      status: "present" as const,
    }));
    const bcResult = evaluateChecklist("birth-cert-bform", bcPresent);
    expect(bcResult.verdict).toBe("not_ready");
    expect(bcResult.score).toEqual({ ready: 0, total: 0, percentage: 0 });
    expect(bcResult.reasons).toContain("NO_VERIFIED_REQUIREMENTS");
    expect(bcResult.reportedItems).toHaveLength(5);
    expect(bcResult.unverifiedItems).toHaveLength(1);
    expect(bcResult.unverifiedItems[0]?.item.id).toBe("bform-marriage-cert");

    const purelyUnverified = _evaluateChecklistItemsForTest(
      "first-cnic-18",
      [
        {
          id: "unv-only",
          label: { ur: "u", romanUr: "u", en: "Unverified only" },
          required: true,
          source: "to be verified",
          verifiedDate: null,
          verificationStatus: "unverified",
        },
      ],
      [{ itemId: "unv-only", status: "present" }]
    );
    expect(purelyUnverified.verdict).toBe("not_ready");
    expect(purelyUnverified.reasons).toContain("NO_VERIFIED_REQUIREMENTS");
    expect(purelyUnverified.unverifiedItems).toHaveLength(1);
  });

  it("cannot pass with an invented requirement (neither replacing a missing item nor appended extra)", () => {
    const sixRealPlusInvented = [
      ...allDomicilePresentEvidence().slice(0, 6),
      { itemId: "domicile-invented-noc", status: "present" as const },
    ];
    const replacedResult = evaluateChecklist(
      "punjab-domicile",
      sixRealPlusInvented
    );
    expect(replacedResult.verdict).toBe("not_ready");
    expect(replacedResult.score).toEqual({ ready: 6, total: 7, percentage: 86 });
    expect(replacedResult.inventedRequirementIds).toEqual([
      "domicile-invented-noc",
    ]);
    expect(replacedResult.reasons).toContain("INVENTED_REQUIREMENT_DETECTED");
    expect(replacedResult.reasons).toContain("MISSING_VERIFIED_REQUIRED");

    const allSevenPlusInvented = [
      ...allDomicilePresentEvidence(),
      {
        itemId: "domicile-invented-police-clearance",
        status: "present" as const,
      },
    ];
    const appendedResult = evaluateChecklist(
      "punjab-domicile",
      allSevenPlusInvented
    );
    expect(appendedResult.verdict).toBe("not_ready");
    expect(appendedResult.score).toEqual({ ready: 7, total: 7, percentage: 100 });
    expect(appendedResult.inventedRequirementIds).toEqual([
      "domicile-invented-police-clearance",
    ]);
    expect(appendedResult.reasons).toContain("INVENTED_REQUIREMENT_DETECTED");
  });

  it("fails closed for unknown service IDs", () => {
    const result = evaluateChecklist(
      "karachi-domicile" as ServiceId,
      allDomicilePresentEvidence()
    );
    expect(result.verdict).toBe("not_ready");
    expect(result.reasons).toContain("UNKNOWN_SERVICE");
    expect(result.score).toEqual({ ready: 0, total: 0, percentage: 0 });
  });
});

describe("confirmReadyVerdict checker pass", () => {
  it("confirms READY when all verified-required items are valid", () => {
    const confirmation = confirmReadyVerdict(
      "punjab-domicile",
      allDomicilePresentEvidence(),
      "ready"
    );
    expect(confirmation.confirmed).toBe(true);
    expect(confirmation.verdict).toBe("ready");
    expect(confirmation.discrepancyReason).toBeUndefined();
  });

  it("blocks a proposed READY verdict when an item is missing or invented", () => {
    const missingOne = allDomicilePresentEvidence().slice(0, 6);
    const blockedMissing = confirmReadyVerdict(
      "punjab-domicile",
      missingOne,
      "ready"
    );
    expect(blockedMissing.confirmed).toBe(false);
    expect(blockedMissing.verdict).toBe("not_ready");
    expect(blockedMissing.discrepancyReason).toBeTruthy();

    const withInvented = [
      ...allDomicilePresentEvidence(),
      { itemId: "hallucinated-doc", status: "present" as const },
    ];
    const blockedInvented = confirmReadyVerdict(
      "punjab-domicile",
      withInvented,
      "ready"
    );
    expect(blockedInvented.confirmed).toBe(false);
    expect(blockedInvented.verdict).toBe("not_ready");
    expect(blockedInvented.discrepancyReason).toContain(
      "INVENTED_REQUIREMENT_DETECTED"
    );
  });
});
