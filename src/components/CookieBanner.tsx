import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { CookieIcon } from "./Icons";

export const CONSENT_COOKIE_NAME = "sfd_cookie_consent";
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export type CookieConsentChoice = "accepted" | "essential";

export function readConsentCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`));
  return match ? match.split("=")[1] ?? null : null;
}

export function writeConsentCookie(choice: CookieConsentChoice) {
  document.cookie = `${CONSENT_COOKIE_NAME}=${choice}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax`;
}

interface CookieBannerProps {
  readonly locale: Locale;
  readonly onChoose: (choice: CookieConsentChoice) => void;
}

/**
 * Slim cookie notice bar docked in the bottom flow above the sticky CTA.
 * Keeps existing exact copy and buttons while never covering Dost's greeting or card content.
 */
export function CookieBanner({ locale, onChoose }: CookieBannerProps) {
  const isUr = locale === "ur";

  return (
    <aside
      role="region"
      aria-label={t(UI_STRINGS.cookieBannerTitle, locale)}
      className="no-print mb-2 rounded-xl border border-[#0B3D24]/25 bg-white/95 px-3 py-2 text-[#0B3D24] shadow-sm"
    >
      <div className="flex items-start gap-2">
        <CookieIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D24]" />
        <div className="min-w-0 flex-1">
          <p
            className={`font-bold leading-snug ${
              isUr ? "urdu-body text-xs sm:text-sm" : "font-sans text-xs"
            }`}
          >
            {t(UI_STRINGS.cookieBannerTitle, locale)}
          </p>
          <p
            className={`mt-0.5 leading-snug text-[#0B3D24]/85 ${
              isUr ? "urdu-body text-[11px] sm:text-xs" : "font-sans text-[11px]"
            }`}
          >
            {t(UI_STRINGS.cookieBannerBody, locale)}
          </p>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChoose("accepted")}
          className={`min-h-[34px] rounded-lg bg-[#0B3D24] px-3 py-1 font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] ${
            isUr ? "urdu-body text-xs" : "font-sans text-xs"
          }`}
        >
          {t(UI_STRINGS.cookieAcceptBtn, locale)}
        </button>
        <button
          type="button"
          onClick={() => onChoose("essential")}
          className={`min-h-[34px] rounded-lg border border-[#0B3D24] bg-[#DFF5EA] px-3 py-1 font-bold text-[#0B3D24] transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
            isUr ? "urdu-body text-xs" : "font-sans text-xs"
          }`}
        >
          {t(UI_STRINGS.cookieEssentialBtn, locale)}
        </button>
      </div>
    </aside>
  );
}
