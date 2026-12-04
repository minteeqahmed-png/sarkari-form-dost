import { type ReactNode, useEffect, useState } from "react";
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
import { CONFIDENCE_THRESHOLD } from "@/lib/mockScanEngine";
import { sanitizeTextForCnic } from "@/lib/privacy";
import type {
  EvidenceStatus,
  Locale,
  ScanAnalysisResult,
  ServiceId,
} from "@/lib/types";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { DostBubble } from "./DostBubble";
import { VerificationBadge } from "./VerificationBadge";

interface AnalysisScreenProps {
  readonly locale: Locale;
  readonly serviceId: ServiceId;
  readonly analysisResult: ScanAnalysisResult;
  readonly manualStatusOverrides: Readonly<Record<string, EvidenceStatus>>;
  readonly manualConfirmedValues: Readonly<Record<string, string>>;
  readonly onOverrideStatus: (itemId: string, status: EvidenceStatus) => void;
  readonly onManualConfirmValue: (itemId: string, value: string) => void;
  readonly onRetakeItem: (itemIndex: number) => void;
  readonly onBackToScan: () => void;
  readonly onProceedToVerdictHandoff: () => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

const TIMELINE_STEPS = [
  UI_STRINGS.timelineStep1,
  UI_STRINGS.timelineStep2,
  UI_STRINGS.timelineStep3,
  UI_STRINGS.timelineStep4,
  UI_STRINGS.timelineStep5,
] as const;

const ALL_STATUSES: readonly EvidenceStatus[] = [
  "present",
  "missing",
  "mismatch",
  "expired",
  "unreadable",
];

export function AnalysisScreen({
  locale,
  serviceId,
  analysisResult,
  manualStatusOverrides,
  manualConfirmedValues,
  onOverrideStatus,
  onManualConfirmValue,
  onRetakeItem,
  onBackToScan,
  onProceedToVerdictHandoff,
  cookieBanner,
  deviceMode,
}: AnalysisScreenProps) {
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

  const [completedStepCount, setCompletedStepCount] = useState(1);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (completedStepCount >= TIMELINE_STEPS.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      setCompletedStepCount((prev) => Math.min(prev + 1, TIMELINE_STEPS.length));
    }, 320);
    return () => window.clearTimeout(timer);
  }, [completedStepCount]);

  const timelineDone = completedStepCount >= TIMELINE_STEPS.length;
  const checklist = CHECKLISTS[serviceId];
  const itemById = new Map(checklist.items.map((it, idx) => [it.id, { it, idx }]));

  const attentionExtractions = analysisResult.extractions.filter((ext) => {
    const effective = manualStatusOverrides[ext.itemId] ?? ext.status;
    return effective !== "present";
  });

  return (
    <div className="flex flex-1 flex-col">
      <main className={mainContainerClass}>
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToScan}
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
            <span>{t(UI_STRINGS.backToScan, locale)}</span>
          </button>

          <span
            className={`${stepBadgeClass} ${isUr ? "urdu-body" : "font-sans"}`}
          >
            {t(UI_STRINGS.analysisStepIndicator, locale)}
          </span>
        </div>

        {/* Responsive 12-Col Layout: 5-Col Sticky Timeline & Findings Sidebar + 7-Col Review List */}
        <div
          className={
            isMobileOnly
              ? "grid grid-cols-1 gap-4"
              : isDesktopOnly
                ? "grid grid-cols-12 items-start gap-7"
                : "grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-7"
          }
        >
          <div
            className={
              isMobileOnly
                ? "flex flex-col gap-4"
                : isDesktopOnly
                  ? "sticky top-28 col-span-5 flex flex-col gap-5"
                  : "flex flex-col gap-5 lg:sticky lg:top-28 lg:col-span-5"
            }
          >
            {/* Agent Working Timeline */}
            <section className="stitch-card border border-[#0B3D24]/12 bg-[#DFF5EA] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  className={`font-bold text-[#0B3D24] ${
                    isUr
                      ? "urdu-heading text-xl sm:text-2xl"
                      : "font-sans text-lg sm:text-xl"
                  }`}
                >
                  {t(UI_STRINGS.timelineHeading, locale)}
                </h2>

                {!timelineDone && (
                  <button
                    type="button"
                    onClick={() => setCompletedStepCount(TIMELINE_STEPS.length)}
                    className={`rounded-full border border-[#0B3D24]/25 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B3D24] shadow-xs ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(UI_STRINGS.skipTimelineBtn, locale)}
                  </button>
                )}
              </div>

              <ol className="mt-4 flex flex-col gap-2.5">
                {TIMELINE_STEPS.map((stepText, idx) => {
                  const stepNumber = idx + 1;
                  const done = stepNumber <= completedStepCount;
                  return (
                    <li
                      key={stepNumber}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                        done
                          ? "border-[#0B3D24]/15 bg-white text-[#0B3D24] shadow-2xs"
                          : "border-[#0B3D24]/10 bg-white/55 text-[#0B3D24]/50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`latin-num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          done
                            ? "bg-[#0B3D24] text-[#FAF6EF]"
                            : "border border-[#0B3D24]/25 text-[#0B3D24]/60"
                        }`}
                      >
                        {done ? "✓" : stepNumber}
                      </span>
                      <span
                        className={`font-semibold ${
                          isUr
                            ? "urdu-body text-sm sm:text-base"
                            : "font-sans text-sm"
                        }`}
                      >
                        {t(stepText, locale)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            {timelineDone && (
              <>
                <DostBubble
                  locale={locale}
                  heading={UI_STRINGS.dostAnalysisGreetingTitle}
                  message={UI_STRINGS.dostAnalysisGreetingBody}
                />

                {/* Cross-Check Alert Summary for Mismatches / Expired / Missing / Unreadable */}
                {attentionExtractions.length > 0 && (
                  <section className="stitch-card border border-[#0B3D24]/12 bg-white/95 p-5 shadow-[0_6px_20px_rgba(11,61,36,0.06)]">
                    <h3
                      className={`font-bold text-[#0B3D24] ${
                        isUr
                          ? "urdu-heading text-xl"
                          : "font-sans text-base sm:text-lg"
                      }`}
                    >
                      {t(UI_STRINGS.crossCheckAlertHeading, locale)} (
                      <span className="latin-num">
                        {attentionExtractions.length}
                      </span>
                      )
                    </h3>

                    <ul className="mt-3 flex flex-col gap-3">
                      {attentionExtractions.map((ext) => {
                        const effective =
                          manualStatusOverrides[ext.itemId] ?? ext.status;
                        const meta = itemById.get(ext.itemId);
                        const isMissing = effective === "missing";
                        const symbol = getStatusSymbol(effective);

                        return (
                          <li
                            key={ext.itemId}
                            className={`rounded-2xl border p-4 shadow-2xs ${
                              isMissing
                                ? "stitch-missing-accent border-[#C62828]/30 bg-[#FDECEC] text-[#8E1B1B]"
                                : "stitch-warn-accent border-[#FFB231]/55 bg-[#FFB231]/18 text-[#0B3D24]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className={`latin-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                                    isMissing
                                      ? "bg-[#C62828] text-[#FAF6EF]"
                                      : "bg-[#FFB231] text-[#0B3D24]"
                                  }`}
                                >
                                  {symbol}
                                </span>
                                <span
                                  className={`font-bold ${
                                    isUr
                                      ? "urdu-body text-sm sm:text-base"
                                      : "font-sans text-sm"
                                  }`}
                                >
                                  {meta ? t(meta.it.label, locale) : ext.itemId}
                                </span>
                              </div>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                                  isMissing
                                    ? "bg-[#C62828] text-[#FAF6EF]"
                                    : "bg-[#0B3D24] text-[#FFB231]"
                                } ${isUr ? "urdu-body" : "font-sans"}`}
                              >
                                {symbol} {getStatusLabel(effective, locale)}
                              </span>
                            </div>

                            {ext.flags.map((flag, fIdx) => (
                              <p
                                key={`${flag.code}-${fIdx}`}
                                className={`mt-2 text-xs font-medium sm:text-sm ${
                                  isUr ? "urdu-reading" : "font-sans"
                                }`}
                              >
                                {t(flag.message, locale)}
                              </p>
                            ))}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                {!isMobileOnly && (
                  <button
                    type="button"
                    onClick={onProceedToVerdictHandoff}
                    className={`stitch-cta-shadow min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-3 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${desktopFlexVis} ${
                      isUr
                        ? "urdu-body text-base sm:text-lg"
                        : "font-sans text-base"
                    }`}
                  >
                    <span>{t(UI_STRINGS.proceedToVerdictHandoffCta, locale)}</span>
                    <span
                      aria-hidden="true"
                      className="latin-num text-xl font-extrabold"
                    >
                      {forwardArrow}
                    </span>
                  </button>
                )}
              </>
            )}

            {!isMobileOnly && (
              <div className={desktopVis}>
                <DisclaimerBanner locale={locale} />
              </div>
            )}
          </div>

          {/* 7-Col Interactive Evidence Review List */}
          <div
            className={
              isMobileOnly
                ? "flex flex-col gap-4"
                : isDesktopOnly
                  ? "col-span-7 flex flex-col gap-4"
                  : "flex flex-col gap-4 lg:col-span-7"
            }
          >
            {timelineDone && (
              <section className="flex flex-col gap-4">
                <h3
                  className={`font-bold text-[#0B3D24] ${
                    isUr
                      ? "urdu-heading text-xl sm:text-2xl"
                      : "font-sans text-lg sm:text-xl"
                  }`}
                >
                  {t(UI_STRINGS.reviewListHeading, locale)}
                </h3>

                {analysisResult.extractions.map((ext) => {
                  const meta = itemById.get(ext.itemId);
                  if (!meta) return null;

                  const overridden = manualStatusOverrides[ext.itemId];
                  const effectiveStatus = overridden ?? ext.status;
                  const symbol = getStatusSymbol(effectiveStatus);
                  const confirmedText = manualConfirmedValues[ext.itemId];
                  const isLowConfidence =
                    ext.status === "unreadable" ||
                    ext.confidence < CONFIDENCE_THRESHOLD;

                  const cardSurface = getStatusSurfaceClass(effectiveStatus);
                  const iconCircleClass =
                    effectiveStatus === "present"
                      ? "bg-[#0B3D24] text-[#FAF6EF]"
                      : effectiveStatus === "missing"
                        ? "bg-[#C62828] text-[#FAF6EF]"
                        : "bg-[#FFB231] text-[#0B3D24]";

                  return (
                    <article
                      key={ext.itemId}
                      className={`stitch-card p-5 ${cardSurface}`}
                    >
                      {/* Header */}
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`latin-num mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold shadow-2xs ${iconCircleClass}`}
                          >
                            {symbol}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <VerificationBadge
                                status={meta.it.verificationStatus}
                                locale={locale}
                              />
                              {ext.isSample && (
                                <span
                                  className={`rounded-full bg-[#0B3D24] px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[#FAF6EF] ${
                                    isUr ? "urdu-body" : "font-sans"
                                  }`}
                                >
                                  {t(UI_STRINGS.sampleShortTag, locale)}
                                </span>
                              )}
                              {overridden && (
                                <span
                                  className={`rounded-full border border-[#0B3D24]/30 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0B3D24] ${
                                    isUr ? "urdu-body" : "font-sans"
                                  }`}
                                >
                                  {t(
                                    UI_STRINGS.manualOverrideAppliedBadge,
                                    locale
                                  )}
                                </span>
                              )}
                            </div>

                            <h4
                              className={`mt-2 font-bold text-[#0B3D24] ${
                                isUr
                                  ? "urdu-heading text-lg sm:text-xl"
                                  : "font-sans text-base sm:text-lg"
                              }`}
                            >
                              {t(meta.it.label, locale)}
                            </h4>
                          </div>
                        </div>

                        {/* Symbol + Label Status Pill (never colour alone) */}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold sm:text-sm ${getStatusPillClass(
                            effectiveStatus
                          )} ${isUr ? "urdu-body" : "font-sans"}`}
                        >
                          <span aria-hidden="true" className="latin-num">
                            {symbol}
                          </span>
                          <span>{getStatusLabel(effectiveStatus, locale)}</span>
                        </span>
                      </div>

                      {/* Extracted Fields */}
                      {ext.inputKind !== "missing_declared" && (
                        <dl className="mt-3.5 grid grid-cols-1 gap-2 rounded-xl border border-[#0B3D24]/12 bg-white/95 p-3.5 text-xs text-[#0B3D24] sm:grid-cols-2 sm:text-sm">
                          <div>
                            <dt className="font-semibold opacity-75">
                              {t(UI_STRINGS.fieldDocumentType, locale)}
                            </dt>
                            <dd className="font-bold">
                              {t(ext.documentType, locale)}
                            </dd>
                          </div>

                          <div>
                            <dt className="font-semibold opacity-75">
                              {t(UI_STRINGS.fieldConfidence, locale)}
                            </dt>
                            <dd className="latin-num font-bold">
                              {Math.round(ext.confidence * 100)}%
                            </dd>
                          </div>

                          {(ext.extractedName || confirmedText) && (
                            <div>
                              <dt className="font-semibold opacity-75">
                                {t(UI_STRINGS.fieldExtractedName, locale)}
                              </dt>
                              <dd className="font-bold">
                                {confirmedText ?? ext.extractedName}
                              </dd>
                            </div>
                          )}

                          {ext.guardianName && (
                            <div>
                              <dt className="font-semibold opacity-75">
                                {t(UI_STRINGS.fieldGuardianName, locale)}
                              </dt>
                              <dd className="font-bold">{ext.guardianName}</dd>
                            </div>
                          )}

                          {ext.maskedCnic && (
                            <div>
                              <dt className="font-semibold opacity-75">
                                {t(UI_STRINGS.fieldMaskedCnic, locale)}
                              </dt>
                              <dd className="latin-num font-bold">
                                {ext.maskedCnic}
                              </dd>
                            </div>
                          )}

                          {ext.expiryDate && (
                            <div>
                              <dt className="font-semibold opacity-75">
                                {t(UI_STRINGS.fieldExpiryDate, locale)}
                              </dt>
                              <dd className="latin-num font-bold">
                                {ext.expiryDate}
                              </dd>
                            </div>
                          )}
                        </dl>
                      )}

                      {/* Flags */}
                      {ext.flags.length > 0 && (
                        <div className="mt-3 flex flex-col gap-1.5">
                          {ext.flags.map((flag, fIdx) => (
                            <p
                              key={`${flag.code}-${fIdx}`}
                              className={`text-xs font-semibold text-[#0B3D24] sm:text-sm ${
                                isUr ? "urdu-reading" : "font-sans"
                              }`}
                            >
                              {t(flag.message, locale)}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Low-Confidence / Unreadable Guardrail: Re-take OR Manual Confirm */}
                      {isLowConfidence && (
                        <div className="mt-4 rounded-xl border border-[#0B3D24]/20 bg-white/95 p-3.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => onRetakeItem(meta.idx)}
                            className={`min-h-[54px] w-full rounded-xl bg-[#0B3D24] px-4 py-2.5 font-bold text-[#FAF6EF] shadow-xs transition hover:bg-[#0E5233] ${
                              isUr
                                ? "urdu-body text-sm sm:text-base"
                                : "font-sans text-sm"
                            }`}
                          >
                            {t(UI_STRINGS.retakePhotoBtn, locale)}
                          </button>

                          <label
                            htmlFor={`confirm-${ext.itemId}`}
                            className={`mt-3 block text-xs font-bold text-[#0B3D24] ${
                              isUr ? "urdu-body" : "font-sans"
                            }`}
                          >
                            {t(UI_STRINGS.manualConfirmLabel, locale)}
                          </label>
                          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                            <input
                              id={`confirm-${ext.itemId}`}
                              type="text"
                              value={draftValues[ext.itemId] ?? ""}
                              onChange={(e) =>
                                setDraftValues((prev) => ({
                                  ...prev,
                                  [ext.itemId]: sanitizeTextForCnic(
                                    e.target.value
                                  ),
                                }))
                              }
                              className="min-h-[52px] flex-1 rounded-xl border border-[#0B3D24]/25 bg-white px-3.5 py-2 text-sm text-[#0B3D24] focus:border-[#0B3D24] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const cleaned = sanitizeTextForCnic(
                                  (draftValues[ext.itemId] ?? "").trim()
                                );
                                if (cleaned) {
                                  onManualConfirmValue(ext.itemId, cleaned);
                                }
                                onOverrideStatus(ext.itemId, "present");
                              }}
                              className={`min-h-[52px] rounded-xl border border-[#0B3D24]/25 bg-[#DFF5EA] px-4 py-2 font-bold text-[#0B3D24] transition hover:bg-[#0B3D24] hover:text-[#FAF6EF] ${
                                isUr
                                  ? "urdu-body text-sm"
                                  : "font-sans text-xs sm:text-sm"
                              }`}
                            >
                              {t(UI_STRINGS.manualConfirmBtn, locale)}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Manual Status Override Selector (available on every item) */}
                      <div className="mt-4 border-t border-[#0B3D24]/12 pt-3">
                        <label
                          htmlFor={`status-${ext.itemId}`}
                          className={`block text-xs font-bold text-[#0B3D24] sm:text-sm ${
                            isUr ? "urdu-body" : "font-sans"
                          }`}
                        >
                          {t(UI_STRINGS.manualStatusSelectLabel, locale)}
                        </label>
                        <select
                          id={`status-${ext.itemId}`}
                          value={effectiveStatus}
                          onChange={(e) =>
                            onOverrideStatus(
                              ext.itemId,
                              e.target.value as EvidenceStatus
                            )
                          }
                          className={`mt-1.5 min-h-[52px] w-full rounded-xl border border-[#0B3D24]/25 bg-white/95 px-3.5 py-2 font-bold text-[#0B3D24] shadow-2xs focus:border-[#0B3D24] focus:outline-none ${
                            isUr
                              ? "urdu-body text-sm sm:text-base"
                              : "font-sans text-sm"
                          }`}
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {getStatusSymbol(st)} {getStatusLabel(st, locale)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {!isDesktopOnly && (
              <div className={mobileVis}>
                <DisclaimerBanner locale={locale} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA -> Step 4 Verdict Handoff (< 1024px or resolved Mobile Phone) */}
      {!isDesktopOnly && (
        <div
          className={`no-print fixed inset-x-0 bottom-[72px] z-30 border-t border-[#0B3D24]/10 bg-[#FAF6EF]/95 px-4 py-2.5 backdrop-blur-md pb-safe ${mobileVis}`}
        >
          <div className="mx-auto max-w-[480px]">
            {cookieBanner}
            <button
              type="button"
              disabled={!timelineDone}
              onClick={onProceedToVerdictHandoff}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl px-5 py-2.5 text-start font-bold transition ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              } ${
                timelineDone
                  ? "stitch-cta-shadow bg-[#0B3D24] text-[#FAF6EF] hover:bg-[#0E5233] active:scale-[0.99]"
                  : "cursor-not-allowed bg-[#0B3D24]/20 text-[#0B3D24]/55"
              }`}
            >
              <span>{t(UI_STRINGS.proceedToVerdictHandoffCta, locale)}</span>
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