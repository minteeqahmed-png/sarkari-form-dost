import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as scanRoutePost } from "@/app/api/scan/route";
import { evaluateChecklist } from "../checklistEngine";
import {
  CONFIDENCE_THRESHOLD,
  buildCleanSampleInputsForService,
  buildDomicileCleanPresetInputs,
  buildDomicileFlawedPresetInputs,
  extractionsToEvidence,
  isExpiredDate,
  runMockScanAnalysis,
} from "../mockScanEngine";
import {
  containsUnmaskedCnic,
  maskCnic,
  sanitizeTextForCnic,
} from "../privacy";
import { isGeminiLiveEnabled, runDocumentScan } from "../scanService";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Step 3: Mock extraction determinism & demo scenarios", () => {
  it("produces deterministic identical outputs across repeated runs", () => {
    const first = runMockScanAnalysis(
      "punjab-domicile",
      buildDomicileFlawedPresetInputs(),
      { referenceDate: "2026-11-26" }
    );
    const second = runMockScanAnalysis(
      "punjab-domicile",
      buildDomicileFlawedPresetInputs(),
      { referenceDate: "2026-11-26" }
    );

    expect(first).toEqual(second);
  });

  it("Scenario (a): Clean Punjab Domicile packet has all 7 items present and maps to READY in engine", () => {
    const analysis = runMockScanAnalysis(
      "punjab-domicile",
      buildDomicileCleanPresetInputs(),
      { referenceDate: "2026-11-26" }
    );

    expect(analysis.mode).toBe("mock");
    expect(analysis.mismatchCount).toBe(0);
    expect(analysis.expiredCount).toBe(0);
    expect(analysis.missingCount).toBe(0);
    expect(analysis.unreadableCount).toBe(0);
    expect(analysis.extractions.every((e) => e.status === "present")).toBe(
      true
    );

    const evidence = extractionsToEvidence(analysis.extractions);
    const evaluation = evaluateChecklist("punjab-domicile", evidence);
    expect(evaluation.verdict).toBe("ready");
    expect(evaluation.score).toEqual({ ready: 7, total: 7, percentage: 100 });
  });

  it("Scenario (b): Flawed Punjab Domicile packet produces EXACTLY the 3 planted flags", () => {
    const analysis = runMockScanAnalysis(
      "punjab-domicile",
      buildDomicileFlawedPresetInputs(),
      { referenceDate: "2026-11-26" }
    );

    expect(analysis.missingCount).toBe(1);
    expect(analysis.expiredCount).toBe(1);
    expect(analysis.mismatchCount).toBe(1);
    expect(analysis.unreadableCount).toBe(0);

    const byId = new Map(analysis.extractions.map((e) => [e.itemId, e]));

    // 1. Missing affidavit
    const affidavit = byId.get("domicile-affidavit-300");
    expect(affidavit?.status).toBe("missing");

    // 2. Expired parent CNIC
    const guardianCnic = byId.get("domicile-guardian-cnic");
    expect(guardianCnic?.status).toBe("expired");
    expect(guardianCnic?.flags.some((f) => f.code === "EXPIRED_DOCUMENT")).toBe(
      true
    );

    // 3. Name-spelling mismatch with BOTH spellings shown
    const eduCert = byId.get("domicile-education-cert");
    expect(eduCert?.status).toBe("mismatch");
    const mismatchFlag = eduCert?.flags.find(
      (f) => f.code === "NAME_SPELLING_MISMATCH"
    );
    expect(mismatchFlag).toBeDefined();
    expect(mismatchFlag?.expectedValue).toBe("Muhammad Bilal Ahmed");
    expect(mismatchFlag?.actualValue).toBe("Mohammad Belal Ahmad");
    expect(mismatchFlag?.message.en).toContain("Muhammad Bilal Ahmed");
    expect(mismatchFlag?.message.en).toContain("Mohammad Belal Ahmad");

    // Other 4 items are clean and present
    const nonPresent = analysis.extractions.filter(
      (e) => e.status !== "present"
    );
    expect(nonPresent).toHaveLength(3);

    // Evidence maps cleanly into checklistEngine
    const evidence = extractionsToEvidence(analysis.extractions);
    const evaluation = evaluateChecklist("punjab-domicile", evidence);
    expect(evaluation.verdict).toBe("not_ready");
    expect(evaluation.score).toEqual({ ready: 4, total: 7, percentage: 57 });
    expect(evaluation.missingVerifiedRequiredIds).toEqual([
      "domicile-affidavit-300",
    ]);
    expect(evaluation.flaggedVerifiedRequiredIds).toEqual([
      "domicile-guardian-cnic",
      "domicile-education-cert",
    ]);
  });
});

