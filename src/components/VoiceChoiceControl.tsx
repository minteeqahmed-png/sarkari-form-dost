import { useEffect, useRef, useState } from "react";
import { UI_STRINGS, t } from "@/lib/i18n";
import {
  type SpeechWindowLike,
  detectSpeechSupport,
  getRecognitionLang,
} from "@/lib/speechService";
import type { Locale } from "@/lib/types";
import type { VoiceMatchResult } from "@/lib/voiceMatch";
import { MicIcon } from "./Icons";

interface SpeechRecognitionResultItemLike {
  readonly transcript: string;
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<ArrayLike<SpeechRecognitionResultItemLike>>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

interface BrowserWindowWithSpeech extends SpeechWindowLike {
  readonly SpeechRecognition?: SpeechRecognitionConstructor;
  readonly webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

interface VoiceChoiceControlProps<T> {
  readonly locale: Locale;
  readonly ariaLabel: string;
  readonly matcher: (transcript: string) => VoiceMatchResult<T>;
  readonly getOptionLabel: (value: T) => string;
  readonly onConfirmChoice: (value: T) => void;
  readonly showUnsupportedNote?: boolean;
  readonly variant?: "primary" | "secondary";
}

/**
 * Accessible voice input button + heard-transcript confirmation bar.
 * - Microphone permission requested ONLY when user taps the button.
 * - Never stores or logs audio or transcripts.
 * - Always displays what was heard and asks user to confirm before applying.
 */
export function VoiceChoiceControl<T>({
  locale,
  ariaLabel,
  matcher,
  getOptionLabel,
  onConfirmChoice,
  showUnsupportedNote = false,
  variant = "secondary",
}: VoiceChoiceControlProps<T>) {
  const isUr = locale === "ur";
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [heardText, setHeardText] = useState<string | null>(null);
  const [proposedValue, setProposedValue] = useState<T | null>(null);
  const [hadNoMatch, setHadNoMatch] = useState(false);
  const [hadError, setHadError] = useState(false);

  useEffect(() => {
    setMounted(true);
    const win = window as unknown as BrowserWindowWithSpeech;
    setSupported(detectSpeechSupport(win).recognitionSupported);

    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  function resetFeedback() {
    setHeardText(null);
    setProposedValue(null);
    setHadNoMatch(false);
    setHadError(false);
  }

  function handleMicTap() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    resetFeedback();

    const win = window as unknown as BrowserWindowWithSpeech;
    const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognitionRef.current = recognition;
      recognition.lang = getRecognitionLang(locale);
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
        setIsListening(false);
        if (!transcript) {
          setHadNoMatch(true);
          return;
        }
        setHeardText(transcript);
        const match = matcher(transcript);
        if (match.matched && match.value !== null) {
          setProposedValue(match.value);
          setHadNoMatch(false);
        } else {
          setProposedValue(null);
          setHadNoMatch(true);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setHadError(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setHadError(true);
    }
  }

  if (!mounted) {
    return null;
  }

  if (!supported) {
    if (!showUnsupportedNote) {
      return null;
    }
    return (
      <p
        className={`rounded-xl border border-[#0B3D24]/25 bg-[#FAF6EF] px-3.5 py-2.5 text-xs font-medium text-[#0B3D24]/85 ${
          isUr ? "urdu-body" : "font-sans"
        }`}
      >
        {t(UI_STRINGS.voiceUnsupportedNote, locale)}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={handleMicTap}
        aria-label={ariaLabel}
        aria-pressed={isListening}
        className={`flex min-h-[56px] w-full items-center gap-3 rounded-2xl px-5 py-3 font-bold transition active:scale-[0.99] ${
          isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm sm:text-base"
        } ${
          variant === "primary"
            ? `justify-center shadow-md ${
                isListening
                  ? "bg-[#0D7A6F] text-[#FAF6EF]"
                  : "bg-[#0B3D24] text-[#FAF6EF] hover:bg-[#0E5233]"
              }`
            : `justify-between border border-[#0B3D24]/20 shadow-xs ${
                isListening
                  ? "border-[#0D7A6F] bg-[#0B3D24] text-[#FAF6EF]"
                  : "bg-white text-[#0B3D24] hover:bg-[#0B3D24] hover:text-[#FAF6EF]"
              }`
        }`}
      >
        <MicIcon className="h-5 w-5 shrink-0" />
        <span>
          {isListening
            ? t(UI_STRINGS.voiceMicListeningLabel, locale)
            : t(UI_STRINGS.voiceMicButtonLabel, locale)}
        </span>
      </button>

      {/* Heard Transcript + One-Tap Confirm / Cancel */}
      {heardText !== null && proposedValue !== null && (
        <div
          role="region"
          aria-live="polite"
          className="rounded-2xl border border-[#0B3D24]/25 bg-white p-4 text-[#0B3D24] shadow-sm"
        >
          <p className={`text-xs font-semibold ${isUr ? "urdu-body" : "font-sans"}`}>
            {t(UI_STRINGS.voiceHeardPrefix, locale)}{" "}
            <strong>&ldquo;{heardText}&rdquo;</strong>
          </p>
          <p
            className={`mt-1 text-sm font-extrabold ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.voiceMatchedProposalPrefix, locale)}{" "}
            {getOptionLabel(proposedValue)}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                const chosen = proposedValue;
                resetFeedback();
                onConfirmChoice(chosen);
              }}
              className={`min-h-[56px] rounded-xl bg-[#0B3D24] px-4 py-2.5 font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] ${
                isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
              }`}
            >
              ✓ {t(UI_STRINGS.voiceConfirmMatchBtn, locale)}
            </button>

            <button
              type="button"
              onClick={resetFeedback}
              className={`min-h-[56px] rounded-xl border border-[#0B3D24]/30 bg-[#FAF6EF] px-4 py-2.5 font-bold text-[#0B3D24] transition hover:bg-[#DFF5EA] ${
                isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
              }`}
            >
              ✗ {t(UI_STRINGS.voiceDismissMatchBtn, locale)}
            </button>
          </div>
        </div>
      )}

      {/* No Match Feedback (changes nothing, 1-tap dismiss) */}
      {hadNoMatch && (
        <div
          role="status"
          aria-live="polite"
          className="stitch-warn-accent flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FFB231]/55 bg-[#FFB231]/20 px-4 py-3 text-[#0B3D24]"
        >
          <div className="min-w-0 flex-1">
            {heardText && (
              <p
                className={`text-xs font-bold ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.voiceHeardPrefix, locale)} &ldquo;{heardText}
                &rdquo;
              </p>
            )}
            <p
              className={`text-xs font-semibold ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              ! {t(UI_STRINGS.voiceNoMatchHint, locale)}
            </p>
          </div>
          <button
            type="button"
            onClick={resetFeedback}
            aria-label={t(UI_STRINGS.voiceDismissMatchBtn, locale)}
            className={`min-h-[44px] rounded-xl border border-[#0B3D24]/30 bg-white px-3 py-1.5 text-xs font-bold text-[#0B3D24] ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.voiceDismissMatchBtn, locale)}
          </button>
        </div>
      )}

      {/* Speech / Permission Error Feedback */}
      {hadError && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0B3D24]/20 bg-white px-4 py-3 text-[#0B3D24]"
        >
          <p
            className={`min-w-0 flex-1 text-xs font-semibold ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.voiceErrorHint, locale)}
          </p>
          <button
            type="button"
            onClick={resetFeedback}
            aria-label={t(UI_STRINGS.voiceDismissMatchBtn, locale)}
            className={`min-h-[44px] rounded-xl border border-[#0B3D24]/25 bg-[#DFF5EA] px-3 py-1.5 text-xs font-bold text-[#0B3D24] ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.voiceDismissMatchBtn, locale)}
          </button>
        </div>
      )}
    </div>
  );
}
