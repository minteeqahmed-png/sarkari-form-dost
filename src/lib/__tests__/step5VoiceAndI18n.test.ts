import { describe, expect, it } from "vitest";
import { SERVICE_LIST } from "../checklists";
import { getFixItGuidance } from "../guidance";
import { UI_STRINGS, isRtlLocale } from "../i18n";
import { createInitialIntakeState } from "../intake";
import {
  buildCleanSampleInputsForService,
  buildDomicileCleanPresetInputs,
  buildDomicileFlawedPresetInputs,
  extractionsToEvidence,
  runMockScanAnalysis,
} from "../mockScanEngine";
import { buildMyPacketModel } from "../packetBuilder";
import {
  containsAnyCnicPattern,
  containsMaskedCnic,
  containsUnmaskedCnic,
} from "../privacy";
import { PUNJAB_DISTRICTS } from "../punjabDistricts";
import {
  buildSpokenPacketSummary,
  detectSpeechSupport,
  getRecognitionLang,
  selectPreferredVoice,
} from "../speechService";
import type { EvidenceStatus, LocalizedText } from "../types";
import { buildVerdictScreenModel } from "../verdictService";
import {
  matchCardTypeVoice,
  matchRelationVoice,
  matchServiceVoice,
  matchStageVoice,
  matchYesNoVoice,
} from "../voiceMatch";

const ARABIC_SCRIPT_REGEX = /[\u0600-\u06FF]/;

function assertTrilingualParity(obj: LocalizedText, label: string) {
  expect(obj.ur.trim().length, `${label}.ur empty`).toBeGreaterThan(0);
  expect(obj.romanUr.trim().length, `${label}.romanUr empty`).toBeGreaterThan(
    0
  );
  expect(obj.en.trim().length, `${label}.en empty`).toBeGreaterThan(0);

  // Urdu script must contain Urdu/Arabic characters
  expect(ARABIC_SCRIPT_REGEX.test(obj.ur), `${label}.ur lacks Urdu script`).toBe(
    true
  );
  // Roman Urdu and English must NOT contain leaked Arabic/Urdu script characters
  expect(
    ARABIC_SCRIPT_REGEX.test(obj.romanUr),
    `${label}.romanUr contains Urdu script`
  ).toBe(false);
  expect(
    ARABIC_SCRIPT_REGEX.test(obj.en),
    `${label}.en contains Urdu script`
  ).toBe(false);
}

