import type { ReactNode } from "react";
import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import {
  UI_STRINGS,
  getStatusLabel,
  getStatusSymbol,
  getVerificationLabel,
  isRtlLocale,
  t,
} from "@/lib/i18n";
import {
  type MyPacketModel,
  buildWhatsAppShareUrl,
} from "@/lib/packetBuilder";
import type { Locale } from "@/lib/types";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { PrinterIcon, ShareChatIcon } from "./Icons";
import { VerificationBadge } from "./VerificationBadge";
import { VoiceListenBar } from "./VoiceListenBar";

interface MyPacketScreenProps {
  readonly locale: Locale;
  readonly packet: MyPacketModel;
  readonly spokenSummaryText: string;
  readonly onBackToVerdict: () => void;
  readonly onStartNewCheck: () => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

export function MyPacketScreen({
  locale,
  packet,
  spokenSummaryText,
  onBackToVerdict,
  onStartNewCheck,
  cookieBanner,
  deviceMode,
}: MyPacketScreenProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const backArrow = rtl ? "→" : "←";

  const {
    isMobileOnly,
    isDesktopOnly,
    mobileVis,
    desktopFlexVis,
    topBarBtnClass,
    stepBadgeClass,
  } = getDeviceLayoutClasses(deviceMode);

  const packetMainClass = isMobileOnly
    ? "no-print mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pt-3 pb-28"
    : isDesktopOnly
      ? "no-print mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-8 py-7 pb-12"
      : "no-print mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pt-3 pb-28 lg:max-w-7xl lg:gap-6 lg:px-8 lg:py-7 lg:pb-12";

  const whatsappUrl = buildWhatsAppShareUrl(packet, locale);
  const allPrintableItems = [...packet.attentionItems, ...packet.readyItems];

  return (
    <div className="flex flex-1 flex-col">
      {/* Interactive Screen View (Hidden on Print) */}
      <main className={packetMainClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToVerdict}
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
            <span>{t(UI_STRINGS.backToVerdict, locale)}</span>
          </button>

          <span
            className={`${stepBadgeClass} ${isUr ? "urdu-body" : "font-sans"}`}
          >
            {t(UI_STRINGS.packetStepIndicator, locale)}
          </span>
        </div>

        {/* MOBILE VIEW (< 1024px or resolved Mobile Phone): Unified Physical Ticket Card */}
        {!isDesktopOnly && (
          <div className={`flex flex-col gap-4 ${mobileVis}`}>
          <div>
            <h2
              className={`font-bold text-[#0B3D24] ${
                isUr
                  ? "urdu-heading text-2xl sm:text-3xl"
                  : "font-sans text-xl sm:text-2xl"
              }`}
            >
              {t(UI_STRINGS.myPacketTitle, locale)}
            </h2>
            <p
              className={`mt-0.5 text-xs font-medium text-[#0B3D24]/80 sm:text-sm ${
                isUr ? "urdu-reading" : "font-sans"
              }`}
            >
              {t(packet.serviceTitle, locale)}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[20px] border border-[#0B3D24]/12 bg-white/95 text-[#0B3D24] shadow-[0_10px_28px_rgba(11,61,36,0.10)]">
            <div className="h-2.5 w-full bg-gradient-to-r from-[#0B3D24] to-[#0D7A6F]" />

            <div className="flex flex-col gap-3 p-5 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-xl bg-[#0B3D24] px-3.5 py-1.5 font-bold text-[#FAF6EF] shadow-xs ${
                    isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                  }`}
                >
                  {t(packet.serviceTitle, locale)}
                </span>
                <span className="latin-num rounded-lg bg-[#FAF6EF] px-3 py-1 text-xs font-extrabold text-[#0B3D24]">
                  {t(UI_STRINGS.packetGeneratedDateLabel, locale)}:{" "}
                  {packet.generatedDate}
                </span>
              </div>

              {packet.intakeLines.length > 0 && (
                <dl className="grid grid-cols-1 gap-2 rounded-xl bg-[#FAF6EF] p-3.5 text-xs text-[#0B3D24] sm:grid-cols-2 sm:text-sm">
                  {packet.intakeLines.map((meta, idx) => (
                    <div key={idx}>
                      <dt className="font-semibold opacity-75">
                        {t(meta.label, locale)}
                      </dt>
                      <dd className="font-bold">{t(meta.value, locale)}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <PacketReadinessCard locale={locale} packet={packet} />
            </div>

            <PacketChecklistSections locale={locale} packet={packet} />

            {/* Perforated Tear-Strip Divider */}
            <div className="relative flex w-full items-center justify-center overflow-hidden py-4">
              <div className="absolute -right-3.5 h-7 w-7 rounded-full border border-[#0B3D24]/12 bg-[#FAF6EF]" />
              <div className="absolute -left-3.5 h-7 w-7 rounded-full border border-[#0B3D24]/12 bg-[#FAF6EF]" />
              <div className="w-[88%] border-t-2 border-dashed border-[#0B3D24]/20" />
            </div>

            <div className="px-5 pb-5">
              <PacketFeesAndOfficeCard locale={locale} packet={packet} />
            </div>
          </div>

          <VoiceListenBar locale={locale} spokenText={spokenSummaryText} />

          {cookieBanner}

          <section className="flex flex-col gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`stitch-cta-shadow flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-[#128C7E] px-5 py-3 text-center font-bold text-white transition hover:bg-[#0B3D24] ${
                isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
              }`}
            >
              <ShareChatIcon className="h-5 w-5 shrink-0" />
              <span>{t(UI_STRINGS.whatsappShareBtn, locale)}</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#0B3D24]/15 bg-[#F1EDE6] px-5 py-3 font-bold text-[#0B3D24] shadow-2xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
              }`}
            >
              <PrinterIcon className="h-5 w-5 shrink-0" />
              <span>{t(UI_STRINGS.printPacketBtn, locale)}</span>
            </button>
          </section>

          <DisclaimerBanner locale={locale} />

          <button
            type="button"
            onClick={onStartNewCheck}
            className={`min-h-[52px] w-full rounded-2xl border border-[#0B3D24]/20 bg-white px-5 py-3 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA] ${
              isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
            }`}
          >
            {t(UI_STRINGS.startNewCheckBtn, locale)}
          </button>
        </div>
        )}

        {/* DESKTOP VIEW (>= 1024px or resolved Desktop): Dossier Header + 7-Col Perforated Ticket + 5-Col Sticky Fees & Actions */}
        {!isMobileOnly && (
          <div className={`flex-col gap-6 ${desktopFlexVis}`}>
          {/* Top Dossier Identification Header Card */}
          <section className="stitch-card border border-[#0B3D24]/12 bg-white/95 p-6 shadow-[0_4px_24px_rgba(11,61,36,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full bg-[#0B3D24] px-3.5 py-1 text-xs font-bold text-[#FAF6EF] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(packet.serviceTitle, locale)}
                  </span>
                  <span className="latin-num rounded-full bg-[#DFF5EA] px-3 py-1 text-xs font-extrabold text-[#0B3D24]">
                    {t(UI_STRINGS.packetGeneratedDateLabel, locale)}:{" "}
                    {packet.generatedDate}
                  </span>
                  {packet.intakeLines.map((meta, idx) => (
                    <span
                      key={idx}
                      className={`rounded-full bg-[#FAF6EF] px-3 py-1 text-xs font-semibold text-[#0B3D24] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(meta.label, locale)}: <strong>{t(meta.value, locale)}</strong>
                    </span>
                  ))}
                </div>

                <h2
                  className={`font-bold text-[#0B3D24] ${
                    isUr ? "urdu-heading text-3xl" : "font-sans text-2xl"
                  }`}
                >
                  {t(UI_STRINGS.myPacketTitle, locale)}
                </h2>
              </div>

              <div className="min-w-[300px] shrink-0">
                <PacketReadinessCard locale={locale} packet={packet} />
              </div>
            </div>
          </section>

          {/* 12-Col Two-Pane Workspace */}
          <div className="grid grid-cols-12 items-start gap-7">
            {/* 7-Col Perforated Ticket Checklist */}
            <div className="col-span-7 overflow-hidden rounded-[20px] border border-[#0B3D24]/12 bg-white/95 shadow-[0_6px_20px_rgba(11,61,36,0.08)]">
              <div className="bg-gradient-to-r from-[#0B3D24] to-[#0D7A6F] px-6 py-4 text-[#FAF6EF]">
                <h3
                  className={`font-bold ${
                    isUr ? "urdu-heading text-xl" : "font-sans text-lg"
                  }`}
                >
                  {t(UI_STRINGS.printChecklistHeading, locale)}
                </h3>
                <p
                  className={`mt-0.5 text-xs text-[#DFF5EA] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(packet.serviceTitle, locale)}
                </p>
              </div>

              {/* Perforation Notch Divider */}
              <div className="relative flex w-full items-center justify-center overflow-hidden bg-[#FAF6EF]/55 py-3">
                <div className="absolute -right-3.5 h-7 w-7 rounded-full border border-[#0B3D24]/12 bg-[#FAF6EF]" />
                <div className="absolute -left-3.5 h-7 w-7 rounded-full border border-[#0B3D24]/12 bg-[#FAF6EF]" />
                <div className="w-[88%] border-t-2 border-dashed border-[#0B3D24]/20" />
              </div>

              <div className="pb-3 pt-2">
                <PacketChecklistSections locale={locale} packet={packet} />
              </div>
            </div>

            {/* 5-Col Sticky Financial Breakdown, Voice & Action Stack */}
            <aside className="sticky top-28 col-span-5 flex flex-col gap-5">
              <div className="stitch-card border border-[#0B3D24]/12 bg-white/95 p-6">
                <PacketFeesAndOfficeCard locale={locale} packet={packet} />
              </div>

              <VoiceListenBar locale={locale} spokenText={spokenSummaryText} />

              <div className="flex flex-col gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`stitch-cta-shadow flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B3D24] px-5 py-3 text-center font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] ${
                    isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                  }`}
                >
                  <ShareChatIcon className="h-5 w-5 shrink-0" />
                  <span>{t(UI_STRINGS.whatsappShareBtn, locale)}</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border border-[#0B3D24]/20 bg-[#DFF5EA] px-5 py-3 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                    isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                  }`}
                >
                  <PrinterIcon className="h-5 w-5 shrink-0" />
                  <span>{t(UI_STRINGS.printPacketBtn, locale)}</span>
                </button>

                <button
                  type="button"
                  onClick={onStartNewCheck}
                  className={`min-h-[52px] w-full rounded-2xl border border-[#0B3D24]/20 bg-white px-5 py-3 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA] ${
                    isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                  }`}
                >
                  {t(UI_STRINGS.startNewCheckBtn, locale)}
                </button>
              </div>

              <DisclaimerBanner locale={locale} />
            </aside>
          </div>
          </div>
        )}
      </main>

      {/* Clean Black-and-White A4 Printable View (Visible ONLY when printing) */}
      <section className="print-only mx-auto w-full max-w-none bg-white p-0 text-black">
        <div className="border-b-2 border-black pb-3">
          <h1 className="text-xl font-bold">
            {t(UI_STRINGS.appName, locale)} — {t(packet.serviceTitle, locale)}
          </h1>
          <p className="mt-1 text-xs">
            {t(UI_STRINGS.packetGeneratedDateLabel, locale)}:{" "}
            {packet.generatedDate}
          </p>
          {packet.intakeLines.map((meta, idx) => (
            <p key={idx} className="text-xs">
              <strong>{t(meta.label, locale)}:</strong> {t(meta.value, locale)}
            </p>
          ))}
          <p className="mt-1 text-sm font-bold">
            {packet.displayMode === "scored_verdict" &&
            packet.score &&
            packet.finalVerdict
              ? `${t(UI_STRINGS.readyScoreLabel, locale)}: ${
                  packet.finalVerdict === "ready"
                    ? t(UI_STRINGS.verdictReadyBadge, locale)
                    : t(UI_STRINGS.verdictNotReadyBadge, locale)
                } (${packet.score.ready}/${packet.score.total} — ${
                  packet.score.percentage
                }%)`
              : t(UI_STRINGS.honestPendingTitle, locale)}
          </p>
        </div>

        {/* Empty Tick-Box Checklist for A4 Print */}
        <div className="mt-4">
          <h2 className="text-base font-bold">
            {t(UI_STRINGS.printChecklistHeading, locale)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {allPrintableItems.map((item) => (
              <li key={item.id} className="border-b border-black/30 pb-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-block h-4 w-4 shrink-0 border-2 border-black"
                    />
                    <div>
                      <span className="font-bold">{t(item.label, locale)}</span>{" "}
                      <span>
                        [{getStatusSymbol(item.status)}{" "}
                        {getStatusLabel(item.status, locale)}]
                      </span>
                      {item.guidance && (
                        <p className="mt-0.5">
                          <strong>
                            {t(UI_STRINGS.guidanceSectionHeading, locale)}:
                          </strong>{" "}
                          {t(item.guidance, locale)}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 border border-black px-1.5 py-0.5 text-[10px] font-bold">
                    {getVerificationLabel(item.verificationStatus, locale)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Printable Fees, Processing Days & Office Type */}
        <div className="mt-4 border-t border-black pt-3 text-xs">
          <h2 className="text-sm font-bold">
            {t(UI_STRINGS.feeSummaryHeading, locale)}
          </h2>
          <ul className="mt-1 flex flex-col gap-1">
            {packet.fees.map((fee) => (
              <li key={fee.id} className="flex justify-between gap-2">
                <span>
                  {t(fee.label, locale)}: <strong>{t(fee.amountDisplay, locale)}</strong>
                </span>
                <span>
                  [{getVerificationLabel(fee.verificationStatus, locale)}]
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-2">
            <strong>{t(UI_STRINGS.processingDaysHeading, locale)}:</strong>{" "}
            {t(packet.processingDays.value, locale)} [
            {getVerificationLabel(
              packet.processingDays.verificationStatus,
              locale
            )}
            ]
          </p>
          <p className="mt-1">
            <strong>{t(UI_STRINGS.packetOfficeHeading, locale)}:</strong>{" "}
            {t(packet.officeType.value, locale)} [
            {getVerificationLabel(
              packet.officeType.verificationStatus,
              locale
            )}
            ]
          </p>
        </div>

        {/* Printable Disclaimer */}
        <div className="mt-4 border-2 border-black p-2.5 text-[11px]">
          <p className="font-bold">{t(packet.disclaimerTitle, locale)}</p>
          <p className="mt-0.5">{t(packet.disclaimerBody, locale)}</p>
        </div>
      </section>
    </div>
  );
}

function PacketReadinessCard({
  locale,
  packet,
}: {
  readonly locale: Locale;
  readonly packet: MyPacketModel;
}) {
  const isUr = locale === "ur";

  return (
    <div className="rounded-xl bg-[#DFF5EA] p-4 text-[#0B3D24]">
      {packet.displayMode === "scored_verdict" &&
      packet.score &&
      packet.finalVerdict ? (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`font-bold ${
                isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
              }`}
            >
              {packet.finalVerdict === "ready"
                ? `✓ ${t(UI_STRINGS.verdictReadyBadge, locale)}`
                : `! ${t(UI_STRINGS.verdictNotReadyBadge, locale)}`}
            </span>
            <span className="latin-num rounded-full bg-[#0B3D24] px-3 py-1 text-xs font-extrabold text-[#FAF6EF]">
              {packet.score.ready}/{packet.score.total} ({packet.score.percentage}
              %)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 p-0.5">
            <div
              style={{ width: `${packet.score.percentage}%` }}
              className="h-full rounded-full bg-[#0B3D24]"
            />
          </div>
        </div>
      ) : (
        <p
          className={`text-xs font-bold sm:text-sm ${
            isUr ? "urdu-body" : "font-sans"
          }`}
        >
          {t(UI_STRINGS.honestPendingTitle, locale)}
        </p>
      )}
    </div>
  );
}

function PacketChecklistSections({
  locale,
  packet,
}: {
  readonly locale: Locale;
  readonly packet: MyPacketModel;
}) {
  const isUr = locale === "ur";

  return (
    <>
      {packet.attentionItems.length > 0 && (
        <section className="px-5 pb-4 lg:px-6">
          <h3
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-heading text-lg sm:text-xl" : "font-sans text-base"
            }`}
          >
            {t(UI_STRINGS.packetAttentionItemsHeading, locale)}
          </h3>

          <ul className="mt-2.5 flex flex-col gap-2.5">
            {packet.attentionItems.map((item) => {
              const sym = getStatusSymbol(item.status);
              const isMissing = item.status === "missing";
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border p-3.5 ${
                    isMissing
                      ? "stitch-missing-accent border-[#C62828]/30 bg-[#FDECEC] text-[#8E1B1B]"
                      : "stitch-warn-accent border-[#FFB231]/55 bg-[#FFB231]/18 text-[#0B3D24]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`latin-num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isMissing
                            ? "bg-[#C62828] text-[#FAF6EF]"
                            : "bg-[#FFB231] text-[#0B3D24]"
                        }`}
                      >
                        {sym}
                      </span>
                      <span
                        className={`font-bold text-[#0B3D24] ${
                          isUr
                            ? "urdu-body text-sm sm:text-base"
                            : "font-sans text-sm"
                        }`}
                      >
                        {t(item.label, locale)} (
                        {getStatusLabel(item.status, locale)})
                      </span>
                    </div>
                    <VerificationBadge
                      status={item.verificationStatus}
                      locale={locale}
                    />
                  </div>

                  {item.guidance && (
                    <p
                      className={`mt-2 rounded-lg border border-[#0B3D24]/12 bg-white/95 px-3 py-2 text-xs font-semibold text-[#0B3D24] sm:text-sm ${
                        isUr ? "urdu-reading" : "font-sans"
                      }`}
                    >
                      <strong>
                        {t(UI_STRINGS.guidanceSectionHeading, locale)}:
                      </strong>{" "}
                      {t(item.guidance, locale)}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {packet.readyItems.length > 0 && (
        <section className="px-5 pb-2 lg:px-6">
          <h3
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-heading text-lg sm:text-xl" : "font-sans text-base"
            }`}
          >
            {t(UI_STRINGS.packetReadyItemsHeading, locale)}
          </h3>

          <ul className="mt-2 divide-y divide-[#0B3D24]/10">
            {packet.readyItems.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-[#0B3D24]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="latin-num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B3D24] text-xs font-extrabold text-[#FAF6EF]"
                  >
                    ✓
                  </span>
                  <span
                    className={`font-bold ${
                      isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                    }`}
                  >
                    {t(item.label, locale)}
                  </span>
                </div>
                <VerificationBadge
                  status={item.verificationStatus}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function PacketFeesAndOfficeCard({
  locale,
  packet,
}: {
  readonly locale: Locale;
  readonly packet: MyPacketModel;
}) {
  const isUr = locale === "ur";

  return (
    <section className="flex flex-col gap-3">
      <div className="rounded-xl bg-[#F7F3EC] p-4">
        <h3
          className={`font-bold text-[#0B3D24] ${
            isUr
              ? "urdu-body text-base"
              : "font-sans text-sm uppercase tracking-wide"
          }`}
        >
          {t(UI_STRINGS.feeSummaryHeading, locale)}
        </h3>
        <ul className="mt-2 divide-y divide-[#0B3D24]/10">
          {packet.fees.map((fee) => (
            <li
              key={fee.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1.5 last:pb-1"
            >
              <div className="min-w-0 flex-1">
                <p
                  className={`font-semibold text-[#0B3D24]/90 ${
                    isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                  }`}
                >
                  {t(fee.label, locale)}
                </p>
                <p
                  className={`mt-0.5 tabular-nums font-black text-[#0B3D24] ${
                    isUr
                      ? "urdu-body text-base sm:text-lg"
                      : "latin-num text-base sm:text-lg"
                  }`}
                >
                  {t(fee.amountDisplay, locale)}
                </p>
                {fee.breakdown && (
                  <p
                    className={`mt-0.5 text-xs text-[#0B3D24]/80 ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    ({t(fee.breakdown, locale)})
                  </p>
                )}
              </div>
              <VerificationBadge
                status={fee.verificationStatus}
                locale={locale}
              />
            </li>
          ))}
        </ul>

        {/* Separated Processing Days Strip (Light Mint) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B3D24]/12 bg-[#DFF5EA]/85 px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <span
              className={`font-bold text-[#0B3D24] ${
                isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
              }`}
            >
              {t(UI_STRINGS.processingDaysHeading, locale)}:{" "}
            </span>
            <span
              className={`font-medium text-[#0B3D24] ${
                isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
              }`}
            >
              {t(packet.processingDays.value, locale)}
            </span>
          </div>
          <VerificationBadge
            status={packet.processingDays.verificationStatus}
            locale={locale}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF6EF] px-4 py-3">
        <div>
          <span
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
            }`}
          >
            {t(UI_STRINGS.packetOfficeHeading, locale)}:{" "}
          </span>
          <span
            className={`font-medium text-[#0B3D24] ${
              isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
            }`}
          >
            {t(packet.officeType.value, locale)}
          </span>
        </div>
        <VerificationBadge
          status={packet.officeType.verificationStatus}
          locale={locale}
        />
      </div>
    </section>
  );
}