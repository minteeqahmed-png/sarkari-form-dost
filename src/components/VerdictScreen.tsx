import type { ReactNode } from "react";
import { CHECKLISTS } from "@/lib/checklists";
import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import {
  UI_STRINGS,
  getStatusLabel,
  getStatusPillClass,
  getStatusSurfaceClass,
  getStatusSymbol,
  isRtlLocale,
  t,
} from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type {
  VerdictItemCardModel,
  VerdictScreenModel,
} from "@/lib/verdictService";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { DostBubble } from "./DostBubble";
import { ReadyScoreRing } from "./ReadyScoreRing";
import { VerificationBadge } from "./VerificationBadge";
import { VoiceListenBar } from "./VoiceListenBar";

interface VerdictScreenProps {
  readonly locale: Locale;
  readonly verdictModel: VerdictScreenModel;
  readonly spokenSummaryText: string;
  readonly onBackToAnalysis: () => void;
  readonly onOpenMyPacket: () => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

export function VerdictScreen({
  locale,
  verdictModel,
  spokenSummaryText,
  onBackToAnalysis,
  onOpenMyPacket,
  cookieBanner,
  deviceMode,
}: VerdictScreenProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const forwardArrow = rtl ? "←" : "→";
  const backArrow = rtl ? "→" : "←";

  const {
    isMobileOnly,
    isDesktopOnly,
    mobileVis,
    desktopVis,
    mainContainerClass,
    topBarBtnClass,
    stepBadgeClass,
  } = getDeviceLayoutClasses(deviceMode);

  const service = CHECKLISTS[verdictModel.serviceId];
  const isReady = verdictModel.finalVerdict === "ready";

  const scoredCards = verdictModel.verifiedRequiredCards;
  const totalScored = Math.max(scoredCards.length, 1);
  const presentCards = scoredCards.filter(
    (c) => c.evaluated.status === "present"
  );
  const attentionCards = scoredCards.filter(
    (c) => c.evaluated.status !== "present"
  );
  const presentCount = presentCards.length;
  const missingCount = scoredCards.filter(
    (c) => c.evaluated.status === "missing"
  ).length;
  const warningCount = scoredCards.length - presentCount - missingCount;

  const presentPct = (presentCount / totalScored) * 100;
  const warningPct = (warningCount / totalScored) * 100;
  const missingPct = (missingCount / totalScored) * 100;

  return (
    <div className="flex flex-1 flex-col">
      <main className={mainContainerClass}>
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToAnalysis}
            className={`${topBarBtnClass} ${
              isUr
                ? isDesktopOnly
                  ? "urdu-body text-sm sm:text-base"
                  : "urdu-body text-xs sm:text-sm"
                : "font-sans text-xs sm:text-sm"
            }`}
          >
            <span aria-hidden="true" className="latin-num text-base font-extrabold">
              {backArrow}
            </span>
            <span>{t(UI_STRINGS.backToAnalysis, locale)}</span>
          </button>

          <span
            className={`${stepBadgeClass} ${isUr ? "urdu-body" : "font-sans"}`}
          >
            {t(UI_STRINGS.verdictStepIndicator, locale)}
          </span>
        </div>

        {/* Hero Status Banner + Dost Explanation Side-by-Side on Desktop */}
        <div
          className={
            isMobileOnly
              ? "grid grid-cols-1 gap-4"
              : isDesktopOnly
                ? "grid grid-cols-12 items-stretch gap-6"
                : "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-6"
          }
        >
          {verdictModel.displayMode === "scored_verdict" &&
          verdictModel.showVerdictBanner &&
          verdictModel.showScoreRing &&
          verdictModel.ring ? (
            <section
              className={`stitch-card relative overflow-hidden border border-[#0B3D24]/12 bg-white/95 p-5 shadow-[0_6px_20px_rgba(11,61,36,0.08)] sm:p-6 ${
                isMobileOnly
                  ? "text-center"
                  : isDesktopOnly
                    ? "col-span-7 text-start"
                    : "text-center lg:col-span-7 lg:text-start"
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full bg-[#FFB231]/15 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-16 h-36 w-36 rounded-full bg-[#DFF5EA]/70 blur-2xl"
              />

              <div
                className={`relative flex flex-col items-center gap-4 ${
                  isDesktopOnly ? "items-stretch" : "lg:items-stretch"
                }`}
              >
                <div
                  className={`flex flex-col items-center gap-4 ${
                    isDesktopOnly ? "flex-row items-center gap-6" : "lg:flex-row lg:items-center lg:gap-6"
                  }`}
                >
                  <div className="shrink-0 rounded-2xl bg-[#FAF6EF]/85 px-5 py-3">
                    <ReadyScoreRing
                      ring={verdictModel.ring}
                      locale={locale}
                      tone={isReady ? "ready" : "not_ready"}
                    />
                  </div>

                  <div
                    className={`flex flex-1 flex-col items-center gap-3 ${
                      isDesktopOnly ? "items-start" : "lg:items-start"
                    }`}
                  >
                    <span
                      className={`rounded-full bg-[#DFF5EA] px-3.5 py-1 text-xs font-bold text-[#0B3D24] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(service.title, locale)}
                    </span>

                    <div
                      className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 shadow-xs ${
                        isReady
                          ? "bg-[#0B3D24] text-[#FAF6EF]"
                          : "stitch-warn-accent border border-[#FFB231] bg-[#FFB231]/25 text-[#0B3D24]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="latin-num text-xl font-extrabold"
                      >
                        {isReady ? "✓" : "!"}
                      </span>
                      <h2
                        className={`font-bold ${
                          isUr
                            ? "urdu-heading text-xl sm:text-2xl"
                            : "font-sans text-lg sm:text-xl"
                        }`}
                      >
                        {isReady
                          ? t(UI_STRINGS.verdictReadyBadge, locale)
                          : t(UI_STRINGS.verdictNotReadyBadge, locale)}
                      </h2>
                    </div>

                    <p
                      className={`inline-flex items-center gap-1.5 rounded-full border border-[#0B3D24]/15 bg-[#DFF5EA]/70 px-3 py-1 text-xs font-bold text-[#0B3D24] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      <span aria-hidden="true" className="latin-num">
                        ✓
                      </span>
                      <span>{t(UI_STRINGS.checkerPassConfirmedNote, locale)}</span>
                    </p>
                  </div>
                </div>

                {/* 3-Segment Visual Metric Bar + 3-Dot Legend */}
                <div className="w-full pt-1">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#FAF6EF]">
                    {presentPct > 0 && (
                      <div
                        style={{ width: `${presentPct}%` }}
                        className="h-full bg-[#0B3D24]"
                      />
                    )}
                    {warningPct > 0 && (
                      <div
                        style={{ width: `${warningPct}%` }}
                        className="h-full bg-[#FFB231]"
                      />
                    )}
                    {missingPct > 0 && (
                      <div
                        style={{ width: `${missingPct}%` }}
                        className="h-full bg-[#C62828]"
                      />
                    )}
                  </div>

                  <div
                    className={`mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-[#0B3D24]/85 ${
                      isDesktopOnly ? "justify-start" : "lg:justify-start"
                    } ${isUr ? "urdu-body" : "font-sans"}`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0B3D24]" />
                      <span className="latin-num font-bold">✓ {presentCount}</span>
                      <span>{t(UI_STRINGS.statusPresent, locale)}</span>
                    </span>
                    <span
                      title={t(UI_STRINGS.crossCheckAlertHeading, locale)}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FFB231]" />
                      <span className="latin-num font-bold">! {warningCount}</span>
                      <span>{t(UI_STRINGS.guidanceSectionHeading, locale)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#C62828]" />
                      <span className="latin-num font-bold">✗ {missingCount}</span>
                      <span>{t(UI_STRINGS.statusMissing, locale)}</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* SPECIAL CASE: NO_VERIFIED_REQUIREMENTS — No Verdict Banner, No Score Ring */
            <section
              className={`stitch-card border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 sm:p-6 ${
                isDesktopOnly ? "col-span-7" : isMobileOnly ? "" : "lg:col-span-7"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold text-[#0B3D24]/80 sm:text-sm ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(service.title, locale)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {verdictModel.evaluation.reportedItems.length > 0 && (
                    <VerificationBadge status="reported" locale={locale} />
                  )}
                  {(verdictModel.evaluation.unverifiedItems.length > 0 ||
                    verdictModel.evaluation.reportedItems.length === 0) && (
                    <VerificationBadge status="unverified" locale={locale} />
                  )}
                </div>
              </div>

              <h2
                className={`mt-2.5 font-bold text-[#0B3D24] ${
                  isUr
                    ? "urdu-heading text-xl sm:text-2xl"
                    : "font-sans text-lg sm:text-xl"
                }`}
              >
                {t(UI_STRINGS.honestPendingTitle, locale)}
              </h2>

              <p
                className={`mt-2 text-[#0B3D24]/90 ${
                  isUr ? "urdu-reading text-sm sm:text-base" : "font-sans text-sm"
                }`}
              >
                {t(UI_STRINGS.honestPendingBody, locale)}
              </p>
            </section>
          )}

          {/* Dost Plain-Language Verdict Explanation */}
          <div
            className={`${
              isDesktopOnly ? "col-span-5" : isMobileOnly ? "" : "lg:col-span-5"
            } ${
              isMobileOnly
                ? "rounded-2xl border border-[#0B3D24]/10 bg-[#F7F3EC] p-3.5"
                : "max-lg:rounded-2xl max-lg:border max-lg:border-[#0B3D24]/10 max-lg:bg-[#F7F3EC] max-lg:p-3.5"
            }`}
          >
            <DostBubble
              locale={locale}
              compactMobile={true}
              heading={UI_STRINGS.dostVerdictGreetingTitle}
              message={verdictModel.spokenSummary}
            />
          </div>
        </div>

        {/* Voice Listen Bar + Desktop Primary Open Packet CTA */}
        <div
          className={
            isMobileOnly
              ? "grid grid-cols-1 gap-4"
              : isDesktopOnly
                ? "grid grid-cols-12 items-center gap-6"
                : "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center lg:gap-6"
          }
        >
          <div className={isDesktopOnly ? "col-span-7" : isMobileOnly ? "" : "lg:col-span-7"}>
            <VoiceListenBar locale={locale} spokenText={spokenSummaryText} />
          </div>
          {!isMobileOnly && (
            <div className={isDesktopOnly ? "col-span-5 block" : `col-span-5 ${desktopVis}`}>
              <button
                type="button"
                onClick={onOpenMyPacket}
                className={`stitch-cta-shadow flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-3 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${
                  isUr ? "urdu-body text-base" : "font-sans text-base"
                }`}
              >
                <span>{t(UI_STRINGS.openMyPacketCta, locale)}</span>
                <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                  {forwardArrow}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Verified Required Item Cards: Side-by-Side 2-Col Split on Desktop when Mixed */}
        {verdictModel.verifiedRequiredCards.length > 0 && (
          <section className="flex flex-col gap-3.5">
            <h3
              className={`font-bold text-[#0B3D24] ${
                isUr
                  ? "urdu-heading text-xl sm:text-2xl"
                  : "font-sans text-lg sm:text-xl"
              }`}
            >
              {t(UI_STRINGS.verifiedChecklistSectionHeading, locale)}
            </h3>

            {attentionCards.length > 0 && presentCards.length > 0 ? (
              <div
                className={
                  isMobileOnly
                    ? "grid grid-cols-1 gap-3.5"
                    : isDesktopOnly
                      ? "grid grid-cols-2 items-start gap-6"
                      : "grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start lg:gap-6"
                }
              >
                <div className="flex flex-col gap-3.5">
                  {attentionCards.map((card) => (
                    <VerdictItemCard
                      key={card.evaluated.item.id}
                      card={card}
                      locale={locale}
                    />
                  ))}
                </div>
                <div className="flex flex-col gap-3.5">
                  {presentCards.map((card) => (
                    <VerdictItemCard
                      key={card.evaluated.item.id}
                      card={card}
                      locale={locale}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div
                className={
                  isMobileOnly
                    ? "grid grid-cols-1 gap-3.5"
                    : isDesktopOnly
                      ? "grid grid-cols-2 gap-4"
                      : "grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4"
                }
              >
                {verdictModel.verifiedRequiredCards.map((card) => (
                  <VerdictItemCard
                    key={card.evaluated.item.id}
                    card={card}
                    locale={locale}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Reported & Unverified Item Cards (Never in Ring Math — Listed Separately & Labelled) */}
        {verdictModel.nonScoredCards.length > 0 && (
          <section className="flex flex-col gap-3.5">
            <h3
              className={`font-bold text-[#0B3D24] ${
                isUr
                  ? "urdu-heading text-xl sm:text-2xl"
                  : "font-sans text-lg sm:text-xl"
              }`}
            >
              {t(UI_STRINGS.nonScoredChecklistSectionHeading, locale)}
            </h3>

            <div
              className={
                isMobileOnly
                  ? "grid grid-cols-1 gap-3.5"
                  : isDesktopOnly
                    ? "grid grid-cols-2 gap-4"
                    : "grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4"
              }
            >
              {verdictModel.nonScoredCards.map((card) => (
                <VerdictItemCard
                  key={card.evaluated.item.id}
                  card={card}
                  locale={locale}
                />
              ))}
            </div>
          </section>
        )}

        <DisclaimerBanner locale={locale} />
      </main>

      {/* Mobile Sticky Bottom CTA -> My Packet (< 1024px or resolved Mobile Phone, above MobileBottomNav) */}
      {!isDesktopOnly && (
        <div
          className={`no-print fixed inset-x-0 bottom-[72px] z-30 border-t border-[#0B3D24]/10 bg-[#FAF6EF]/95 px-4 py-2.5 backdrop-blur-md pb-safe ${mobileVis}`}
        >
          <div className="mx-auto max-w-[480px]">
            {cookieBanner}
            <button
              type="button"
              onClick={onOpenMyPacket}
              className={`stitch-cta-shadow flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-2.5 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              }`}
            >
              <span>{t(UI_STRINGS.openMyPacketCta, locale)}</span>
              <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                {forwardArrow}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface VerdictItemCardProps {
  readonly card: VerdictItemCardModel;
  readonly locale: Locale;
}

function VerdictItemCard({ card, locale }: VerdictItemCardProps) {
  const isUr = locale === "ur";
  const { item, status } = card.evaluated;
  const symbol = getStatusSymbol(status);

  if (status === "present" && !card.guidance) {
    return (
      <article className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B3D24]/12 bg-white/95 p-3.5 shadow-xs">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="latin-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DFF5EA] text-sm font-extrabold text-[#0B3D24]"
          >
            {symbol}
          </span>
          <div className="min-w-0 flex-1">
            <h4
              className={`font-bold text-[#0B3D24] ${
                isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm sm:text-base"
              }`}
            >
              {t(item.label, locale)}
            </h4>
            <div className="mt-1">
              <VerificationBadge
                status={item.verificationStatus}
                locale={locale}
              />
            </div>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0B3D24] px-2.5 py-1 text-xs font-extrabold text-[#FAF6EF] ${
            isUr ? "urdu-body" : "font-sans"
          }`}
        >
          <span aria-hidden="true" className="latin-num">
            {symbol}
          </span>
          <span>{getStatusLabel(status, locale)}</span>
        </span>
      </article>
    );
  }

  const surfaceClass = getStatusSurfaceClass(status);
  const pillClass = getStatusPillClass(status);
  const iconCircleClass =
    status === "present"
      ? "bg-[#0B3D24] text-[#FAF6EF]"
      : status === "missing"
        ? "bg-[#C62828] text-[#FAF6EF]"
        : "bg-[#FFB231] text-[#0B3D24]";

  return (
    <article className={`rounded-[20px] p-4 sm:p-5 ${surfaceClass}`}>
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            aria-hidden="true"
            className={`latin-num mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold shadow-2xs ${iconCircleClass}`}
          >
            {symbol}
          </span>
          <div className="min-w-0 flex-1">
            <VerificationBadge
              status={item.verificationStatus}
              locale={locale}
            />
            <h4
              className={`mt-2 font-bold text-[#0B3D24] ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              }`}
            >
              {t(item.label, locale)}
            </h4>
          </div>
        </div>

        {/* Symbol + Label (never colour alone) */}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold sm:text-sm ${pillClass} ${
            isUr ? "urdu-body" : "font-sans"
          }`}
        >
          <span aria-hidden="true" className="latin-num">
            {symbol}
          </span>
          <span>{getStatusLabel(status, locale)}</span>
        </span>
      </div>

      {card.guidance && (
        <div className="mt-3 rounded-xl border border-[#0B3D24]/12 bg-white/90 p-3 text-[#0B3D24]">
          <p
            className={`text-xs font-extrabold uppercase tracking-wide text-[#0B3D24] ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.guidanceSectionHeading, locale)}
          </p>
          <p
            className={`mt-1 text-xs font-semibold sm:text-sm ${
              isUr ? "urdu-reading" : "font-sans"
            }`}
          >
            {t(card.guidance, locale)}
          </p>
        </div>
      )}
    </article>
  );
}