describe("Step 3: Expiry, mismatch, confidence, photo-mock, and manual override rules", () => {
  it("detects expired dates in the past and accepts future/current dates", () => {
    expect(isExpiredDate("2024-05-15", "2026-11-26")).toBe(true);
    expect(isExpiredDate("2026-11-25", "2026-11-26")).toBe(true);
    expect(isExpiredDate("2026-11-26", "2026-11-26")).toBe(false);
    expect(isExpiredDate("2031-03-15", "2026-11-26")).toBe(false);
    expect(isExpiredDate(null, "2026-11-26")).toBe(false);
  });

  it("never guesses values on low-confidence / unreadable scans", () => {
    const inputs = buildDomicileCleanPresetInputs().map((item) =>
      item.itemId === "domicile-applicant-id"
        ? { ...item, sampleVariant: "low_confidence" as const }
        : item
    );

    const analysis = runMockScanAnalysis("punjab-domicile", inputs);
    const blurry = analysis.extractions.find(
      (e) => e.itemId === "domicile-applicant-id"
    );

    expect(blurry?.confidence).toBeLessThan(CONFIDENCE_THRESHOLD);
    expect(blurry?.status).toBe("unreadable");
    expect(blurry?.extractedName).toBeNull();
    expect(blurry?.maskedCnic).toBeNull();
    expect(blurry?.flags[0]?.code).toBe("LOW_CONFIDENCE_OR_UNREADABLE");
  });

  it("treats photo input in mock mode as document provided and attaches mock extraction", () => {
    const photoInputs = buildDomicileCleanPresetInputs().map((item) =>
      item.itemId === "domicile-utility-bill"
        ? { itemId: item.itemId, kind: "photo" as const, fileName: "bill.jpg" }
        : item
    );

    const analysis = runMockScanAnalysis("punjab-domicile", photoInputs);
    const utility = analysis.extractions.find(
      (e) => e.itemId === "domicile-utility-bill"
    );
    expect(utility?.inputKind).toBe("photo");
    expect(utility?.status).toBe("present");
  });

  it("applies manual status overrides cleanly before feeding checklistEngine", () => {
    const analysis = runMockScanAnalysis(
      "punjab-domicile",
      buildDomicileFlawedPresetInputs()
    );
    const overriddenEvidence = extractionsToEvidence(analysis.extractions, {
      "domicile-affidavit-300": "present",
      "domicile-guardian-cnic": "present",
      "domicile-education-cert": "present",
    });

    const evaluation = evaluateChecklist("punjab-domicile", overriddenEvidence);
    expect(evaluation.verdict).toBe("ready");
    expect(evaluation.score).toEqual({ ready: 7, total: 7, percentage: 100 });
  });
});

describe("Step 3: CNIC masking & zero-network-call Mock Mode guarantees", () => {
  it("masks all CNIC digits except the last 4 and leaves zero unmasked CNICs in scan outputs", () => {
    expect(maskCnic("35202-1234567-1")).toBe("*****-****567-1");
    expect(maskCnic("3520212345671")).toBe("*********5671");
    expect(
      sanitizeTextForCnic("CNIC 35202-9876543-2 on record")
    ).toBe("CNIC *****-****543-2 on record");

    for (const serviceId of [
      "punjab-domicile",
      "first-cnic-18",
      "birth-cert-bform",
    ] as const) {
      const res = runMockScanAnalysis(
        serviceId,
        buildCleanSampleInputsForService(serviceId)
      );
      const serialized = JSON.stringify(res);
      expect(containsUnmaskedCnic(serialized)).toBe(false);
    }
  });

  it("makes ZERO network calls and works with GEMINI_ENABLED=false and placeholder GEMINI_API_KEY", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    expect(
      isGeminiLiveEnabled({
        GEMINI_ENABLED: "false",
        GEMINI_API_KEY: "PLACEHOLDER_NOT_SET",
      })
    ).toBe(false);
    expect(
      isGeminiLiveEnabled({
        GEMINI_ENABLED: "true",
        GEMINI_API_KEY: "PLACEHOLDER_NOT_SET",
      })
    ).toBe(false);

    // 1. Direct server-side scan service call
    const serviceResult = await runDocumentScan(
      {
        serviceId: "punjab-domicile",
        items: buildDomicileFlawedPresetInputs(),
        referenceDate: "2026-11-26",
      },
      {
        GEMINI_ENABLED: "false",
        GEMINI_API_KEY: "PLACEHOLDER_NOT_SET",
      }
    );
    expect(serviceResult.mode).toBe("mock");
    expect(serviceResult.missingCount).toBe(1);
    expect(serviceResult.expiredCount).toBe(1);
    expect(serviceResult.mismatchCount).toBe(1);

    // 2. /api/scan Route Handler POST call
    const request = new Request("http://localhost:3000/api/scan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        serviceId: "punjab-domicile",
        items: buildDomicileCleanPresetInputs(),
        referenceDate: "2026-11-26",
      }),
    });

    const response = await scanRoutePost(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.mode).toBe("mock");
    expect(json.extractions).toHaveLength(7);

    // Verify zero outbound network calls were attempted
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
