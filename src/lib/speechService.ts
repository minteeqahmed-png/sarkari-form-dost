import { UI_STRINGS, getStatusLabel, t } from "./i18n";
import type { MyPacketModel } from "./packetBuilder";
import { stripAllCnicPatterns } from "./privacy";
import type { Locale } from "./types";

export interface SpeechSupportState {
  readonly recognitionSupported: boolean;
  readonly synthesisSupported: boolean;
}

export interface SpeechWindowLike {
  readonly SpeechRecognition?: unknown;
  readonly webkitSpeechRecognition?: unknown;
  readonly speechSynthesis?: unknown;
}

export interface SpeechVoiceLike {
  readonly lang: string;
  readonly name: string;
  readonly default?: boolean;
}

/**
 * Pure capability check for Browser Web Speech APIs.
 * Never invokes microphone permissions or audio playback.
 */
export function detectSpeechSupport(
  win?: SpeechWindowLike | null
): SpeechSupportState {
  if (!win) {
    return { recognitionSupported: false, synthesisSupported: false };
  }

  const recognitionSupported = Boolean(
    win.SpeechRecognition || win.webkitSpeechRecognition
  );
  const synthesisSupported = Boolean(win.speechSynthesis);

  return { recognitionSupported, synthesisSupported };
}

/**
 * Returns the recognition language code.
 * Uses "ur-PK" as primary for Urdu script & Roman Urdu speech, and "en-US" when toggled to English.
 */
export function getRecognitionLang(locale: Locale): string {
  return locale === "en" ? "en-US" : "ur-PK";
}

/**
 * Selects an ur-PK voice when available; otherwise falls back to any matching
 * language voice or the best available voice in the browser.
 */
export function selectPreferredVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  locale: Locale
): T | null {
  if (voices.length === 0) {
    return null;
  }

  const normalize = (lang: string) => lang.toLowerCase().replace("_", "-");

  if (locale === "ur") {
    const exactUrPk = voices.find((v) => normalize(v.lang) === "ur-pk");
    if (exactUrPk) return exactUrPk;

    const anyUr = voices.find((v) => normalize(v.lang).startsWith("ur"));
    if (anyUr) return anyUr;
  } else {
    // Even in Roman Urdu / English, prefer ur-PK if Roman Urdu and ur-PK exists, else English/default
    if (locale === "romanUr") {
      const exactUrPk = voices.find((v) => normalize(v.lang) === "ur-pk");
      if (exactUrPk) return exactUrPk;
    }
    const enPk = voices.find((v) => normalize(v.lang) === "en-pk");
    if (enPk) return enPk;

    const anyEn = voices.find((v) => normalize(v.lang).startsWith("en"));
    if (anyEn) return anyEn;
  }

  const anyUrPkFallback = voices.find((v) => normalize(v.lang) === "ur-pk");
  if (anyUrPkFallback) return anyUrPkFallback;

  const browserDefault = voices.find((v) => Boolean(v.default));
  return browserDefault ?? voices[0];
}

/**
 * Builds the short spoken summary for speechSynthesis from the CNIC-free MyPacketModel:
 * includes service name, verdict + Ready Score (or honest pending state),
 * and missing/flagged items with their Guidance fix-it lines.
 * Strictly scrubbed via stripAllCnicPatterns so zero CNIC numbers can ever be spoken.
 */
export function buildSpokenPacketSummary(
  packet: MyPacketModel,
  locale: Locale
): string {
  const parts: string[] = [];

  parts.push(`${t(packet.serviceTitle, locale)}.`);

  if (
    packet.displayMode === "scored_verdict" &&
    packet.score &&
    packet.finalVerdict
  ) {
    const verdictWord =
      packet.finalVerdict === "ready"
        ? t(UI_STRINGS.verdictReadyBadge, locale)
        : t(UI_STRINGS.verdictNotReadyBadge, locale);
    parts.push(
      `${verdictWord}. ${t(UI_STRINGS.readyScoreLabel, locale)}: ${
        packet.score.ready
      } / ${packet.score.total} (${packet.score.percentage}%).`
    );
  } else {
    parts.push(`${t(UI_STRINGS.honestPendingTitle, locale)}.`);
  }

  if (packet.attentionItems.length > 0) {
    parts.push(`${t(UI_STRINGS.packetAttentionItemsHeading, locale)}:`);
    for (const item of packet.attentionItems) {
      const statusText = getStatusLabel(item.status, locale);
      const guidancePart = item.guidance
        ? ` ${t(UI_STRINGS.guidanceSectionHeading, locale)}: ${t(
            item.guidance,
            locale
          )}`
        : "";
      parts.push(`${t(item.label, locale)} — ${statusText}.${guidancePart}`);
    }
  }

  return stripAllCnicPatterns(parts.join(" "));
}
