import type { ReactNode } from "react";
import { CHECKLISTS, SERVICE_LIST } from "@/lib/checklists";
import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import { UI_STRINGS, isRtlLocale, t } from "@/lib/i18n";
import { getDocumentCounts } from "@/lib/intake";
import type { Locale, ServiceChecklist, ServiceId } from "@/lib/types";
import { matchServiceVoice } from "@/lib/voiceMatch";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { DostAvatar } from "./DostAvatar";
import { DomicileDocIcon, FamilyCertIcon, IdCardIcon } from "./Icons";
import { VerificationBadge } from "./VerificationBadge";
import { VoiceChoiceControl } from "./VoiceChoiceControl";

interface HomeScreenProps {
  readonly locale: Locale;
  readonly selectedServiceId: ServiceId;
  readonly onSelectService: (serviceId: ServiceId) => void;
  readonly onStartIntake: (serviceId: ServiceId) => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

export function HomeScreen({
  locale,
  selectedServiceId,
  onSelectService,
  onStartIntake,
  cookieBanner,
  deviceMode,
}: HomeScreenProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const arrow = rtl ? "←" : "→";
  const selectedService =
    SERVICE_LIST.find((s) => s.id === selectedServiceId) ?? SERVICE_LIST[0];
  const selectedCounts = getDocumentCounts(selectedService.id);
  const { isMobileOnly, isDesktopOnly, mobileVis, desktopVis, mainContainerClass } =
    getDeviceLayoutClasses(deviceMode);

  const hubGridClass = isMobileOnly
    ? "grid grid-cols-1 gap-4"
    : isDesktopOnly
      ? "grid grid-cols-12 items-start gap-7"
      : "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-7";

  const servicesColClass = isMobileOnly
    ? "flex flex-col gap-3"
    : isDesktopOnly
      ? "col-span-8 flex flex-col gap-4"
      : "flex flex-col gap-3 lg:col-span-8 lg:gap-4";

  return (
    <div className="flex flex-1 flex-col">
      <main className={mainContainerClass}>
        {/* Mobile Top Greeting (< 1024px or resolved Mobile Phone): Stitch Dost Bubble + Voice CTA */}
        {!isDesktopOnly && (
          <section
            className={`stitch-card flex flex-col gap-3.5 border border-[#0B3D24]/10 bg-[#DFF5EA] p-4 ${mobileVis}`}
          >
            <div className="flex items-center gap-3.5">
              <DostAvatar className="h-14 w-14 shrink-0" />
              <div className="min-w-0 flex-1 rounded-2xl bg-white p-3.5 text-[#0B3D24] shadow-2xs ltr:rounded-tl-sm rtl:rounded-tr-sm">
                <p
                  className={`font-bold text-[#0B3D24] ${
                    isUr ? "urdu-body text-sm" : "font-sans text-sm"
                  }`}
                >
                  {t(UI_STRINGS.dostHomeGreetingTitle, locale)}
                </p>
                <p
                  className={`mt-0.5 text-[#0B3D24]/90 ${
                    isUr ? "urdu-reading text-sm" : "font-sans text-xs sm:text-sm"
                  }`}
                >
                  {t(UI_STRINGS.dostHomeGreetingBody, locale)}
                </p>
              </div>
            </div>

            <VoiceChoiceControl<ServiceId>
              locale={locale}
              variant="primary"
              ariaLabel={`${t(UI_STRINGS.sectionChooseService, locale)} — ${t(
                UI_STRINGS.voiceMicButtonLabel,
                locale
              )}`}
              matcher={matchServiceVoice}
              getOptionLabel={(serviceId) =>
                t(CHECKLISTS[serviceId].title, locale)
              }
              onConfirmChoice={(serviceId) => {
                onSelectService(serviceId);
                onStartIntake(serviceId);
              }}
              showUnsupportedNote={true}
            />
          </section>
        )}

        {/* Desktop Widescreen Hero Banner (>= 1024px or resolved Desktop) */}
        {!isMobileOnly && (
          <section
            className={`relative overflow-hidden rounded-[24px] bg-gradient-to-bl from-[#002613] via-[#0B3D24] to-[#0D7A6F] p-8 text-[#FAF6EF] shadow-xl ${desktopVis}`}
          >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#DFF5EA]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#0D7A6F]/30 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-12 items-center gap-8">
            <div className="col-span-7 flex flex-col gap-5">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DFF5EA]" />
                <span
                  className={`text-xs font-bold text-[#DFF5EA] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.punjabOnlyBadge, locale)} —{" "}
                  {t(UI_STRINGS.appName, locale)}
                </span>
              </div>

              <h2
                className={`font-bold text-[#FAF6EF] ${
                  isUr
                    ? "urdu-heading text-3xl leading-relaxed"
                    : "font-sans text-3xl tracking-tight"
                }`}
              >
                {t(UI_STRINGS.positioningLine, locale)}
              </h2>

              <div className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <DostAvatar className="h-14 w-14 border-white/25" />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-bold text-[#DFF5EA] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(UI_STRINGS.dostHomeGreetingTitle, locale)}
                  </p>
                  <p
                    className={`mt-1 text-[#FAF6EF]/95 ${
                      isUr ? "urdu-reading text-base" : "font-sans text-sm"
                    }`}
                  >
                    {t(UI_STRINGS.dostHomeGreetingBody, locale)}
                  </p>
                </div>
              </div>

              <div className="text-[#0B3D24]">
                <VoiceChoiceControl<ServiceId>
                  locale={locale}
                  variant="secondary"
                  ariaLabel={`${t(UI_STRINGS.sectionChooseService, locale)} — ${t(
                    UI_STRINGS.voiceMicButtonLabel,
                    locale
                  )}`}
                  matcher={matchServiceVoice}
                  getOptionLabel={(serviceId) =>
                    t(CHECKLISTS[serviceId].title, locale)
                  }
                  onConfirmChoice={(serviceId) => {
                    onSelectService(serviceId);
                    onStartIntake(serviceId);
                  }}
                  showUnsupportedNote={true}
                />
              </div>
            </div>

            {/* Selected Service Spotlight Card */}
            <div className="col-span-5">
              <div className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/12 p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full bg-[#DFF5EA] px-3 py-1 text-xs font-extrabold text-[#0B3D24] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(UI_STRINGS.selectedCardPill, locale)}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-[#FAF6EF]">
                    {renderServiceIcon(selectedService.id)}
                  </div>
                </div>

                <div>
                  <h3
                    className={`font-bold text-[#FAF6EF] ${
                      isUr
                        ? "urdu-heading text-2xl"
                        : "font-sans text-xl tracking-tight"
                    }`}
                  >
                    {t(selectedService.title, locale)}
                  </h3>
                  <p
                    className={`mt-1 text-sm text-[#DFF5EA]/90 ${
                      isUr ? "urdu-reading" : "font-sans"
                    }`}
                  >
                    {t(selectedService.subtitle, locale)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-white/15 px-3 py-1.5 text-[#FAF6EF]">
                    {t(UI_STRINGS.verifiedDocsCountLabel, locale)}:{" "}
                    <strong className="latin-num">
                      {selectedCounts.verifiedRequired}
                    </strong>
                  </span>
                  {selectedCounts.reported > 0 && (
                    <span className="rounded-lg bg-white/15 px-3 py-1.5 text-[#DFF5EA]">
                      {t(UI_STRINGS.reportedDocsNoteLabel, locale)}:{" "}
                      <strong className="latin-num">
                        {selectedCounts.reported}
                      </strong>
                    </span>
                  )}
                  {selectedCounts.unverified > 0 && (
                    <span className="rounded-lg bg-white/15 px-3 py-1.5 text-[#DFF5EA]">
                      {t(UI_STRINGS.unverifiedDocsNoteLabel, locale)}:{" "}
                      <strong className="latin-num">
                        {selectedCounts.unverified}
                      </strong>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartIntake(selectedService.id)}
                  className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl bg-white px-5 py-3 text-start font-bold text-[#0B3D24] shadow-md transition hover:bg-[#DFF5EA] active:scale-[0.99] ${
                    isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                  }`}
                >
                  <span>
                    {t(UI_STRINGS.homeStickyCtaPrefix, locale)}{" "}
                    {t(selectedService.title, locale)}
                  </span>
                  <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                    {arrow}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Responsive Content Area: Compact Cards on Phone / 8+4 Col Hub on Desktop */}
        <div className={hubGridClass}>
          <section
            aria-labelledby="services-heading"
            className={servicesColClass}
          >
            <h2
              id="services-heading"
              className={`font-bold text-[#0B3D24] ${
                isUr
                  ? isDesktopOnly
                    ? "urdu-heading text-2xl"
                    : "urdu-heading text-lg sm:text-xl lg:text-2xl"
                  : isDesktopOnly
                    ? "font-sans text-xl"
                    : "font-sans text-base sm:text-lg lg:text-xl"
              }`}
            >
              {t(UI_STRINGS.sectionChooseService, locale)}
            </h2>

            {/* Mobile Compact Stitch Service Cards (< 1024px or resolved Mobile Phone) */}
            {!isDesktopOnly && (
              <div className={`flex flex-col gap-3 ${mobileVis}`}>
                {SERVICE_LIST.map((service) => (
                  <MobileServiceCard
                    key={service.id}
                    service={service}
                    locale={locale}
                    isSelected={service.id === selectedServiceId}
                    onSelect={() => onSelectService(service.id)}
                    onStart={() => onStartIntake(service.id)}
                  />
                ))}
              </div>
            )}

            {/* Desktop Detailed Service Cards (>= 1024px or resolved Desktop) */}
            {!isMobileOnly && (
              <div
                className={
                  isDesktopOnly
                    ? "flex flex-col gap-4"
                    : "hidden flex-col gap-4 lg:flex"
                }
              >
                {SERVICE_LIST.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    locale={locale}
                    isSelected={service.id === selectedServiceId}
                    onSelect={() => onSelectService(service.id)}
                    onStart={() => onStartIntake(service.id)}
                  />
                ))}
              </div>
            )}

