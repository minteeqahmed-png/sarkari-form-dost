import { describe, expect, it } from "vitest";
import { createInitialIntakeState } from "../intake";
import {
  buildCleanSampleInputsForService,
  buildDomicileCleanPresetInputs,
  buildDomicileFlawedPresetInputs,
  extractionsToEvidence,
  runMockScanAnalysis,
} from "../mockScanEngine";
import {
  buildMyPacketModel,
  buildWhatsAppShareText,
  buildWhatsAppShareUrl,
} from "../packetBuilder";
import {
  containsAnyCnicPattern,
  containsMaskedCnic,
  containsUnmaskedCnic,
} from "../privacy";
import {
  buildVerdictScreenModel,
  computeScoreRingGeometry,
} from "../verdictService";

function getFlawedDomicileEvidence() {
  const analysis = runMockScanAnalysis(
    "punjab-domicile",
    buildDomicileFlawedPresetInputs(),
    { referenceDate: "2026-11-26" }
  );
  return extractionsToEvidence(analysis.extractions);
}

function getCleanDomicileEvidence() {
  const analysis = runMockScanAnalysis(
    "punjab-domicile",
    buildDomicileCleanPresetInputs(),
    { referenceDate: "2026-11-26" }
  );
  return extractionsToEvidence(analysis.extractions);
}

describe("Step 4: Verdict Screen Pipeline & Mandatory Checker Pass", () => {
  it("blocks a tampered 'ready' claim on the Verdict screen path and fails closed to Not Ready", () => {
    const flawedEvidence = getFlawedDomicileEvidence();

    const model = buildVerdictScreenModel("punjab-domicile", flawedEvidence, {
      claimedVerdict: "ready",
    });

    expect(model.checkerBlockedTamperedReady).toBe(true);
    expect(model.checkerConfirmation.confirmed).toBe(false);
    expect(model.finalVerdict).toBe("not_ready");
    expect(model.displayMode).toBe("scored_verdict");
    expect(model.showVerdictBanner).toBe(true);
    expect(model.showScoreRing).toBe(true);
  });

  it("produces Not Ready, 4/7 (57%), and three Guidance fix-it lines for the flawed Domicile packet", () => {
    const model = buildVerdictScreenModel(
      "punjab-domicile",
      getFlawedDomicileEvidence()
    );

    expect(model.finalVerdict).toBe("not_ready");
    expect(model.ring?.ready).toBe(4);
    expect(model.ring?.total).toBe(7);
    expect(model.ring?.percentage).toBe(57);

    const cardsWithGuidance = model.verifiedRequiredCards.filter(
      (c) => c.guidance !== null
    );
    const presentCards = model.verifiedRequiredCards.filter(
      (c) => c.evaluated.status === "present"
    );

    expect(cardsWithGuidance).toHaveLength(3);
    expect(presentCards).toHaveLength(4);
    expect(presentCards.every((c) => c.guidance === null)).toBe(true);

    const byId = new Map(
      model.verifiedRequiredCards.map((c) => [c.evaluated.item.id, c])
    );

    expect(byId.get("domicile-affidavit-300")?.guidance?.en).toContain(
      "Rs 300 affidavit"
    );
    expect(byId.get("domicile-guardian-cnic")?.guidance?.en).toContain(
      "Renew this CNIC at NADRA"
    );
    expect(byId.get("domicile-education-cert")?.guidance?.en).toContain(
      "names on your documents must match"
    );
  });

  it("matches Ready Score ring geometry accurately against engine score output", () => {
    const flawedModel = buildVerdictScreenModel(
      "punjab-domicile",
      getFlawedDomicileEvidence()
    );
    expect(flawedModel.ring).not.toBeNull();
    expect(flawedModel.ring?.progressRatio).toBeCloseTo(4 / 7, 5);
    expect(flawedModel.ring?.ready).toBe(flawedModel.evaluation.score.ready);
    expect(flawedModel.ring?.total).toBe(flawedModel.evaluation.score.total);
    expect(flawedModel.ring?.percentage).toBe(
      flawedModel.evaluation.score.percentage
    );

    const fullRing = computeScoreRingGeometry({
      ready: 7,
      total: 7,
      percentage: 100,
    });
    expect(fullRing.progressRatio).toBe(1);
    expect(fullRing.strokeDashoffset).toBe(0);
  });

  it("shows honest pending state (no verdict banner, no score ring) when NO_VERIFIED_REQUIREMENTS", () => {
    for (const serviceId of ["first-cnic-18", "birth-cert-bform"] as const) {
      const scan = runMockScanAnalysis(
        serviceId,
        buildCleanSampleInputsForService(serviceId)
      );
      const evidence = extractionsToEvidence(scan.extractions);

      const model = buildVerdictScreenModel(serviceId, evidence, {
        claimedVerdict: "ready",
      });

      expect(model.displayMode).toBe("pending_verification");
      expect(model.showVerdictBanner).toBe(false);
      expect(model.showScoreRing).toBe(false);
      expect(model.finalVerdict).toBeNull();
      expect(model.ring).toBeNull();
      expect(model.nonScoredCards.length).toBeGreaterThan(0);
      if (serviceId === "first-cnic-18") {
        expect(model.nonScoredCards).toHaveLength(3);
        expect(
          model.nonScoredCards.every(
            (c) => c.evaluated.item.verificationStatus === "reported"
          )
        ).toBe(true);
      } else {
        expect(
          model.nonScoredCards.filter(
            (c) => c.evaluated.item.verificationStatus === "reported"
          )
        ).toHaveLength(5);
        expect(
          model.nonScoredCards.filter(
            (c) => c.evaluated.item.verificationStatus === "unverified"
          )
        ).toHaveLength(1);
      }
    }
  });
});

