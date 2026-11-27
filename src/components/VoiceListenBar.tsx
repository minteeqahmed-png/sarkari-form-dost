import { useEffect, useState } from "react";
import { UI_STRINGS, t } from "@/lib/i18n";
import {
  detectSpeechSupport,
  selectPreferredVoice,
} from "@/lib/speechService";
import type { Locale } from "@/lib/types";
import { SpeakerIcon, StopIcon } from "./Icons";

interface VoiceListenBarProps {
  readonly locale: Locale;
  /** Strictly CNIC-free spoken summary text. */
  readonly spokenText: string;
}

/**
 * Accessible "Listen" (سن کر دیکھیں) + "Stop" control using window.speechSynthesis.
 * - Never auto-plays; speaks ONLY on explicit user tap.
 * - Prefers ur-PK voice when available; falls back to best available voice.
 * - Cancels speech immediately on Stop or unmount.
 */
export function VoiceListenBar({ locale, spokenText }: VoiceListenBarProps) {
  const isUr = locale === "ur";
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setMounted(true);
    setSupported(detectSpeechSupport(window).synthesisSupported);

    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop active playback if user switches language or summary text changes
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [locale, spokenText]);

  function handleListen() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setSupported(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(spokenText);
    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = selectPreferredVoice(voices, locale);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = locale === "en" ? "en-US" : "ur-PK";
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleStop() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  if (!mounted) {
    return null;
  }

  if (!supported) {
    return (
      <p
        className={`no-print rounded-xl border border-[#0B3D24]/25 bg-[#FAF6EF] px-4 py-2.5 text-xs font-medium text-[#0B3D24]/85 ${
          isUr ? "urdu-body" : "font-sans"
        }`}
      >
        {t(UI_STRINGS.voiceTtsUnsupportedNote, locale)}
      </p>
    );
  }

  return (
    <div className="no-print flex flex-wrap gap-3">
      <button
        type="button"
        onClick={handleListen}
        aria-label={t(UI_STRINGS.voiceListenBtn, locale)}
        className={`flex min-h-[56px] flex-1 items-center justify-between gap-3 rounded-2xl border border-[#0B3D24]/20 bg-white px-5 py-3 text-start font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
          isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
        }`}
      >
        <span>{t(UI_STRINGS.voiceListenBtn, locale)}</span>
        <SpeakerIcon className="h-5 w-5 shrink-0" />
      </button>

      {isSpeaking && (
        <button
          type="button"
          onClick={handleStop}
          aria-label={t(UI_STRINGS.voiceStopBtn, locale)}
          className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#0B3D24] px-5 py-3 font-bold text-[#FAF6EF] shadow-xs transition hover:bg-[#0E5233] ${
            isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
          }`}
        >
          <StopIcon className="h-4 w-4 shrink-0" />
          <span>{t(UI_STRINGS.voiceStopBtn, locale)}</span>
        </button>
      )}
    </div>
  );
}
