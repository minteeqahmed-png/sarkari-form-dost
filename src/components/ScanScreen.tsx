import { Fragment, type ReactNode, useRef } from "react";
import { CHECKLISTS } from "@/lib/checklists";
import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import { UI_STRINGS, isRtlLocale, t } from "@/lib/i18n";
import type {
  Locale,
  SampleVariantId,
  ScanItemInput,
  ServiceId,
} from "@/lib/types";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { DostBubble } from "./DostBubble";
import { CameraIcon, DomicileDocIcon, SampleGalleryIcon } from "./Icons";
import { VerificationBadge } from "./VerificationBadge";

export interface InMemoryPhotoPreview {
  readonly objectUrl: string;
  readonly fileName: string;
}

interface ScanScreenProps {
  readonly locale: Locale;
  readonly serviceId: ServiceId;
  readonly activeItemIndex: number;
  readonly scanInputs: Readonly<Record<string, ScanItemInput>>;
  readonly photoPreviews: Readonly<Record<string, InMemoryPhotoPreview>>;
  readonly onChangeActiveItemIndex: (index: number) => void;
  readonly onAttachPhoto: (itemId: string, file: File) => void;
  readonly onRemovePhoto: (itemId: string) => void;
  readonly onSelectSample: (itemId: string, variant: SampleVariantId) => void;
  readonly onMarkMissing: (itemId: string) => void;
  readonly onLoadPreset: (preset: "clean" | "flawed") => void;
  readonly onBackToIntake: () => void;
  readonly onRunAnalysis: () => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

export function ScanScreen({
  locale,
  serviceId,
  activeItemIndex,
  scanInputs,
  photoPreviews,
  onChangeActiveItemIndex,
  onAttachPhoto,
  onRemovePhoto,
  onSelectSample,
  onMarkMissing,
  onLoadPreset,
  onBackToIntake,
  onRunAnalysis,
  cookieBanner,
  deviceMode,
}: ScanScreenProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const forwardArrow = rtl ? "←" : "→";
  const backArrow = rtl ? "→" : "←";

  const {
    isMobileOnly,
    isDesktopOnly,
    mobileVis,
    desktopVis,
    desktopFlexVis,
    mainContainerClass,
    topBarBtnClass,
    stepBadgeClass,
  } = getDeviceLayoutClasses(deviceMode);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const service = CHECKLISTS[serviceId];
  const items = service.items;
  const safeIndex = Math.min(Math.max(activeItemIndex, 0), items.length - 1);
  const currentItem = items[safeIndex];
  if (!currentItem) {
    return null;
  }
  const currentInput = scanInputs[currentItem.id];
  const currentPreview = photoPreviews[currentItem.id];

  const completedCount = items.filter((it) => Boolean(scanInputs[it.id])).length;
  const progressPct = Math.round((completedCount / Math.max(items.length, 1)) * 100);

  return (
    <div className="flex flex-1 flex-col">
      <main className={mainContainerClass}>
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToIntake}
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
            <span>{t(UI_STRINGS.backToIntake, locale)}</span>
          </button>

          <span
            className={`${stepBadgeClass} ${isUr ? "urdu-body" : "font-sans"}`}
          >
            {t(UI_STRINGS.scanStepIndicator, locale)}
          </span>
        </div>

        {/* Desktop Multi-Card Workflow Stepper Header (>= 1024px or resolved Desktop) */}
        {!isMobileOnly && (
          <section
            className={`stitch-card border border-[#0B3D24]/12 bg-white/95 p-6 ${desktopVis}`}
          >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="latin-num flex h-11 w-11 items-center justify-center rounded-full bg-[#0B3D24] text-base font-extrabold text-[#FAF6EF] shadow-xs">
                {safeIndex + 1}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    className={`font-bold text-[#0B3D24] ${
                      isUr ? "urdu-heading text-xl" : "font-sans text-lg"
                    }`}
                  >
                    {t(service.title, locale)}
                  </h2>
                  <span className="latin-num rounded-full bg-[#DFF5EA] px-3 py-0.5 text-xs font-extrabold text-[#0B3D24]">
                    {safeIndex + 1} / {items.length}
                  </span>
                </div>
                <p
                  className={`text-xs text-[#0B3D24]/75 ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.mockModeBannerTitle, locale)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-[#FAF6EF] px-4 py-2.5">
              <div>
                <span className="latin-num block text-base font-black text-[#0B3D24]">
                  {completedCount}/{items.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2.5 w-32 overflow-hidden rounded-full bg-[#0B3D24]/12">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full rounded-full bg-[#0B3D24] transition-all duration-300"
                />
              </div>
            </div>
          </div>

          <nav
            aria-label={t(UI_STRINGS.itemProgressLabel, locale)}
            className="mt-5 grid grid-cols-3 gap-2.5 xl:grid-cols-7"
          >
            {items.map((item, idx) => {
              const entry = scanInputs[item.id];
              const isCurrent = idx === safeIndex;
              const isMissing = entry?.kind === "missing_declared";
              const isDone = Boolean(entry) && !isMissing;
              const symbol = !entry ? `${idx + 1}` : isMissing ? "✗" : "✓";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeActiveItemIndex(idx)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex flex-col gap-1 rounded-xl border p-3 text-start transition ${
                    isCurrent
                      ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-md"
                      : isMissing
                        ? "border-[#C62828]/35 bg-[#FDECEC] text-[#8E1B1B]"
                        : isDone
                          ? "border-[#0B3D24]/20 bg-[#DFF5EA] text-[#0B3D24]"
                          : "border-[#0B3D24]/12 bg-[#FAF6EF] text-[#0B3D24]/75 hover:border-[#0B3D24]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="latin-num">#{idx + 1}</span>
                    <span className="latin-num">{symbol}</span>
                  </div>
                  <span
                    className={`line-clamp-2 text-xs font-bold ${
                      isUr ? "urdu-body leading-snug" : "font-sans"
                    }`}
                  >
                    {t(item.label, locale)}
                  </span>
                </button>
              );
            })}
          </nav>
        </section>
        )}

        {/* Mobile Connected Circular Stepper (< 1024px or resolved Mobile Phone) */}
        {!isDesktopOnly && (
          <nav
            aria-label={t(UI_STRINGS.itemProgressLabel, locale)}
            className={`rounded-2xl border border-[#0B3D24]/10 bg-[#F7F3EC] p-3 shadow-xs ${mobileVis}`}
          >
            <div className="flex w-full items-center justify-between gap-1">
              {items.map((item, idx) => {
                const entry = scanInputs[item.id];
                const isCurrent = idx === safeIndex;
                const isMissing = entry?.kind === "missing_declared";
                const isDone = Boolean(entry) && !isMissing;
                const symbol = !entry ? `${idx + 1}` : isMissing ? "✗" : "✓";

                return (
                  <Fragment key={item.id}>
                    <button
                      type="button"
                      onClick={() => onChangeActiveItemIndex(idx)}
                      aria-label={`${t(UI_STRINGS.itemProgressLabel, locale)} ${
                        idx + 1
                      }: ${t(item.label, locale)}`}
                      aria-current={isCurrent ? "step" : undefined}
                      className={`latin-num flex shrink-0 items-center justify-center rounded-full text-xs transition ${
                        isCurrent
                          ? "h-10 w-10 bg-[#DFF5EA] shadow-sm"
                          : isMissing
                            ? "h-8 w-8 bg-[#C62828] font-extrabold text-[#FAF6EF]"
                            : isDone
                              ? "h-8 w-8 bg-[#0B3D24] font-extrabold text-[#FAF6EF]"
                              : "h-8 w-8 border border-[#0B3D24]/15 bg-[#EBE8E1] font-bold text-[#0B3D24]/70 hover:border-[#0B3D24]"
                      }`}
                    >
                      {isCurrent ? (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B3D24] font-extrabold text-[#FAF6EF]">
                          {symbol}
                        </span>
                      ) : (
                        symbol
                      )}
                    </button>
                    {idx < items.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          idx < safeIndex || Boolean(entry)
                            ? "bg-[#0B3D24]"
                            : "bg-[#0B3D24]/12"
                        }`}
                      />
                    )}
                  </Fragment>
                );
              })}
            </div>
          </nav>
        )}

        {/* Responsive 12-Col Scan Workspace */}
        <div
          className={
            isMobileOnly
              ? "grid grid-cols-1 gap-4"
              : isDesktopOnly
                ? "grid grid-cols-12 items-start gap-7"
                : "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-7"
          }
        >
          {/* Companion Sidebar (Below Document Card on Phone -> 5-Col Sticky Sidebar on Desktop) */}
          <div
            className={
              isMobileOnly
                ? "order-2 flex flex-col gap-3.5"
                : isDesktopOnly
                  ? "sticky top-28 order-2 col-span-5 flex flex-col gap-5"
                  : "order-2 flex flex-col gap-4 lg:sticky lg:top-28 lg:order-2 lg:col-span-5 lg:gap-5"
            }
          >
            <DostBubble
              locale={locale}
              compactMobile={true}
              heading={UI_STRINGS.dostScanGreetingTitle}
              message={UI_STRINGS.dostScanGreetingBody}
            />

            {/* Mobile Collapsible Demo Presets & Mock Mode Notice (< 1024px or Mobile Phone) */}
            {!isDesktopOnly && (
              <details
                className={`rounded-2xl border border-[#0B3D24]/12 bg-[#F7F3EC] p-3.5 text-[#0B3D24] ${mobileVis}`}
              >
                <summary
                  className={`flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  <span>{t(UI_STRINGS.demoPresetsHeading, locale)}</span>
                  <span className="rounded-full bg-[#0B3D24] px-2 py-0.5 font-sans text-[10px] font-extrabold text-[#FAF6EF]">
                    {t(UI_STRINGS.sampleShortTag, locale)}
                  </span>
                </summary>

                <div className="mt-3 flex flex-col gap-3 border-t border-[#0B3D24]/10 pt-3">
                  {serviceId === "punjab-domicile" ? (
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadPreset("clean")}
                        className={`min-h-[48px] rounded-xl border border-[#0B3D24]/20 bg-white px-3.5 py-2 text-start font-bold text-[#0B3D24] shadow-2xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                          isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                        }`}
                      >
                        {t(UI_STRINGS.presetDomicileCleanBtn, locale)}
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadPreset("flawed")}
                        className={`min-h-[48px] rounded-xl bg-[#0B3D24] px-3.5 py-2 text-start font-bold text-[#FAF6EF] shadow-xs transition hover:bg-[#0E5233] ${
                          isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                        }`}
                      >
                        {t(UI_STRINGS.presetDomicileFlawedBtn, locale)}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onLoadPreset("clean")}
                      className={`min-h-[48px] w-full rounded-xl border border-[#0B3D24]/20 bg-white px-3.5 py-2 text-start font-bold text-[#0B3D24] shadow-2xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                        isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                      }`}
                    >
                      {t(UI_STRINGS.presetGenericCleanBtn, locale)}
                    </button>
                  )}

                  <div className="rounded-xl bg-[#0B3D24] p-3 text-[#FAF6EF]">
                    <p
                      className={`text-xs font-bold ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.mockModeBannerTitle, locale)}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] text-[#DFF5EA] ${
                        isUr ? "urdu-reading" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.mockModeBannerBody, locale)}
                    </p>
                  </div>
                </div>
              </details>
            )}

            {/* Desktop Demo SAMPLE Presets Bar & Mock Mode Notice */}
            {!isMobileOnly && (
              <div className={`flex flex-col gap-5 ${desktopFlexVis}`}>
                <section className="stitch-card border border-[#0B3D24]/12 bg-[#DFF5EA] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  className={`font-bold text-[#0B3D24] ${
                    isUr
                      ? "urdu-body text-base"
                      : "font-sans text-sm uppercase tracking-wide"
                  }`}
                >
                  {t(UI_STRINGS.demoPresetsHeading, locale)}
                </h2>
                <span
                  className={`rounded-full bg-[#0B3D24] px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-[#FAF6EF] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.sampleShortTag, locale)}
                </span>
              </div>

              {serviceId === "punjab-domicile" ? (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <button
                    type="button"
                    onClick={() => onLoadPreset("clean")}
                    className={`min-h-[52px] rounded-xl border border-[#0B3D24]/20 bg-white px-4 py-2.5 text-start font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                      isUr
                        ? "urdu-body text-sm sm:text-base"
                        : "font-sans text-xs sm:text-sm"
                    }`}
                  >
                    {t(UI_STRINGS.presetDomicileCleanBtn, locale)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadPreset("flawed")}
                    className={`min-h-[52px] rounded-xl bg-[#0B3D24] px-4 py-2.5 text-start font-bold text-[#FAF6EF] shadow-sm transition hover:bg-[#0E5233] ${
                      isUr
                        ? "urdu-body text-sm sm:text-base"
                        : "font-sans text-xs sm:text-sm"
                    }`}
                  >
                    {t(UI_STRINGS.presetDomicileFlawedBtn, locale)}
                  </button>
                </div>
              ) : (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => onLoadPreset("clean")}
                    className={`min-h-[52px] w-full rounded-xl border border-[#0B3D24]/20 bg-white px-4 py-2.5 text-start font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                      isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                    }`}
                  >
                    {t(UI_STRINGS.presetGenericCleanBtn, locale)}
                  </button>
                </div>
              )}
            </section>

            {/* Mock Mode & SAMPLE Notice */}
            <section className="rounded-[20px] bg-gradient-to-bl from-[#0B3D24] to-[#0D7A6F] p-4 text-[#FAF6EF] shadow-md">
              <p
                className={`font-bold ${
                  isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                }`}
              >
                {t(UI_STRINGS.mockModeBannerTitle, locale)}
              </p>
              <p
                className={`mt-1 text-xs text-[#DFF5EA] sm:text-sm ${
                  isUr ? "urdu-reading" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.mockModeBannerBody, locale)}
              </p>
            </section>

            <DisclaimerBanner locale={locale} />
              </div>
            )}
          </div>

          {/* Active Checklist Item Workspace (1st on Phone Above the Fold, 7-Col Main Work Area on Desktop) */}
          <div
            className={
              isMobileOnly
                ? "order-1 flex flex-col gap-4"
                : isDesktopOnly
                  ? "order-1 col-span-7 flex flex-col gap-5"
                  : "order-1 flex flex-col gap-4 lg:order-1 lg:col-span-7 lg:gap-5"
            }
          >
            <section className="stitch-card border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 lg:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full bg-[#0B3D24] px-3 py-1 text-xs font-bold text-[#FAF6EF] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.itemProgressLabel, locale)}{" "}
                      <strong className="latin-num mx-1">{safeIndex + 1}</strong>{" "}
                      {t(UI_STRINGS.itemOfWord, locale)}{" "}
                      <strong className="latin-num ms-1">{items.length}</strong>{" "}
                      (
                      <span className="latin-num">
                        {completedCount}/{items.length}
                      </span>
                      )
                    </span>
                    <VerificationBadge
                      status={currentItem.verificationStatus}
                      locale={locale}
                    />
                  </div>

                  <h3
                    className={`mt-2.5 font-bold text-[#0B3D24] ${
                      isUr
                        ? "urdu-heading text-xl sm:text-2xl"
                        : "font-sans text-lg sm:text-xl"
                    }`}
                  >
                    {t(currentItem.label, locale)}
                  </h3>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B3D24] shadow-xs">
                  <DomicileDocIcon className="h-6 w-6" />
                </div>
              </div>

              {/* Current Attachment Status Preview */}
              {currentInput && (
                <div
                  className={`mt-4 rounded-2xl border p-4 shadow-2xs ${
                    currentInput.kind === "missing_declared"
                      ? "stitch-missing-accent border-[#C62828]/35 bg-[#FDECEC] text-[#8E1B1B]"
                      : currentInput.sampleVariant &&
                          currentInput.sampleVariant !== "clean"
                        ? "stitch-warn-accent border-[#FFB231]/60 bg-[#FFB231]/20 text-[#0B3D24]"
                        : "border-[#0B3D24]/15 bg-white text-[#0B3D24]"
                  }`}
                >
                  {currentInput.kind === "photo" && currentPreview && (
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D24] px-2.5 py-1 font-sans text-xs font-bold text-[#FAF6EF]">
                          ✓ {currentPreview.fileName}
                        </span>
                        <span className="rounded-full border border-[#0B3D24]/25 px-2.5 py-0.5 font-sans text-xs font-bold">
                          {t(UI_STRINGS.sampleBadgeLabel, locale)}
                        </span>
                      </div>

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentPreview.objectUrl}
                        alt={t(currentItem.label, locale)}
                        className="max-h-56 w-auto rounded-xl border border-[#0B3D24]/15 object-contain"
                      />

                      <p
                        className={`text-xs font-semibold ${
                          isUr ? "urdu-body" : "font-sans"
                        }`}
                      >
                        {t(UI_STRINGS.inMemoryPhotoAttached, locale)}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          onRemovePhoto(currentItem.id);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className={`min-h-[52px] w-full rounded-xl border border-[#0B3D24]/30 bg-[#FAF6EF] px-4 py-2.5 font-bold text-[#0B3D24] transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                          isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                        }`}
                      >
                        {t(UI_STRINGS.actionRemovePhoto, locale)}
                      </button>
                    </div>
                  )}

                  {currentInput.kind === "sample" && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <span className="inline-block w-fit rounded-full bg-[#0B3D24] px-2.5 py-0.5 font-sans text-xs font-extrabold tracking-wide text-[#FAF6EF]">
                          {t(UI_STRINGS.sampleBadgeLabel, locale)}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            isUr ? "urdu-body" : "font-sans"
                          }`}
                        >
                          {currentInput.sampleVariant === "expired"
                            ? `! ${t(UI_STRINGS.sampleVariantExpiredTag, locale)}`
                            : currentInput.sampleVariant === "mismatch_name"
                              ? `! ${t(UI_STRINGS.sampleVariantMismatchTag, locale)}`
                              : currentInput.sampleVariant === "low_confidence"
                                ? `! ${t(UI_STRINGS.sampleVariantBlurryTag, locale)}`
                                : `✓ ${t(UI_STRINGS.actionPickSampleClean, locale)}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {currentInput.kind === "missing_declared" && (
                    <p
                      className={`font-bold ${
                        isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="latin-num me-1.5 font-extrabold"
                      >
                        ✗
                      </span>
                      {t(UI_STRINGS.actionMarkMissing, locale)}
                    </p>
                  )}
                </div>
              )}

              {/* Primary Camera Dropzone Visual on Desktop + Single Button on Mobile */}
              <div className="mt-4 flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onAttachPhoto(currentItem.id, file);
                    }
                  }}
                />

                <div
                  className={
                    isDesktopOnly
                      ? "rounded-2xl border-2 border-dashed border-[#0B3D24]/25 bg-white/90 p-6 text-center"
                      : isMobileOnly
                        ? ""
                        : "lg:rounded-2xl lg:border-2 lg:border-dashed lg:border-[#0B3D24]/25 lg:bg-white/90 lg:p-6 lg:text-center"
                  }
                >
                  {!isMobileOnly && (
                    <div
                      className={`flex-col items-center gap-2 pb-4 ${desktopFlexVis}`}
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DFF5EA] text-[#0B3D24] shadow-xs">
                        <CameraIcon className="h-8 w-8" />
                      </div>
                      <p
                        className={`text-sm font-semibold text-[#0B3D24]/80 ${
                          isUr ? "urdu-body" : "font-sans"
                        }`}
                      >
                        {t(UI_STRINGS.inMemoryPhotoAttached, locale)}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex min-h-[58px] w-full items-center justify-center gap-3 rounded-xl bg-[#0B3D24] px-5 py-3 text-center font-bold text-[#FAF6EF] shadow-md transition hover:bg-[#0E5233] active:scale-[0.99] ${
                      isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                    } ${
                      currentInput?.kind === "photo"
                        ? "ring-2 ring-[#0D7A6F] ring-offset-2 ring-offset-[#DFF5EA]"
                        : ""
                    }`}
                  >
                    <CameraIcon className="h-6 w-6 shrink-0" />
                    <span>{t(UI_STRINGS.actionTakeOrUploadPhoto, locale)}</span>
                  </button>
                </div>

                <div
                  className={
                    isDesktopOnly
                      ? "grid grid-cols-2 gap-3"
                      : isMobileOnly
                        ? "grid grid-cols-1 gap-2.5"
                        : "grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-3"
                  }
                >
                  <button
                    type="button"
                    onClick={() => onSelectSample(currentItem.id, "clean")}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-2.5 text-start font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#FAF6EF] active:scale-[0.99] ${
                      isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                    } ${
                      currentInput?.kind === "sample" &&
                      currentInput.sampleVariant === "clean"
                        ? "border-[#0B3D24] ring-2 ring-[#0B3D24]"
                        : "border-[#0B3D24]/15"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <SampleGalleryIcon className="h-5 w-5 shrink-0 text-[#0B3D24]" />
                      <span>{t(UI_STRINGS.actionPickSampleClean, locale)}</span>
                    </span>
                    <span
                      className={`rounded-full bg-[#DFF5EA] px-2.5 py-0.5 text-xs font-extrabold text-[#0B3D24] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.sampleShortTag, locale)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectSample(currentItem.id, "low_confidence")
                    }
                    className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2 text-start font-semibold transition ${
                      isUr
                        ? "urdu-body text-sm sm:text-base"
                        : "font-sans text-xs sm:text-sm"
                    } ${
                      currentInput?.kind === "sample" &&
                      currentInput.sampleVariant === "low_confidence"
                        ? "border-[#FFB231] bg-[#FFB231]/30 text-[#0B3D24]"
                        : "border-[#0B3D24]/15 bg-white/85 text-[#0B3D24] hover:border-[#0B3D24]"
                    }`}
                  >
                    <span>{t(UI_STRINGS.actionPickSampleBlurry, locale)}</span>
                    <span
                      className={`rounded-full border border-current px-2.5 py-0.5 text-xs font-extrabold ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      ! {t(UI_STRINGS.sampleShortTag, locale)}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onMarkMissing(currentItem.id)}
                  className={
                    isMobileOnly
                      ? `flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-center font-bold transition ${
                          isUr ? "urdu-body text-sm" : "font-sans text-sm"
                        } ${
                          currentInput?.kind === "missing_declared"
                            ? "border border-[#C62828] bg-[#FDECEC] text-[#8E1B1B]"
                            : "text-[#0B3D24] underline decoration-[#0B3D24]/45 underline-offset-4 hover:text-[#C62828]"
                        }`
                      : `flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 font-bold transition lg:justify-between lg:border lg:bg-white/75 lg:text-start ${
                          isUr ? "urdu-body text-sm lg:text-base" : "font-sans text-sm lg:text-base"
                        } ${
                          currentInput?.kind === "missing_declared"
                            ? "border border-[#C62828] bg-[#FDECEC] text-[#8E1B1B]"
                            : "text-[#0B3D24] underline decoration-[#0B3D24]/45 underline-offset-4 lg:border-[#0B3D24]/15 lg:no-underline lg:hover:border-[#C62828]"
                        }`
                  }
                >
                  <span>{t(UI_STRINGS.actionMarkMissing, locale)}</span>
                  <span
                    aria-hidden="true"
                    className="latin-num text-base font-extrabold"
                  >
                    ✗
                  </span>
                </button>
              </div>

              {/* Previous / Next Item Controls */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#0B3D24]/12 pt-4">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => onChangeActiveItemIndex(safeIndex - 1)}
                  className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-bold transition ${
                    isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                  } ${
                    safeIndex === 0
                      ? "cursor-not-allowed border-[#0B3D24]/15 bg-white/45 text-[#0B3D24]/40"
                      : "border-[#0B3D24]/20 bg-white text-[#0B3D24] shadow-2xs hover:bg-[#0B3D24] hover:text-[#FAF6EF]"
                  }`}
                >
                  <span aria-hidden="true" className="latin-num font-extrabold">
                    {backArrow}
                  </span>
                  <span>{t(UI_STRINGS.prevItemBtn, locale)}</span>
                </button>

                <button
                  type="button"
                  disabled={safeIndex === items.length - 1}
                  onClick={() => onChangeActiveItemIndex(safeIndex + 1)}
                  className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-bold transition ${
                    isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                  } ${
                    safeIndex === items.length - 1
                      ? "cursor-not-allowed border-[#0B3D24]/15 bg-white/45 text-[#0B3D24]/40"
                      : "border-[#0B3D24]/20 bg-white text-[#0B3D24] shadow-2xs hover:bg-[#0B3D24] hover:text-[#FAF6EF]"
                  }`}
                >
                  <span>{t(UI_STRINGS.nextItemBtn, locale)}</span>
                  <span aria-hidden="true" className="latin-num font-extrabold">
                    {forwardArrow}
                  </span>
                </button>
              </div>
            </section>

            {/* Desktop Inline Run Analysis CTA (>= 1024px or resolved Desktop) */}
            {!isMobileOnly && (
              <button
                type="button"
                onClick={onRunAnalysis}
                className={`stitch-cta-shadow min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-6 py-3 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${desktopFlexVis} ${
                  isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
                }`}
              >
                <span>{t(UI_STRINGS.runAnalysisCta, locale)}</span>
                <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                  {forwardArrow}
                </span>
              </button>
            )}

            {!isDesktopOnly && (
              <div className={mobileVis}>
                <DisclaimerBanner locale={locale} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA (< 1024px or resolved Mobile Phone, above MobileBottomNav) */}
      {!isDesktopOnly && (
        <div
          className={`no-print fixed inset-x-0 bottom-[72px] z-30 border-t border-[#0B3D24]/10 bg-[#FAF6EF]/95 px-4 py-2.5 backdrop-blur-md pb-safe ${mobileVis}`}
        >
          <div className="mx-auto max-w-[480px]">
            {cookieBanner}
            <button
              type="button"
              onClick={onRunAnalysis}
              className={`stitch-cta-shadow flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-2.5 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              }`}
            >
              <span>{t(UI_STRINGS.runAnalysisCta, locale)}</span>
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