            <p
              className={`mt-1 text-center text-xs text-[#0B3D24]/70 ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              {t(UI_STRINGS.homeSourceStrip, locale)}
            </p>

            {/* Mobile Disclaimer placed cleanly under the 3 service cards + source strip */}
            {!isDesktopOnly && (
              <div className={mobileVis}>
                <DisclaimerBanner locale={locale} />
              </div>
            )}
          </section>

          {/* Desktop Companion Sidebar (>= 1024px or resolved Desktop) */}
          {!isMobileOnly && (
            <aside
              className={
                isDesktopOnly
                  ? "sticky top-28 col-span-4 flex flex-col gap-5"
                  : "hidden lg:sticky lg:top-28 lg:col-span-4 lg:flex lg:flex-col lg:gap-5"
              }
            >
            <DisclaimerBanner locale={locale} />

            <div className="stitch-card border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 text-[#0B3D24]">
              <p
                className={`text-sm font-bold ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.localStatePrivacyNote, locale)}
              </p>
            </div>

            <div className="stitch-card flex flex-col gap-3 border border-[#0B3D24]/12 bg-white/95 p-5 text-[#0B3D24]">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold uppercase tracking-wide text-[#0D7A6F] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.selectedCardPill, locale)}
                </span>
                <VerificationBadge
                  status={selectedService.office.verificationStatus}
                  locale={locale}
                />
              </div>

              <h3
                className={`font-bold text-[#0B3D24] ${
                  isUr ? "urdu-heading text-xl" : "font-sans text-lg"
                }`}
              >
                {t(selectedService.title, locale)}
              </h3>

              <div className="rounded-xl bg-[#FAF6EF] px-3.5 py-2.5 text-xs sm:text-sm">
                <span
                  className={`font-bold text-[#0B3D24] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.packetOfficeHeading, locale)}:{" "}
                </span>
                <span
                  className={`font-medium text-[#0B3D24]/90 ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(selectedService.office.value, locale)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B3D24]/12 bg-[#DFF5EA]/85 px-3.5 py-2.5">
                <div className="min-w-0 flex-1 text-xs sm:text-sm">
                  <span
                    className={`font-bold text-[#0B3D24] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(UI_STRINGS.processingDaysHeading, locale)}:{" "}
                  </span>
                  <span
                    className={`font-medium text-[#0B3D24] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    {t(selectedService.processingDays.value, locale)}
                  </span>
                </div>
                <VerificationBadge
                  status={selectedService.processingDays.verificationStatus}
                  locale={locale}
                />
              </div>

              <button
                type="button"
                onClick={() => onStartIntake(selectedService.id)}
                className={`stitch-cta-shadow mt-1 flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl bg-[#0B3D24] px-4 py-2.5 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] ${
                  isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                }`}
              >
                <span>{t(UI_STRINGS.selectServiceCardButton, locale)}</span>
                <span aria-hidden="true" className="latin-num text-lg font-extrabold">
                  {arrow}
                </span>
              </button>
            </div>
          </aside>
          )}
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA Dock (< 1024px or resolved Mobile Phone, above MobileBottomNav) */}
      {!isDesktopOnly && (
        <div
          className={`no-print fixed inset-x-0 bottom-[72px] z-30 border-t border-[#0B3D24]/10 bg-[#FAF6EF]/95 px-4 py-2.5 backdrop-blur-md pb-safe ${mobileVis}`}
        >
          <div className="mx-auto max-w-[480px]">
            {cookieBanner}
            <button
              type="button"
              onClick={() => onStartIntake(selectedService.id)}
              className={`stitch-cta-shadow flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-2.5 text-start font-bold text-[#FAF6EF] transition hover:bg-[#0E5233] active:scale-[0.99] ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              }`}
            >
              <span>
                {t(UI_STRINGS.homeStickyCtaPrefix, locale)}{" "}
                {t(selectedService.title, locale)}
              </span>
              <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                {arrow}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface ServiceCardProps {
  readonly service: ServiceChecklist;
  readonly locale: Locale;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
  readonly onStart: () => void;
}

function renderServiceIcon(serviceId: ServiceId) {
  switch (serviceId) {
    case "punjab-domicile":
      return <DomicileDocIcon className="h-6 w-6" />;
    case "first-cnic-18":
      return <IdCardIcon className="h-6 w-6" />;
    case "birth-cert-bform":
      return <FamilyCertIcon className="h-6 w-6" />;
  }
}

function getCompactMobileFeeText(
  service: ServiceChecklist,
  locale: Locale
): string {
  if (service.id === "punjab-domicile") {
    return `${t(service.fees[1].amountDisplay, locale)} + ${t(
      service.fees[0].amountDisplay,
      locale
    )}`;
  }
  if (service.id === "first-cnic-18") {
    return `${t(service.fees[0].amountDisplay, locale)} / ${t(
      service.fees[3].amountDisplay,
      locale
    )}`;
  }
  return t(service.fees[0].amountDisplay, locale);
}

function MobileServiceCard({
  service,
  locale,
  isSelected,
  onSelect,
  onStart,
}: ServiceCardProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const arrow = rtl ? "←" : "→";
  const counts = getDocumentCounts(service.id);
  const compactFeeText = getCompactMobileFeeText(service, locale);

  return (
    <article
      onClick={() => {
        if (isSelected) {
          onStart();
        } else {
          onSelect();
        }
      }}
      className={`stitch-card flex cursor-pointer flex-col gap-3 border p-4 transition-all active:scale-[0.99] ${
        isSelected
          ? "border-2 border-[#0B3D24] bg-[#99F3E5]/45 shadow-[0_10px_24px_rgba(11,61,36,0.14)]"
          : "border-[#0B3D24]/10 bg-[#DFF5EA]"
      }`}
    >
      {/* Row 1: 48x48 Icon + Title + Concise Subtitle + Selection / Open CTA */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B3D24] shadow-xs">
            {renderServiceIcon(service.id)}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-bold text-[#0B3D24] ${
                isUr ? "urdu-body text-lg leading-snug" : "font-sans text-base"
              }`}
            >
              {t(service.title, locale)}
            </h3>
            <p
              className={`mt-0.5 line-clamp-2 text-[#0B3D24]/80 ${
                isUr ? "urdu-reading text-xs sm:text-sm" : "font-sans text-xs sm:text-sm"
              }`}
            >
              {t(service.subtitle, locale)}
            </p>
          </div>
        </div>

        {isSelected ? (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0B3D24] px-2.5 py-1 text-[11px] font-bold text-[#FAF6EF] shadow-xs ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            <span aria-hidden="true" className="latin-num">
              ✓
            </span>
            <span>{t(UI_STRINGS.selectedCardPill, locale)}</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
            aria-label={`${t(UI_STRINGS.selectServiceCardButton, locale)} — ${t(
              service.title,
              locale
            )}`}
            className="latin-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/85 text-sm font-extrabold text-[#0B3D24] shadow-xs transition hover:bg-[#0B3D24] hover:text-[#FAF6EF]"
          >
            {arrow}
          </button>
        )}
      </div>

      {/* Row 2: Honest Separate Status Pills + Tabular Primary Fee Headline */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {counts.verifiedRequired > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-full bg-[#0B3D24] px-2.5 py-1 text-xs font-bold text-[#FAF6EF] ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              <span aria-hidden="true" className="latin-num">
                ✓ {counts.verifiedRequired}
              </span>
              <span>{t(UI_STRINGS.badgeVerified, locale)}</span>
            </span>
          )}
          {counts.reported > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border border-[#0D7A6F] bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0B3D24] ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              <span aria-hidden="true" className="latin-num">
                ℹ {counts.reported}
              </span>
              <span>{t(UI_STRINGS.badgeReported, locale)}</span>
            </span>
          )}
          {counts.unverified > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border border-[#0B3D24]/30 bg-[#FAF6EF] px-2.5 py-1 text-xs font-bold text-[#0B3D24] ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              <span aria-hidden="true" className="latin-num">
                ? {counts.unverified}
              </span>
              <span>{t(UI_STRINGS.badgeUnverified, locale)}</span>
            </span>
          )}
        </div>

        <span
          className={`tabular-nums font-black text-[#0B3D24] ${
            isUr ? "urdu-body text-sm sm:text-base" : "latin-num text-sm sm:text-base"
          }`}
        >
          {compactFeeText}
        </span>
      </div>

      {/* Quiet Borderless Expandable Itemized Fees, Processing Days & Stages */}
      <details
        onClick={(e) => e.stopPropagation()}
        className="pt-0.5 text-[#0B3D24]"
      >
        <summary
          className={`flex cursor-pointer list-none items-center justify-between border-t border-[#0B3D24]/10 pt-2 text-xs font-bold text-[#0B3D24]/85 ${
            isUr ? "urdu-body" : "font-sans"
          }`}
        >
          <span>{t(UI_STRINGS.mobileDetailsToggle, locale)}</span>
          <span
            aria-hidden="true"
            className="latin-num inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-xs font-extrabold text-[#0B3D24]"
          >
            +
          </span>
        </summary>

        <div className="mt-2.5 flex flex-col gap-2.5 rounded-xl border border-[#0B3D24]/12 bg-white/90 p-3">
          {service.stages && service.stages.length > 0 && (
            <div className="rounded-xl bg-[#FAF6EF] p-2.5">
              <p
                className={`text-[11px] font-bold text-[#0B3D24] ${
                  isUr ? "urdu-body" : "font-sans uppercase tracking-wide"
                }`}
              >
                {t(UI_STRINGS.bcFixedOrderHeading, locale)}
              </p>
              <div className="mt-1 flex flex-col gap-1">
                {service.stages.map((stage, stageIdx) => (
                  <div key={stage.id} className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-semibold text-[#0B3D24] ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(stage.title, locale)}
                    </span>
                    {stageIdx < (service.stages?.length ?? 0) - 1 && (
                      <span aria-hidden="true" className="latin-num text-[#0D7A6F]">
                        {arrow}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <ul className="divide-y divide-[#0B3D24]/10">
            {service.fees.map((fee) => (
              <li
                key={fee.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-semibold text-[#0B3D24]/90 ${
                      isUr ? "urdu-body text-xs" : "font-sans text-xs"
                    }`}
                  >
                    {t(fee.label, locale)}
                  </p>
                  <p
                    className={`mt-0.5 tabular-nums font-black text-[#0B3D24] ${
                      isUr ? "urdu-body text-base" : "latin-num text-base"
                    }`}
                  >
                    {t(fee.amountDisplay, locale)}
                  </p>
                  {fee.breakdown && (
                    <p
                      className={`mt-0.5 text-[11px] text-[#0B3D24]/80 ${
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

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B3D24]/12 bg-[#DFF5EA]/85 px-3 py-2">
            <div className="min-w-0 flex-1 text-xs">
              <span
                className={`font-bold text-[#0B3D24] ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.processingDaysHeading, locale)}:{" "}
              </span>
              <span
                className={`font-medium text-[#0B3D24] ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(service.processingDays.value, locale)}
              </span>
            </div>
            <VerificationBadge
              status={service.processingDays.verificationStatus}
              locale={locale}
            />
          </div>
        </div>
      </details>
    </article>
  );
}

function ServiceCard({
  service,
  locale,
  isSelected,
  onSelect,
  onStart,
}: ServiceCardProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const arrow = rtl ? "←" : "→";
  const counts = getDocumentCounts(service.id);

  return (
    <article
      onClick={onSelect}
      className={`stitch-card flex flex-col border p-5 transition-all ${
        isSelected
          ? "border-[#0B3D24] bg-[#DFF5EA] ring-2 ring-[#0B3D24]/20 shadow-[0_10px_26px_rgba(11,61,36,0.14)]"
          : "border-[#0B3D24]/12 bg-[#DFF5EA] hover:border-[#0B3D24]/40"
      }`}
    >
      {/* Card Header with Leading 48x48 White Icon Badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B3D24] shadow-xs">
            {renderServiceIcon(service.id)}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-bold text-[#0B3D24] ${
                isUr
                  ? "urdu-heading text-xl sm:text-2xl"
                  : "font-sans text-lg sm:text-xl"
              }`}
            >
              {t(service.title, locale)}
            </h3>
            <p
              className={`mt-1 text-[#0B3D24]/85 ${
                isUr ? "urdu-reading text-sm sm:text-base" : "font-sans text-sm"
              }`}
            >
              {t(service.subtitle, locale)}
            </p>
          </div>
        </div>

        {isSelected && (
          <span
            className={`shrink-0 rounded-full bg-[#0B3D24] px-3 py-1 text-xs font-bold text-[#FAF6EF] shadow-xs ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.selectedCardPill, locale)}
          </span>
        )}
      </div>

      {/* Fixed two-stage order pill for Birth Certificate + B-Form */}
      {service.stages && service.stages.length > 0 && (
        <div className="mt-3.5 rounded-2xl border border-[#0B3D24]/10 bg-white/90 p-3.5">
          <p
            className={`text-xs font-bold text-[#0B3D24] ${
              isUr ? "urdu-body" : "font-sans uppercase tracking-wide"
            }`}
          >
            {t(UI_STRINGS.bcFixedOrderHeading, locale)}
          </p>
          <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            {service.stages.map((stage, stageIdx) => (
              <div key={stage.id} className="flex items-center gap-2">
                <span
                  className={`font-semibold text-[#0B3D24] ${
                    isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                  }`}
                >
                  {t(stage.title, locale)}
                </span>
                {stageIdx < (service.stages?.length ?? 0) - 1 && (
                  <span
                    aria-hidden="true"
                    className="latin-num font-bold text-[#0D7A6F]"
                  >
                    {arrow}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side-by-side on desktop (lg:grid-cols-2), stacked on mobile */}
      <div className="mt-3.5 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start lg:gap-3.5">
        {/* Documents Needed Count (verified / reported / unverified separately) */}
        <div className="rounded-2xl border border-[#0B3D24]/10 bg-white/90 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`font-bold text-[#0B3D24] ${
                  isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                }`}
              >
                {t(UI_STRINGS.verifiedDocsCountLabel, locale)}:
              </span>
              <span className="latin-num inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#0B3D24] px-2 text-sm font-extrabold text-[#FAF6EF]">
                {counts.verifiedRequired}
              </span>
            </div>
            <VerificationBadge status="verified" locale={locale} />
          </div>

          {counts.reported > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B3D24]/10 pt-2">
              <span
                className={`text-xs font-medium text-[#0B3D24]/85 ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.reportedDocsNoteLabel, locale)}:{" "}
                <strong className="latin-num font-bold">{counts.reported}</strong>
              </span>
              <VerificationBadge status="reported" locale={locale} />
            </div>
          )}

          {counts.unverified > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B3D24]/10 pt-2">
              <span
                className={`text-xs font-medium text-[#0B3D24]/85 ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.unverifiedDocsNoteLabel, locale)}:{" "}
                <strong className="latin-num font-bold">{counts.unverified}</strong>
              </span>
              <VerificationBadge status="unverified" locale={locale} />
            </div>
          )}
        </div>

        {/* Fee Summary + Processing Days Strip */}
        <div className="rounded-2xl border border-[#0B3D24]/10 bg-white/90 p-4">
          <p
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-body text-sm" : "font-sans text-xs uppercase tracking-wide"
            }`}
          >
            {t(UI_STRINGS.feeSummaryHeading, locale)}
          </p>
          <ul className="mt-2 divide-y divide-[#0B3D24]/10">
            {service.fees.map((fee) => (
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
                <VerificationBadge status={fee.verificationStatus} locale={locale} />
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
                {t(service.processingDays.value, locale)}
              </span>
            </div>
            <VerificationBadge
              status={service.processingDays.verificationStatus}
              locale={locale}
            />
          </div>
        </div>
      </div>

      {/* Per-card 56px Primary Action Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onStart();
        }}
        className={`mt-4 flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-[#0B3D24] px-5 py-3 text-start font-bold text-[#FAF6EF] shadow-sm transition hover:bg-[#0E5233] active:scale-[0.99] lg:w-auto lg:min-w-[260px] lg:self-end ${
          isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
        }`}
      >
        <span>{t(UI_STRINGS.selectServiceCardButton, locale)}</span>
        <span aria-hidden="true" className="latin-num text-lg font-extrabold">
          {arrow}
        </span>
      </button>
    </article>
  );
}