describe("Step 5: Deterministic Voice Keyword Matcher (ur / romanUr / en)", () => {
  it("matches Home service selection across Urdu script, Roman Urdu, and English", () => {
    expect(matchServiceVoice("مجھے پنجاب ڈومیسائل بنوانا ہے").value).toBe(
      "punjab-domicile"
    );
    expect(matchServiceVoice("punjab domicile certificate").value).toBe(
      "punjab-domicile"
    );
    expect(matchServiceVoice("domicile").value).toBe("punjab-domicile");

    expect(matchServiceVoice("18 سال والا پہلا شناختی کارڈ").value).toBe(
      "first-cnic-18"
    );
    expect(matchServiceVoice("pehla shanakhti card").value).toBe(
      "first-cnic-18"
    );
    expect(matchServiceVoice("first cnic").value).toBe("first-cnic-18");

    expect(matchServiceVoice("پیدائش سرٹیفکیٹ اور بے فارم").value).toBe(
      "birth-cert-bform"
    );
    expect(matchServiceVoice("paidaish certificate b form").value).toBe(
      "birth-cert-bform"
    );
    expect(matchServiceVoice("birth certificate").value).toBe(
      "birth-cert-bform"
    );
  });

  it("matches Domicile relation (self vs family_member) across all 3 variants", () => {
    expect(matchRelationVoice("اپنے لیے").value).toBe("self");
    expect(matchRelationVoice("apne liye").value).toBe("self");
    expect(matchRelationVoice("for myself").value).toBe("self");

    expect(matchRelationVoice("گھر کے فرد کے لیے").value).toBe("family_member");
    expect(matchRelationVoice("ghar ke fard ke liye").value).toBe(
      "family_member"
    );
    expect(matchRelationVoice("for a family member").value).toBe(
      "family_member"
    );
  });

  it("matches First CNIC card type (plain vs smart) across all 3 variants", () => {
    expect(matchCardTypeVoice("سادہ شناختی کارڈ").value).toBe("plain");
    expect(matchCardTypeVoice("saada card").value).toBe("plain");
    expect(matchCardTypeVoice("plain cnic").value).toBe("plain");

    expect(matchCardTypeVoice("سمارٹ کارڈ").value).toBe("smart");
    expect(matchCardTypeVoice("اسمارٹ شناختی کارڈ").value).toBe("smart");
    expect(matchCardTypeVoice("chip wala smart card").value).toBe("smart");
    expect(matchCardTypeVoice("smart nic").value).toBe("smart");
  });

  it("matches B-Form Yes/No across all 3 variants including negative phrases like 'جی نہیں'", () => {
    expect(matchYesNoVoice("جی ہاں موجود ہے").value).toBe("yes");
    expect(matchYesNoVoice("ji haan").value).toBe("yes");
    expect(matchYesNoVoice("yes i have").value).toBe("yes");

    expect(matchYesNoVoice("جی نہیں").value).toBe("no");
    expect(matchYesNoVoice("میرے پاس بے فارم موجود نہیں ہے").value).toBe("no");
    expect(matchYesNoVoice("ji nahi").value).toBe("no");
    expect(matchYesNoVoice("do not have").value).toBe("no");
    expect(matchYesNoVoice("no").value).toBe("no");
  });

  it("matches Birth Certificate + B-Form Stage 1 vs Stage 2 across all 3 variants", () => {
    expect(matchStageVoice("پہلا مرحلہ یونین کونسل").value).toBe(1);
    expect(matchStageVoice("marhala 1").value).toBe(1);
    expect(matchStageVoice("stage one").value).toBe(1);

    expect(matchStageVoice("دوسرا مرحلہ نادرا بے فارم").value).toBe(2);
    expect(matchStageVoice("marhala do").value).toBe(2);
    expect(matchStageVoice("stage 2").value).toBe(2);
  });

  it("returns matched: false and value: null on unrecognized or empty speech so caller state changes nothing", () => {
    for (const badInput of ["", "   ", "موسم کیسا ہے", "hello world xyz"]) {
      expect(matchServiceVoice(badInput)).toMatchObject({
        matched: false,
        value: null,
      });
      expect(matchRelationVoice(badInput)).toMatchObject({
        matched: false,
        value: null,
      });
      expect(matchCardTypeVoice(badInput)).toMatchObject({
        matched: false,
        value: null,
      });
      expect(matchYesNoVoice(badInput)).toMatchObject({
        matched: false,
        value: null,
      });
      expect(matchStageVoice(badInput)).toMatchObject({
        matched: false,
        value: null,
      });
    }
  });
});

describe("Step 5: Dictionary Parity & RTL/LTR Toggle Invariants", () => {
  it("verifies every UI_STRINGS key, checklist label, district, and guidance string in ur, romanUr, and en", () => {
    for (const [key, entry] of Object.entries(UI_STRINGS)) {
      assertTrilingualParity(entry, `UI_STRINGS.${key}`);
    }

    for (const service of SERVICE_LIST) {
      assertTrilingualParity(service.title, `${service.id}.title`);
      assertTrilingualParity(service.subtitle, `${service.id}.subtitle`);
      assertTrilingualParity(service.office.value, `${service.id}.office`);
      assertTrilingualParity(
        service.processingDays.value,
        `${service.id}.processingDays`
      );

      for (const stage of service.stages ?? []) {
        assertTrilingualParity(stage.title, `${stage.id}.title`);
        assertTrilingualParity(stage.description, `${stage.id}.description`);
      }

      for (const fee of service.fees) {
        assertTrilingualParity(fee.label, `${fee.id}.label`);
        assertTrilingualParity(fee.amountDisplay, `${fee.id}.amountDisplay`);
      }

      const nonPresentStatuses: EvidenceStatus[] = [
        "missing",
        "mismatch",
        "expired",
        "unreadable",
      ];
      for (const item of service.items) {
        assertTrilingualParity(item.label, `${item.id}.label`);
        for (const st of nonPresentStatuses) {
          const g = getFixItGuidance(item.id, st);
          expect(g).not.toBeNull();
          if (g) {
            assertTrilingualParity(g, `${item.id}.guidance.${st}`);
          }
        }
      }
    }

    for (const district of PUNJAB_DISTRICTS) {
      assertTrilingualParity(district.name, `district.${district.id}`);
    }
  });

  it("maps ur to RTL and romanUr / en to LTR while preserving state across locale toggles", () => {
    expect(isRtlLocale("ur")).toBe(true);
    expect(isRtlLocale("romanUr")).toBe(false);
    expect(isRtlLocale("en")).toBe(false);
    expect(getRecognitionLang("ur")).toBe("ur-PK");
    expect(getRecognitionLang("romanUr")).toBe("ur-PK");
    expect(getRecognitionLang("en")).toBe("en-US");
  });
});

