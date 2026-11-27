import { CHECKLISTS } from "./checklists";
import {
  UI_STRINGS,
  getStatusLabel,
  getStatusSymbol,
  getVerificationLabel,
  t,
} from "./i18n";
import { stripAllCnicPatterns } from "./privacy";
import { PUNJAB_DISTRICTS } from "./punjabDistricts";
import type {
  FeeOption,
  IntakeStateByService,
  Locale,
  LocalizedText,
  ReadyScore,
  ServiceId,
  ServiceInfoField,
  Verdict,
  VerificationStatus,
} from "./types";
import type {
  VerdictDisplayMode,
  VerdictItemCardModel,
  VerdictScreenModel,
} from "./verdictService";

export interface PacketMetaLine {
  readonly label: LocalizedText;
  readonly value: LocalizedText;
}

export interface PacketItemEntry {
  readonly id: string;
  readonly label: LocalizedText;
  readonly status: VerdictItemCardModel["evaluated"]["status"];
  readonly verificationStatus: VerificationStatus;
  readonly countedInScore: boolean;
  readonly guidance: LocalizedText | null;
}

export interface MyPacketModel {
  readonly serviceId: ServiceId;
  readonly serviceTitle: LocalizedText;
  readonly generatedDate: string;
  readonly displayMode: VerdictDisplayMode;
  readonly finalVerdict: Verdict | null;
  readonly score: ReadyScore | null;
  readonly intakeLines: readonly PacketMetaLine[];
  /** Generic office type ONLY — never invented street addresses. */
  readonly officeType: ServiceInfoField;
  readonly processingDays: ServiceInfoField;
  readonly fees: readonly FeeOption[];
  readonly readyItems: readonly PacketItemEntry[];
  readonly attentionItems: readonly PacketItemEntry[];
  readonly disclaimerTitle: LocalizedText;
  readonly disclaimerBody: LocalizedText;
}

const GENERIC_OFFICE_TYPES: Readonly<Record<ServiceId, LocalizedText>> = {
  "punjab-domicile": {
    ur: "ای خدمت مرکز / متعلقہ ڈپٹی کمشنر (DC) آفس / دستک (پنجاب)",
    romanUr: "e-Khidmat Markaz / Concerned DC Office / Dastak (Punjab)",
    en: "e-Khidmat Markaz / Concerned DC Office / Dastak (Punjab)",
  },
  "first-cnic-18": {
    ur: "نادرا رجسٹریشن سینٹر (NRC)",
    romanUr: "NADRA Registration Centre (NRC)",
    en: "NADRA Registration Centre (NRC)",
  },
  "birth-cert-bform": {
    ur: "مرحلہ 1: متعلقہ یونین کونسل آفس · مرحلہ 2: نادرا رجسٹریشن سینٹر (NRC)",
    romanUr:
      "Stage 1: Concerned Union Council Office · Stage 2: NADRA Registration Centre (NRC)",
    en: "Stage 1: Concerned Union Council Office · Stage 2: NADRA Registration Centre (NRC)",
  },
};

function sanitizeLocalized(text: LocalizedText): LocalizedText {
  return {
    ur: stripAllCnicPatterns(text.ur),
    romanUr: stripAllCnicPatterns(text.romanUr),
    en: stripAllCnicPatterns(text.en),
  };
}

function buildIntakeLines(
  serviceId: ServiceId,
  intakeState: IntakeStateByService
): PacketMetaLine[] {
  const lines: PacketMetaLine[] = [];

  if (serviceId === "punjab-domicile") {
    const dom = intakeState["punjab-domicile"];
    const districtObj = PUNJAB_DISTRICTS.find((d) => d.id === dom.district);
    if (districtObj) {
      lines.push({
        label: UI_STRINGS.summaryDistrictLabel,
        value: districtObj.name,
      });
    }
    if (dom.applicantRelation) {
      lines.push({
        label: UI_STRINGS.summaryRelationLabel,
        value:
          dom.applicantRelation === "self"
            ? UI_STRINGS.relationSelf
            : UI_STRINGS.relationFamily,
      });
    }
  } else if (serviceId === "first-cnic-18") {
    const cnic = intakeState["first-cnic-18"];
    if (cnic.cardType) {
      lines.push({
        label: UI_STRINGS.summaryCardTypeLabel,
        value:
          cnic.cardType === "plain"
            ? UI_STRINGS.cnicPlainOptionTitle
            : UI_STRINGS.cnicSmartOptionTitle,
      });
    }
    if (cnic.hasBForm) {
      lines.push({
        label: UI_STRINGS.summaryHasBFormLabel,
        value:
          cnic.hasBForm === "yes"
            ? UI_STRINGS.answerYesBForm
            : UI_STRINGS.answerNoBForm,
      });
    }
  } else if (serviceId === "birth-cert-bform") {
    const bc = intakeState["birth-cert-bform"];
    if (bc.currentStage) {
      lines.push({
        label: UI_STRINGS.summaryCurrentStageLabel,
        value:
          bc.currentStage === 1
            ? UI_STRINGS.bcStage1ChoiceTitle
            : UI_STRINGS.bcStage2ChoiceTitle,
      });
    }
  }

  return lines;
}

function selectRelevantFees(
  serviceId: ServiceId,
  intakeState: IntakeStateByService
): readonly FeeOption[] {
  const allFees = CHECKLISTS[serviceId].fees;
  if (serviceId === "first-cnic-18") {
    const chosenCardType = intakeState["first-cnic-18"].cardType;
    if (chosenCardType) {
      return allFees.filter((f) => f.cardType === chosenCardType);
    }
  }
  return allFees;
}

export interface BuildMyPacketParams {
  readonly verdictModel: VerdictScreenModel;
  readonly intakeState: IntakeStateByService;
  readonly generatedDate?: string;
}

