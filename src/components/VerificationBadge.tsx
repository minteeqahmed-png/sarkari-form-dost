import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale, VerificationStatus } from "@/lib/types";

interface VerificationBadgeProps {
  readonly status: VerificationStatus;
  readonly locale: Locale;
}

/**
 * Displays verification tier using both a symbol and explicit text label
 * (never color alone). Amber (#FFB231) and missing-red are strictly reserved
 * for warnings/mismatches and missing items, so reported/unverified badges
 * use high-contrast neutral/teal surfaces.
 */
export function VerificationBadge({ status, locale }: VerificationBadgeProps) {
  const isUr = locale === "ur";
  const textClass = isUr ? "urdu-body text-xs" : "text-xs";

  if (status === "verified") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-[#0B3D24] px-2.5 py-0.5 font-semibold text-[#FAF6EF] ${textClass}`}
      >
        <span aria-hidden="true" className="latin-num font-bold">
          ✓
        </span>
        <span>{t(UI_STRINGS.badgeVerified, locale)}</span>
      </span>
    );
  }

  if (status === "reported") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-[#0F766E] bg-[#E6F4F1] px-2.5 py-0.5 font-semibold text-[#0B3D24] ${textClass}`}
      >
        <span aria-hidden="true" className="latin-num font-bold">
          ℹ
        </span>
        <span>{t(UI_STRINGS.badgeReported, locale)}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#0B3D24]/35 bg-[#FAF6EF] px-2.5 py-0.5 font-semibold text-[#0B3D24] ${textClass}`}
    >
      <span aria-hidden="true" className="latin-num font-bold">
        ?
      </span>
      <span>{t(UI_STRINGS.badgeUnverified, locale)}</span>
    </span>
  );
}