describe("Step 5: Spoken Summary Privacy & Unsupported Browser Fallback Logic", () => {
  it("generates spoken summaries across all 3 locales with ZERO CNIC patterns (raw or masked)", () => {
    const intake = {
      ...createInitialIntakeState(),
      "punjab-domicile": {
        district: "lahore",
        applicantRelation: "self" as const,
      },
    };

    const packets = [
      buildMyPacketModel({
        verdictModel: buildVerdictScreenModel(
          "punjab-domicile",
          extractionsToEvidence(
            runMockScanAnalysis(
              "punjab-domicile",
              buildDomicileFlawedPresetInputs()
            ).extractions
          )
        ),
        intakeState: intake,
      }),
      buildMyPacketModel({
        verdictModel: buildVerdictScreenModel(
          "punjab-domicile",
          extractionsToEvidence(
            runMockScanAnalysis(
              "punjab-domicile",
              buildDomicileCleanPresetInputs()
            ).extractions
          )
        ),
        intakeState: intake,
      }),
      buildMyPacketModel({
        verdictModel: buildVerdictScreenModel(
          "first-cnic-18",
          extractionsToEvidence(
            runMockScanAnalysis(
              "first-cnic-18",
              buildCleanSampleInputsForService("first-cnic-18")
            ).extractions
          )
        ),
        intakeState: intake,
      }),
    ];

    for (const packet of packets) {
      for (const locale of ["ur", "romanUr", "en"] as const) {
        const spoken = buildSpokenPacketSummary(packet, locale);
        expect(spoken.length).toBeGreaterThan(10);
        expect(containsUnmaskedCnic(spoken)).toBe(false);
        expect(containsMaskedCnic(spoken)).toBe(false);
        expect(containsAnyCnicPattern(spoken)).toBe(false);
        expect(spoken).not.toContain("Muhammad Bilal Ahmed");
        expect(spoken).not.toContain("Mohammad Belal Ahmad");
      }
    }
  });

  it("handles unsupported browsers and preferred ur-PK voice selection cleanly", () => {
    expect(detectSpeechSupport(null)).toEqual({
      recognitionSupported: false,
      synthesisSupported: false,
    });
    expect(detectSpeechSupport({})).toEqual({
      recognitionSupported: false,
      synthesisSupported: false,
    });
    expect(
      detectSpeechSupport({
        webkitSpeechRecognition: () => {},
        speechSynthesis: {},
      })
    ).toEqual({
      recognitionSupported: true,
      synthesisSupported: true,
    });

    const voices = [
      { lang: "en-US", name: "English US", default: true },
      { lang: "ur-IN", name: "Urdu India" },
      { lang: "ur-PK", name: "Urdu Pakistan" },
    ];
    expect(selectPreferredVoice(voices, "ur")?.lang).toBe("ur-PK");
    expect(
      selectPreferredVoice(
        [{ lang: "en-GB", name: "UK", default: true }],
        "ur"
      )?.lang
    ).toBe("en-GB");
    expect(selectPreferredVoice([], "ur")).toBeNull();
  });
});