/**
 * Builds the privacy-safe My Packet view model.
 * Contains ZERO CNIC numbers (neither raw nor masked) and ZERO personal names/photos.
 */
export function buildMyPacketModel({
  verdictModel,
  intakeState,
  generatedDate = "2026-11-26",
}: BuildMyPacketParams): MyPacketModel {
  const { serviceId, displayMode, finalVerdict, evaluation } = verdictModel;
  const service = CHECKLISTS[serviceId];

  const allCards = [
    ...verdictModel.verifiedRequiredCards,
    ...verdictModel.nonScoredCards,
  ];

  const entries: PacketItemEntry[] = allCards.map((card) => ({
    id: card.evaluated.item.id,
    label: sanitizeLocalized(card.evaluated.item.label),
    status: card.evaluated.status,
    verificationStatus: card.evaluated.item.verificationStatus,
    countedInScore: card.evaluated.countedInScore,
    guidance: card.guidance ? sanitizeLocalized(card.guidance) : null,
  }));

  const readyItems = entries.filter((e) => e.status === "present");
  const attentionItems = entries.filter((e) => e.status !== "present");

  const officeType: ServiceInfoField = {
    value: GENERIC_OFFICE_TYPES[serviceId],
    source: service.office.source,
    verifiedDate: service.office.verifiedDate,
    verificationStatus: service.office.verificationStatus,
  };

  return {
    serviceId,
    serviceTitle: sanitizeLocalized(service.title),
    generatedDate: stripAllCnicPatterns(generatedDate),
    displayMode,
    finalVerdict,
    score: displayMode === "scored_verdict" ? evaluation.score : null,
    intakeLines: buildIntakeLines(serviceId, intakeState),
    officeType,
    processingDays: service.processingDays,
    fees: selectRelevantFees(serviceId, intakeState),
    readyItems,
    attentionItems,
    disclaimerTitle: UI_STRINGS.disclaimerTitle,
    disclaimerBody: UI_STRINGS.disclaimerBody,
  };
}

function formatVerificationTag(
  status: VerificationStatus,
  locale: Locale
): string {
  return `[${getVerificationLabel(status, locale)}]`;
}

/**
 * Generates plain-text WhatsApp summary in the currently selected language.
 * Guaranteed free of any CNIC patterns (raw or masked) and personal extracted details.
 */
export function buildWhatsAppShareText(
  packet: MyPacketModel,
  locale: Locale
): string {
  const lines: string[] = [];

  lines.push(
    `${t(UI_STRINGS.appName, locale)} — ${t(packet.serviceTitle, locale)}`
  );

  for (const meta of packet.intakeLines) {
    lines.push(`${t(meta.label, locale)}: ${t(meta.value, locale)}`);
  }

  if (packet.displayMode === "scored_verdict" && packet.score && packet.finalVerdict) {
    const verdictLabel =
      packet.finalVerdict === "ready"
        ? t(UI_STRINGS.verdictReadyBadge, locale)
        : t(UI_STRINGS.verdictNotReadyBadge, locale);
    lines.push(
      `${t(UI_STRINGS.readyScoreLabel, locale)}: ${verdictLabel} (${packet.score.ready}/${packet.score.total} — ${packet.score.percentage}%)`
    );
  } else {
    lines.push(t(UI_STRINGS.honestPendingTitle, locale));
  }

  if (packet.readyItems.length > 0) {
    lines.push("");
    lines.push(`${t(UI_STRINGS.packetReadyItemsHeading, locale)}:`);
    for (const item of packet.readyItems) {
      lines.push(
        `✓ ${t(item.label, locale)} ${formatVerificationTag(
          item.verificationStatus,
          locale
        )}`
      );
    }
  }

  if (packet.attentionItems.length > 0) {
    lines.push("");
    lines.push(`${t(UI_STRINGS.packetAttentionItemsHeading, locale)}:`);
    for (const item of packet.attentionItems) {
      const sym = getStatusSymbol(item.status);
      const statusText = getStatusLabel(item.status, locale);
      lines.push(
        `${sym} ${t(item.label, locale)} (${statusText}) ${formatVerificationTag(
          item.verificationStatus,
          locale
        )}`
      );
      if (item.guidance) {
        lines.push(
          `   ${t(UI_STRINGS.guidanceSectionHeading, locale)}: ${t(
            item.guidance,
            locale
          )}`
        );
      }
    }
  }

  lines.push("");
  lines.push(`${t(UI_STRINGS.feeSummaryHeading, locale)}:`);
  for (const fee of packet.fees) {
    lines.push(
      `• ${t(fee.label, locale)}: ${t(
        fee.amountDisplay,
        locale
      )} ${formatVerificationTag(fee.verificationStatus, locale)}`
    );
  }

  lines.push(
    `${t(UI_STRINGS.processingDaysHeading, locale)}: ${t(
      packet.processingDays.value,
      locale
    )} ${formatVerificationTag(packet.processingDays.verificationStatus, locale)}`
  );
  lines.push(
    `${t(UI_STRINGS.packetOfficeHeading, locale)}: ${t(
      packet.officeType.value,
      locale
    )} ${formatVerificationTag(packet.officeType.verificationStatus, locale)}`
  );
  lines.push(
    `${t(UI_STRINGS.packetGeneratedDateLabel, locale)}: ${packet.generatedDate}`
  );
  lines.push("");
  lines.push(`${t(packet.disclaimerTitle, locale)}: ${t(packet.disclaimerBody, locale)}`);

  return stripAllCnicPatterns(lines.join("\n"));
}

export function buildWhatsAppShareUrl(
  packet: MyPacketModel,
  locale: Locale
): string {
  const text = buildWhatsAppShareText(packet, locale);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
