import { describe, expect, it } from "vitest";
import { CHECKLISTS } from "../checklists";
import { UI_STRINGS, isRtlLocale, t } from "../i18n";
import {
  createInitialIntakeState,
  getCnicFeesByCardType,
  getDocumentCounts,
  isIntakeComplete,
} from "../intake";
import { PUNJAB_DISTRICTS } from "../punjabDistricts";

describe("Verified NADRA processing days & Domicile unverified days", () => {
  it("encodes verified NADRA Plain CNIC days (15 / 12 / 6) and Smart NIC days (31 / 23 / 9)", () => {
    const cnic = CHECKLISTS["first-cnic-18"];
    expect(cnic.processingDays.verificationStatus).toBe("verified");
    expect(cnic.processingDays.source).toContain("nadra.gov.pk");
    expect(cnic.processingDays.verifiedDate).toBe("2026-11-27");

    const byId = new Map(cnic.fees.map((fee) => [fee.id, fee]));
    expect(byId.get("cnic-plain-normal")?.processingDays).toBe(15);
    expect(byId.get("cnic-plain-urgent")?.processingDays).toBe(12);
    expect(byId.get("cnic-plain-executive")?.processingDays).toBe(6);
    expect(byId.get("cnic-smart-normal")?.processingDays).toBe(31);
    expect(byId.get("cnic-smart-urgent")?.processingDays).toBe(23);
    expect(byId.get("cnic-smart-executive")?.processingDays).toBe(9);
  });

  it("encodes verified NADRA CRC processing days (7 / 1) while keeping Stage 1 UC unverified", () => {
    const bcBform = CHECKLISTS["birth-cert-bform"];
    expect(bcBform.processingDays.verificationStatus).toBe("verified");
    expect(bcBform.processingDays.source).toContain("nadra.gov.pk");
    expect(bcBform.processingDays.verifiedDate).toBe("2026-11-27");

    expect(bcBform.stages?.[0].processingDays.verificationStatus).toBe(
      "unverified"
    );
    expect(bcBform.stages?.[1].processingDays.verificationStatus).toBe(
      "verified"
    );

    const crcNormal = bcBform.fees.find((f) => f.id === "crc-normal");
    const crcExec = bcBform.fees.find((f) => f.id === "crc-executive");
    expect(crcNormal?.processingDays).toBe(7);
    expect(crcExec?.processingDays).toBe(1);
  });

  it("keeps Punjab Domicile processing days unverified", () => {
    const domicile = CHECKLISTS["punjab-domicile"];
    expect(domicile.processingDays.verificationStatus).toBe("unverified");
    expect(domicile.processingDays.source).toBe("to be verified");
  });
});

describe("Home & Intake deterministic helpers", () => {
  it("counts verified, reported, and unverified items separately for all 3 services in getDocumentCounts", () => {
    expect(getDocumentCounts("punjab-domicile")).toEqual({
      verifiedRequired: 7,
      reported: 0,
      unverified: 0,
    });
    expect(getDocumentCounts("first-cnic-18")).toEqual({
      verifiedRequired: 0,
      reported: 3,
      unverified: 0,
    });
    expect(getDocumentCounts("birth-cert-bform")).toEqual({
      verifiedRequired: 0,
      reported: 5,
      unverified: 1,
    });
  });

  it("validates intake completion per service and rejects non-Punjab districts", () => {
    const state = createInitialIntakeState();
    expect(isIntakeComplete("punjab-domicile", state)).toBe(false);
    expect(isIntakeComplete("first-cnic-18", state)).toBe(false);
    expect(isIntakeComplete("birth-cert-bform", state)).toBe(false);

    // Non-Punjab district must fail
    const invalidDomicile = {
      ...state,
      "punjab-domicile": {
        district: "karachi",
        applicantRelation: "self" as const,
      },
    };
    expect(isIntakeComplete("punjab-domicile", invalidDomicile)).toBe(false);

    // Valid Punjab district + relation passes
    const validDomicile = {
      ...state,
      "punjab-domicile": {
        district: "lahore",
        applicantRelation: "family_member" as const,
      },
    };
    expect(isIntakeComplete("punjab-domicile", validDomicile)).toBe(true);

    // Valid First CNIC answers pass
    const validCnic = {
      ...state,
      "first-cnic-18": {
        cardType: "plain" as const,
        hasBForm: "yes" as const,
      },
    };
    expect(isIntakeComplete("first-cnic-18", validCnic)).toBe(true);

    // Valid Birth Cert + B-Form stage passes
    const validBc = {
      ...state,
      "birth-cert-bform": {
        currentStage: 1 as const,
      },
    };
    expect(isIntakeComplete("birth-cert-bform", validBc)).toBe(true);
  });

  it("returns exact verified NADRA fees filtered by plain vs smart card", () => {
    const plain = getCnicFeesByCardType("plain");
    const smart = getCnicFeesByCardType("smart");
    expect(plain.map((f) => f.amountPkr)).toEqual([0, 1150, 2150]);
    expect(smart.map((f) => f.amountPkr)).toEqual([750, 1500, 2500]);
  });

  it("has complete trilingual strings (ur, romanUr, en) and RTL detection", () => {
    expect(isRtlLocale("ur")).toBe(true);
    expect(isRtlLocale("romanUr")).toBe(false);
    expect(isRtlLocale("en")).toBe(false);

    for (const [key, value] of Object.entries(UI_STRINGS)) {
      expect(t(value, "ur").trim().length, `${key}.ur`).toBeGreaterThan(0);
      expect(
        t(value, "romanUr").trim().length,
        `${key}.romanUr`
      ).toBeGreaterThan(0);
      expect(t(value, "en").trim().length, `${key}.en`).toBeGreaterThan(0);
    }

    expect(PUNJAB_DISTRICTS.length).toBeGreaterThanOrEqual(36);
    for (const district of PUNJAB_DISTRICTS) {
      expect(district.name.ur.trim().length).toBeGreaterThan(0);
      expect(district.name.romanUr.trim().length).toBeGreaterThan(0);
      expect(district.name.en.trim().length).toBeGreaterThan(0);
    }
  });
});
