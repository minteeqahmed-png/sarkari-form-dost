import type { ReactNode } from "react";
import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale, LocalizedText } from "@/lib/types";
import { DostAvatar } from "./DostAvatar";

interface DostBubbleProps {
  readonly locale: Locale;
  readonly heading: LocalizedText;
  readonly message: LocalizedText;
  readonly avatarImageSrc?: string;
  readonly compactMobile?: boolean;
  readonly children?: ReactNode;
}

export function DostBubble({
  locale,
  heading,
  message,
  avatarImageSrc,
  compactMobile = false,
  children,
}: DostBubbleProps) {
  const isUr = locale === "ur";

  return (
    <section
      className={`stitch-card flex flex-col gap-3.5 border border-[#0B3D24]/12 bg-[#DFF5EA] p-4 sm:p-5 ${
        compactMobile
          ? "max-lg:border-0 max-lg:bg-transparent max-lg:p-0 max-lg:shadow-none"
          : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <DostAvatar
          imageSrc={avatarImageSrc}
          className={compactMobile ? "max-lg:h-12 max-lg:w-12" : ""}
        />

        <div className="relative min-w-0 flex-1 rounded-2xl border border-[#0B3D24]/10 bg-white/95 p-3.5 shadow-xs ltr:rounded-tl-xs rtl:rounded-tr-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-block rounded-full bg-[#0B3D24] px-2.5 py-0.5 text-xs font-bold text-[#FAF6EF] ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              {t(UI_STRINGS.dostName, locale)}
            </span>
            <span
              className={`text-xs font-semibold text-[#0D7A6F] ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              {t(UI_STRINGS.dostRole, locale)}
            </span>
          </div>

          <h2
            className={`mt-1.5 font-bold text-[#0B3D24] ${
              isUr
                ? compactMobile
                  ? "urdu-heading text-lg sm:text-xl"
                  : "urdu-heading text-xl sm:text-2xl"
                : "font-sans text-base sm:text-lg"
            }`}
          >
            {t(heading, locale)}
          </h2>
          <p
            className={`mt-1 text-[#0B3D24]/90 ${
              isUr
                ? compactMobile
                  ? "urdu-reading text-sm sm:text-base"
                  : "urdu-reading text-base"
                : "font-sans text-sm sm:text-base"
            }`}
          >
            {t(message, locale)}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}