describe("Step 4: My Packet & WhatsApp Share Privacy and Verification Labels", () => {
  it("contains ZERO CNIC patterns (neither unmasked nor masked) and no personal names in Packet or WhatsApp text", () => {
    expect(containsMaskedCnic("*****-****419-7")).toBe(true);
    expect(containsMaskedCnic("*********5419")).toBe(true);
    expect(containsAnyCnicPattern("*****-****419-7")).toBe(true);
    expect(containsAnyCnicPattern("35202-1234567-1")).toBe(true);

    const intake = {
      ...createInitialIntakeState(),
      "punjab-domicile": {
        district: "lahore",
        applicantRelation: "self" as const,
      },
      "first-cnic-18": {
        cardType: "smart" as const,
        hasBForm: "yes" as const,
      },
      "birth-cert-bform": {
        currentStage: 2 as const,
      },
    };

    const scenarios = [
      {
        serviceId: "punjab-domicile" as const,
        evidence: getFlawedDomicileEvidence(),
      },
      {
        serviceId: "punjab-domicile" as const,
        evidence: getCleanDomicileEvidence(),
      },
      {
        serviceId: "first-cnic-18" as const,
        evidence: extractionsToEvidence(
          runMockScanAnalysis(
            "first-cnic-18",
            buildCleanSampleInputsForService("first-cnic-18")
          ).extractions
        ),
      },
      {
        serviceId: "birth-cert-bform" as const,
        evidence: extractionsToEvidence(
          runMockScanAnalysis(
            "birth-cert-bform",
            buildCleanSampleInputsForService("birth-cert-bform")
          ).extractions
        ),
      },
    ];

    for (const sc of scenarios) {
      const verdictModel = buildVerdictScreenModel(sc.serviceId, sc.evidence);
      const packet = buildMyPacketModel({
        verdictModel,
        intakeState: intake,
        generatedDate: "2026-11-26",
      });

      const serializedPacket = JSON.stringify(packet);
      expect(containsUnmaskedCnic(serializedPacket)).toBe(false);
      expect(containsMaskedCnic(serializedPacket)).toBe(false);
      expect(containsAnyCnicPattern(serializedPacket)).toBe(false);
      expect(serializedPacket).not.toContain("Muhammad Bilal Ahmed");
      expect(serializedPacket).not.toContain("Mohammad Belal Ahmad");
      expect(serializedPacket).not.toContain("Tariq Mehmood Ahmed");

      for (const locale of ["ur", "romanUr", "en"] as const) {
        const shareText = buildWhatsAppShareText(packet, locale);
        const shareUrl = buildWhatsAppShareUrl(packet, locale);

        expect(containsUnmaskedCnic(shareText)).toBe(false);
        expect(containsMaskedCnic(shareText)).toBe(false);
        expect(containsAnyCnicPattern(shareText)).toBe(false);
        expect(shareText).not.toContain("Muhammad Bilal Ahmed");
        expect(shareText).not.toContain("Mohammad Belal Ahmad");
        expect(shareUrl.startsWith("https://wa.me/?text=")).toBe(true);

        const decoded = decodeURIComponent(
          shareUrl.replace("https://wa.me/?text=", "")
        );
        expect(containsAnyCnicPattern(decoded)).toBe(false);
      }
    }
  });

  it("preserves exact Verified / Reported / Unverified labels on fees in Packet and WhatsApp text", () => {
    const intake = {
      ...createInitialIntakeState(),
      "punjab-domicile": {
        district: "multan",
        applicantRelation: "family_member" as const,
      },
    };
    const verdictModel = buildVerdictScreenModel(
      "punjab-domicile",
      getFlawedDomicileEvidence()
    );
    const packet = buildMyPacketModel({
      verdictModel,
      intakeState: intake,
      generatedDate: "2026-11-26",
    });

    const statuses = packet.fees.map((f) => f.verificationStatus);
    expect(statuses).toContain("verified");
    expect(statuses).toContain("reported");

    const enShare = buildWhatsAppShareText(packet, "en");
    expect(enShare).toContain("[Verified]");
    expect(enShare).toContain("[Reported]");
    expect(enShare).toContain("4/7 — 57%");
    expect(enShare).toContain("Guidance:");

    const urShare = buildWhatsAppShareText(packet, "ur");
    expect(urShare).toContain("[تصدیق شدہ]");
    expect(urShare).toContain("[رپورٹ شدہ]");
    expect(urShare).toContain("4/7 — 57%");
  });
});
