import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { ShieldInfoIcon } from "./Icons";

interface DisclaimerBannerProps {
  readonly locale: Locale;
}

export function DisclaimerBanner({ locale }: DisclaimerBannerProps) {
  const isUr = locale === "ur";

  return (
    <section
      aria-label={t(UI_STRINGS.disclaimerTitle, locale)}
      className="rounded-[20px] border border-[#0B3D24]/12 bg-white/85 p-4 shadow-[0_4px_14px_rgba(11,61,36,0.05)]"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DFF5EA] text-[#0B3D24]"
        >
          <ShieldInfoIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-body text-base" : "font-sans text-sm"
            }`}
          >
            {t(UI_STRINGS.disclaimerTitle, locale)}
          </p>
          <p
            className={`mt-1 text-[#0B3D24]/85 ${
              isUr ? "urdu-reading text-sm" : "font-sans text-xs sm:text-sm"
            }`}
          >
            {t(UI_STRINGS.disclaimerBody, locale)}
          </p>
        </div>
      </div>
    </section>
  );
}