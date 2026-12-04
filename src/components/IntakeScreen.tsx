import { type ReactNode, useMemo, useState } from "react";
import { CHECKLISTS } from "@/lib/checklists";
import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import { UI_STRINGS, isRtlLocale, t } from "@/lib/i18n";
import {
  getCnicFeesByCardType,
  getDocumentCounts,
  isIntakeComplete,
} from "@/lib/intake";
import { PUNJAB_DISTRICTS } from "@/lib/punjabDistricts";
import type {
  ApplicantRelation,
  CnicCardType,
  IntakeStateByService,
  Locale,
  ServiceId,
  YesNoAnswer,
} from "@/lib/types";
import {
  matchCardTypeVoice,
  matchRelationVoice,
  matchStageVoice,
  matchYesNoVoice,
} from "@/lib/voiceMatch";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { DostBubble } from "./DostBubble";
import { VerificationBadge } from "./VerificationBadge";
import { VoiceChoiceControl } from "./VoiceChoiceControl";

interface IntakeScreenProps {
  readonly locale: Locale;
  readonly serviceId: ServiceId;
  readonly intakeState: IntakeStateByService;
  readonly onUpdateDomicile: (
    patch: Partial<IntakeStateByService["punjab-domicile"]>
  ) => void;
  readonly onUpdateFirstCnic: (
    patch: Partial<IntakeStateByService["first-cnic-18"]>
  ) => void;
  readonly onUpdateBirthBForm: (
    patch: Partial<IntakeStateByService["birth-cert-bform"]>
  ) => void;
  readonly onBackToHome: () => void;
  readonly onContinueToScan: () => void;
  readonly cookieBanner?: ReactNode;
  readonly deviceMode?: DeviceMode | null;
}

const POPULAR_DISTRICT_IDS = [
  "lahore",
  "rawalpindi",
  "faisalabad",
  "multan",
  "gujranwala",
  "sialkot",
] as const;

export function IntakeScreen({
  locale,
  serviceId,
  intakeState,
  onUpdateDomicile,
  onUpdateFirstCnic,
  onUpdateBirthBForm,
  onBackToHome,
  onContinueToScan,
  cookieBanner,
  deviceMode,
}: IntakeScreenProps) {
  const isUr = locale === "ur";
  const rtl = isRtlLocale(locale);
  const forwardArrow = rtl ? "←" : "→";
  const backArrow = rtl ? "→" : "←";

  const {
    isMobileOnly,
    isDesktopOnly,
    mobileVis,
    desktopFlexVis,
    mainContainerClass,
    topBarBtnClass,
    stepBadgeClass,
  } = getDeviceLayoutClasses(deviceMode);

  const service = CHECKLISTS[serviceId];
  const counts = getDocumentCounts(serviceId);
  const complete = isIntakeComplete(serviceId, intakeState);

  const [districtFilter, setDistrictFilter] = useState("");

  const filteredDistricts = useMemo(() => {
    const query = districtFilter.trim().toLowerCase();
    if (!query) {
      return PUNJAB_DISTRICTS;
    }
    return PUNJAB_DISTRICTS.filter(
      (d) =>
        d.name.en.toLowerCase().includes(query) ||
        d.name.romanUr.toLowerCase().includes(query) ||
        d.name.ur.includes(districtFilter.trim())
    );
  }, [districtFilter]);

  return (
    <div className="flex flex-1 flex-col">
      <main className={mainContainerClass}>
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToHome}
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
            <span>{t(UI_STRINGS.backToHome, locale)}</span>
          </button>

          <span
            className={`${stepBadgeClass} ${isUr ? "urdu-body" : "font-sans"}`}
          >
            {t(UI_STRINGS.intakeStepIndicator, locale)}
          </span>
        </div>

        {/* Responsive 12-Col Workspace (Mobile single column -> Desktop 7-col Form + 5-col Sticky Info) */}
        <div
          className={
            isMobileOnly
              ? "grid grid-cols-1 gap-4"
              : isDesktopOnly
                ? "grid grid-cols-12 items-start gap-7"
                : "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-7"
          }
        >
          {/* Selected Service Banner & Dost Guidance (Compact on Phone, 5-Col Sticky End Column on Desktop) */}
          <div
            className={
              isMobileOnly
                ? "order-1 flex flex-col gap-4"
                : isDesktopOnly
                  ? "sticky top-28 order-2 col-span-5 flex flex-col gap-5"
                  : "order-1 flex flex-col gap-4 lg:sticky lg:top-28 lg:order-2 lg:col-span-5 lg:gap-5"
            }
          >
            <section className="rounded-[20px] bg-gradient-to-bl from-[#0B3D24] to-[#0D7A6F] p-4 text-[#FAF6EF] shadow-md lg:p-5">
              <h2
                className={`font-bold ${
                  isUr
                    ? "urdu-heading text-xl sm:text-2xl lg:text-3xl"
                    : "font-sans text-lg sm:text-xl lg:text-2xl"
                }`}
              >
                {t(service.title, locale)}
              </h2>
              <p
                className={`mt-1 text-xs text-[#DFF5EA] sm:text-sm ${
                  isUr ? "urdu-reading" : "font-sans"
                }`}
              >
                {t(service.subtitle, locale)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-2xl bg-white/95 px-3 py-2 text-[#0B3D24] shadow-xs lg:mt-3 lg:gap-2 lg:px-3.5 lg:py-2.5">
                <span
                  className={`text-xs font-bold sm:text-sm ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.verifiedDocsCountLabel, locale)}:{" "}
                  <strong className="latin-num">{counts.verifiedRequired}</strong>
                </span>
                <VerificationBadge status="verified" locale={locale} />
                {counts.reported > 0 && (
                  <>
                    <span className="text-[#0B3D24]/30">|</span>
                    <span
                      className={`text-xs font-medium ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.reportedDocsNoteLabel, locale)}:{" "}
                      <strong className="latin-num">{counts.reported}</strong>
                    </span>
                    <VerificationBadge status="reported" locale={locale} />
                  </>
                )}
                {counts.unverified > 0 && (
                  <>
                    <span className="text-[#0B3D24]/30">|</span>
                    <span
                      className={`text-xs font-medium ${
                        isUr ? "urdu-body" : "font-sans"
                      }`}
                    >
                      {t(UI_STRINGS.unverifiedDocsNoteLabel, locale)}:{" "}
                      <strong className="latin-num">{counts.unverified}</strong>
                    </span>
                    <VerificationBadge status="unverified" locale={locale} />
                  </>
                )}
              </div>
            </section>

            <DostBubble
              locale={locale}
              compactMobile={true}
              heading={UI_STRINGS.dostIntakeGreetingTitle}
              message={UI_STRINGS.dostIntakeGreetingBody}
            />

            {!isMobileOnly && (
              <div className={`flex-col gap-4 ${desktopFlexVis}`}>
                <p
                  className={`rounded-2xl border border-[#0B3D24]/15 bg-[#DFF5EA] px-4 py-3 text-[#0B3D24] ${
                    isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                  }`}
                >
                  {t(UI_STRINGS.localStatePrivacyNote, locale)}
                </p>
                <DisclaimerBanner locale={locale} />
              </div>
            )}
          </div>

          {/* Primary Intake Questions + Desktop Submit CTA (7-Col Main Work Area on Desktop) */}
          <div
            className={
              isMobileOnly
                ? "order-2 flex flex-col gap-5"
                : isDesktopOnly
                  ? "order-1 col-span-7 flex flex-col gap-5"
                  : "order-2 flex flex-col gap-5 lg:order-1 lg:col-span-7"
            }
          >
            {serviceId === "punjab-domicile" && (
              <DomicileIntakeSection
                locale={locale}
                district={intakeState["punjab-domicile"].district}
                applicantRelation={
                  intakeState["punjab-domicile"].applicantRelation
                }
                districtFilter={districtFilter}
                filteredDistricts={filteredDistricts}
                onChangeFilter={setDistrictFilter}
                onSelectDistrict={(district) => onUpdateDomicile({ district })}
                onSelectRelation={(applicantRelation) =>
                  onUpdateDomicile({ applicantRelation })
                }
              />
            )}

            {serviceId === "first-cnic-18" && (
              <FirstCnicIntakeSection
                locale={locale}
                cardType={intakeState["first-cnic-18"].cardType}
                hasBForm={intakeState["first-cnic-18"].hasBForm}
                onSelectCardType={(cardType) => onUpdateFirstCnic({ cardType })}
                onSelectHasBForm={(hasBForm) => onUpdateFirstCnic({ hasBForm })}
              />
            )}

            {serviceId === "birth-cert-bform" && (
              <BirthCertBFormIntakeSection
                locale={locale}
                currentStage={intakeState["birth-cert-bform"].currentStage}
                onSelectStage={(currentStage) =>
                  onUpdateBirthBForm({ currentStage })
                }
              />
            )}

            {/* Desktop Inline Continue Bar (>= 1024px or resolved Desktop) */}
            {!isMobileOnly && (
              <div className={`flex-col gap-2 pt-1 ${desktopFlexVis}`}>
                {!complete && (
                  <p
                    className={`font-semibold text-[#0B3D24] ${
                      isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                    }`}
                  >
                    {t(UI_STRINGS.intakeIncompleteHint, locale)}
                  </p>
                )}
                <button
                  type="button"
                  disabled={!complete}
                  onClick={onContinueToScan}
                  className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl px-6 py-3 text-start font-bold transition ${
                    isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
                  } ${
                    complete
                      ? "stitch-cta-shadow bg-[#0B3D24] text-[#FAF6EF] hover:bg-[#0E5233] active:scale-[0.99]"
                      : "cursor-not-allowed border border-[#0B3D24]/20 bg-[#0B3D24]/12 text-[#0B3D24]/60"
                  }`}
                >
                  <span>{t(UI_STRINGS.intakeSubmitCta, locale)}</span>
                  <span aria-hidden="true" className="latin-num text-xl font-extrabold">
                    {forwardArrow}
                  </span>
                </button>
              </div>
            )}

            {/* Mobile Privacy & Disclaimer (< 1024px or resolved Mobile Phone) */}
            {!isDesktopOnly && (
              <div className={`flex flex-col gap-5 ${mobileVis}`}>
                <p
                  className={`rounded-2xl border border-[#0B3D24]/15 bg-[#DFF5EA] px-4 py-3 text-[#0B3D24] ${
                    isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                  }`}
                >
                  {t(UI_STRINGS.localStatePrivacyNote, locale)}
                </p>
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
          <div className="mx-auto flex max-w-[480px] flex-col gap-1.5">
            {cookieBanner}
            {!complete && (
              <p
                className={`text-center font-semibold text-[#0B3D24] ${
                  isUr ? "urdu-body text-xs sm:text-sm" : "font-sans text-xs"
                }`}
              >
                {t(UI_STRINGS.intakeIncompleteHint, locale)}
              </p>
            )}
            <button
              type="button"
              disabled={!complete}
              onClick={onContinueToScan}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl px-5 py-2.5 text-start font-bold transition ${
                isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
              } ${
                complete
                  ? "stitch-cta-shadow bg-[#0B3D24] text-[#FAF6EF] hover:bg-[#0E5233] active:scale-[0.99]"
                  : "cursor-not-allowed border border-[#0B3D24]/20 bg-[#0B3D24]/12 text-[#0B3D24]/60"
              }`}
            >
              <span>{t(UI_STRINGS.intakeSubmitCta, locale)}</span>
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

interface DomicileIntakeSectionProps {
  readonly locale: Locale;
  readonly district: string;
  readonly applicantRelation: ApplicantRelation | null;
  readonly districtFilter: string;
  readonly filteredDistricts: typeof PUNJAB_DISTRICTS;
  readonly onChangeFilter: (value: string) => void;
  readonly onSelectDistrict: (districtId: string) => void;
  readonly onSelectRelation: (relation: ApplicantRelation) => void;
}

function DomicileIntakeSection({
  locale,
  district,
  applicantRelation,
  districtFilter,
  filteredDistricts,
  onChangeFilter,
  onSelectDistrict,
  onSelectRelation,
}: DomicileIntakeSectionProps) {
  const isUr = locale === "ur";

  return (
    <section className="stitch-card flex flex-col gap-5 border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 lg:p-6">
      {/* Question 1: Punjab District */}
      <div>
        <label
          htmlFor="punjab-district-select"
          className={`block font-bold text-[#0B3D24] ${
            isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
          }`}
        >
          {t(UI_STRINGS.domicileDistrictLabel, locale)}
        </label>

        <input
          type="text"
          value={districtFilter}
          onChange={(e) => onChangeFilter(e.target.value)}
          placeholder={t(UI_STRINGS.domicileDistrictSearchPlaceholder, locale)}
          aria-label={t(UI_STRINGS.domicileDistrictSearchPlaceholder, locale)}
          className={`mt-2.5 min-h-[52px] w-full rounded-xl border border-[#0B3D24]/20 bg-white px-4 py-2.5 text-[#0B3D24] shadow-2xs placeholder:text-[#0B3D24]/50 focus:border-[#0B3D24] focus:outline-none ${
            isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
          }`}
        />

        <select
          id="punjab-district-select"
          value={district}
          onChange={(e) => onSelectDistrict(e.target.value)}
          className={`mt-2.5 min-h-[54px] w-full rounded-xl border border-[#0B3D24]/30 bg-white px-4 py-2.5 font-semibold text-[#0B3D24] shadow-2xs focus:border-[#0B3D24] focus:outline-none ${
            isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
          }`}
        >
          <option value="">
            {t(UI_STRINGS.domicileDistrictSelectPlaceholder, locale)}
          </option>
          {filteredDistricts.map((d) => (
            <option key={d.id} value={d.id}>
              {t(d.name, locale)}
            </option>
          ))}
        </select>

        {filteredDistricts.length === 0 && (
          <p
            className={`mt-2 text-xs font-semibold text-[#0B3D24] ${
              isUr ? "urdu-body" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.domicileDistrictNoMatch, locale)}
          </p>
        )}

        {/* Quick-select popular Punjab districts */}
        <div className="mt-3 flex flex-wrap gap-2">
          {POPULAR_DISTRICT_IDS.map((id) => {
            const item = PUNJAB_DISTRICTS.find((d) => d.id === id);
            if (!item) return null;
            const active = district === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectDistrict(item.id)}
                aria-pressed={active}
                className={`min-h-[42px] rounded-full border px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  isUr ? "urdu-body" : "font-sans"
                } ${
                  active
                    ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-xs"
                    : "border-[#0B3D24]/20 bg-white text-[#0B3D24] hover:border-[#0B3D24]"
                }`}
              >
                {t(item.name, locale)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question 2: Self or Family Member (with Voice Input) */}
      <div className="flex flex-col gap-3 border-t border-[#0B3D24]/12 pt-4">
        <p
          className={`font-bold text-[#0B3D24] ${
            isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
          }`}
        >
          {t(UI_STRINGS.domicileWhoForLabel, locale)}
        </p>

        <VoiceChoiceControl<ApplicantRelation>
          locale={locale}
          ariaLabel={`${t(UI_STRINGS.domicileWhoForLabel, locale)} — ${t(
            UI_STRINGS.voiceMicButtonLabel,
            locale
          )}`}
          matcher={matchRelationVoice}
          getOptionLabel={(val) =>
            val === "self"
              ? t(UI_STRINGS.relationSelf, locale)
              : t(UI_STRINGS.relationFamily, locale)
          }
          onConfirmChoice={onSelectRelation}
          showUnsupportedNote={true}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              { id: "self", label: UI_STRINGS.relationSelf },
              { id: "family_member", label: UI_STRINGS.relationFamily },
            ] as const
          ).map((option) => {
            const selected = applicantRelation === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectRelation(option.id)}
                aria-pressed={selected}
                className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start font-bold transition ${
                  isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                } ${
                  selected
                    ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-md"
                    : "border-[#0B3D24]/15 bg-white text-[#0B3D24] shadow-2xs hover:border-[#0B3D24]"
                }`}
              >
                <span>{t(option.label, locale)}</span>
                <span aria-hidden="true" className="latin-num text-lg font-extrabold">
                  {selected ? "✓" : "○"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface FirstCnicIntakeSectionProps {
  readonly locale: Locale;
  readonly cardType: CnicCardType | null;
  readonly hasBForm: YesNoAnswer | null;
  readonly onSelectCardType: (cardType: CnicCardType) => void;
  readonly onSelectHasBForm: (hasBForm: YesNoAnswer) => void;
}

function FirstCnicIntakeSection({
  locale,
  cardType,
  hasBForm,
  onSelectCardType,
  onSelectHasBForm,
}: FirstCnicIntakeSectionProps) {
  const isUr = locale === "ur";
  const selectedFees = cardType ? getCnicFeesByCardType(cardType) : [];

  return (
    <section className="stitch-card flex flex-col gap-5 border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 lg:p-6">
      {/* Question 1: Plain CNIC vs Smart Card (with Voice Input) */}
      <div className="flex flex-col gap-3">
        <div>
          <p
            className={`font-bold text-[#0B3D24] ${
              isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
            }`}
          >
            {t(UI_STRINGS.cnicCardTypeLabel, locale)}
          </p>
          <p
            className={`mt-1 text-xs font-semibold text-[#0B3D24]/85 sm:text-sm ${
              isUr ? "urdu-reading" : "font-sans"
            }`}
          >
            {t(UI_STRINGS.cnicCardTypeHelper, locale)}
          </p>
        </div>

        <VoiceChoiceControl<CnicCardType>
          locale={locale}
          ariaLabel={`${t(UI_STRINGS.cnicCardTypeLabel, locale)} — ${t(
            UI_STRINGS.voiceMicButtonLabel,
            locale
          )}`}
          matcher={matchCardTypeVoice}
          getOptionLabel={(val) =>
            val === "plain"
              ? t(UI_STRINGS.cnicPlainOptionTitle, locale)
              : t(UI_STRINGS.cnicSmartOptionTitle, locale)
          }
          onConfirmChoice={onSelectCardType}
          showUnsupportedNote={true}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              {
                id: "plain" as const,
                title: UI_STRINGS.cnicPlainOptionTitle,
                sub: UI_STRINGS.cnicPlainOptionSub,
              },
              {
                id: "smart" as const,
                title: UI_STRINGS.cnicSmartOptionTitle,
                sub: UI_STRINGS.cnicSmartOptionSub,
              },
            ] as const
          ).map((opt) => {
            const selected = cardType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectCardType(opt.id)}
                aria-pressed={selected}
                className={`flex min-h-[62px] flex-col justify-center rounded-2xl border px-4 py-3 text-start transition ${
                  selected
                    ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-md"
                    : "border-[#0B3D24]/15 bg-white text-[#0B3D24] shadow-2xs hover:border-[#0B3D24]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`font-bold ${
                      isUr
                        ? "urdu-body text-base"
                        : "font-sans text-sm sm:text-base"
                    }`}
                  >
                    {t(opt.title, locale)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="latin-num text-lg font-extrabold"
                  >
                    {selected ? "✓" : "○"}
                  </span>
                </div>
                <span
                  className={`mt-1 text-xs font-medium ${
                    selected ? "text-[#DFF5EA]" : "text-[#0B3D24]/80"
                  } ${isUr ? "urdu-body" : "font-sans"}`}
                >
                  {t(opt.sub, locale)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Verified fees + verified processing days for the chosen card type */}
        {cardType && (
          <div className="mt-1 rounded-2xl border border-[#0B3D24]/15 bg-white/95 p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`font-bold text-[#0B3D24] ${
                  isUr ? "urdu-body text-sm sm:text-base" : "font-sans text-sm"
                }`}
              >
                {t(UI_STRINGS.cnicVerifiedFeeTableHeading, locale)}
              </p>
              <VerificationBadge status="verified" locale={locale} />
            </div>

            <ul className="mt-3 flex flex-col gap-2">
              {selectedFees.map((fee) => (
                <li
                  key={fee.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#DFF5EA]/75 px-3.5 py-2.5"
                >
                  <span
                    className={`font-semibold text-[#0B3D24] ${
                      isUr ? "urdu-body text-sm" : "font-sans text-xs sm:text-sm"
                    }`}
                  >
                    {t(fee.label, locale)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`tabular-nums font-black text-[#0B3D24] ${
                        isUr ? "urdu-body text-base" : "latin-num text-base"
                      }`}
                    >
                      {t(fee.amountDisplay, locale)}
                    </span>
                    {fee.processingDaysDisplay && (
                      <span
                        className={`rounded-lg border border-[#0B3D24]/15 bg-white px-2 py-0.5 text-xs font-bold text-[#0B3D24] ${
                          isUr ? "urdu-body" : "font-sans"
                        }`}
                      >
                        {t(fee.processingDaysDisplay, locale)}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Question 2: Has B-Form (CRC) Yes / No (with Voice Input) */}
      <div className="flex flex-col gap-3 border-t border-[#0B3D24]/12 pt-4">
        <p
          className={`font-bold text-[#0B3D24] ${
            isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
          }`}
        >
          {t(UI_STRINGS.cnicHasBFormLabel, locale)}
        </p>

        <VoiceChoiceControl<YesNoAnswer>
          locale={locale}
          ariaLabel={`${t(UI_STRINGS.cnicHasBFormLabel, locale)} — ${t(
            UI_STRINGS.voiceMicButtonLabel,
            locale
          )}`}
          matcher={matchYesNoVoice}
          getOptionLabel={(val) =>
            val === "yes"
              ? t(UI_STRINGS.answerYesBForm, locale)
              : t(UI_STRINGS.answerNoBForm, locale)
          }
          onConfirmChoice={onSelectHasBForm}
          showUnsupportedNote={false}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              { id: "yes" as const, label: UI_STRINGS.answerYesBForm },
              { id: "no" as const, label: UI_STRINGS.answerNoBForm },
            ] as const
          ).map((opt) => {
            const selected = hasBForm === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectHasBForm(opt.id)}
                aria-pressed={selected}
                className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start font-bold transition ${
                  isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                } ${
                  selected
                    ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-md"
                    : "border-[#0B3D24]/15 bg-white text-[#0B3D24] shadow-2xs hover:border-[#0B3D24]"
                }`}
              >
                <span>{t(opt.label, locale)}</span>
                <span aria-hidden="true" className="latin-num text-lg font-extrabold">
                  {selected ? "✓" : "○"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface BirthCertBFormIntakeSectionProps {
  readonly locale: Locale;
  readonly currentStage: 1 | 2 | null;
  readonly onSelectStage: (stage: 1 | 2) => void;
}

function BirthCertBFormIntakeSection({
  locale,
  currentStage,
  onSelectStage,
}: BirthCertBFormIntakeSectionProps) {
  const isUr = locale === "ur";
  const stages = CHECKLISTS["birth-cert-bform"].stages ?? [];

  return (
    <section className="stitch-card flex flex-col gap-5 border border-[#0B3D24]/12 bg-[#DFF5EA] p-5 lg:p-6">
      {/* Mandatory Fixed Order Display */}
      <div className="rounded-2xl border border-[#0B3D24]/15 bg-white/95 p-4 shadow-xs">
        <p
          className={`font-bold text-[#0B3D24] ${
            isUr
              ? "urdu-body text-base"
              : "font-sans text-xs uppercase tracking-wider"
          }`}
        >
          {t(UI_STRINGS.bcFixedOrderHeading, locale)}
        </p>

        <ol className="mt-3 flex flex-col gap-3">
          {stages.map((st) => (
            <li
              key={st.id}
              className="rounded-xl border border-[#0B3D24]/12 bg-[#DFF5EA]/65 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`font-bold text-[#0B3D24] ${
                    isUr ? "urdu-body text-base" : "font-sans text-sm sm:text-base"
                  }`}
                >
                  {t(st.title, locale)}
                </span>
                <VerificationBadge
                  status={st.processingDays.verificationStatus}
                  locale={locale}
                />
              </div>
              <p
                className={`mt-1 text-xs text-[#0B3D24]/85 sm:text-sm ${
                  isUr ? "urdu-reading" : "font-sans"
                }`}
              >
                {t(st.description, locale)}
              </p>
              <p
                className={`mt-1.5 text-xs font-semibold text-[#0B3D24] ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.processingDaysHeading, locale)}:{" "}
                {t(st.processingDays.value, locale)}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Question: Which stage is the user at? (with Voice Input) */}
      <div className="flex flex-col gap-3">
        <p
          className={`font-bold text-[#0B3D24] ${
            isUr ? "urdu-body text-base sm:text-lg" : "font-sans text-base"
          }`}
        >
          {t(UI_STRINGS.bcWhichStageLabel, locale)}
        </p>

        <VoiceChoiceControl<1 | 2>
          locale={locale}
          ariaLabel={`${t(UI_STRINGS.bcWhichStageLabel, locale)} — ${t(
            UI_STRINGS.voiceMicButtonLabel,
            locale
          )}`}
          matcher={matchStageVoice}
          getOptionLabel={(st) =>
            st === 1
              ? t(UI_STRINGS.bcStage1ChoiceTitle, locale)
              : t(UI_STRINGS.bcStage2ChoiceTitle, locale)
          }
          onConfirmChoice={onSelectStage}
          showUnsupportedNote={true}
        />

        <div className="flex flex-col gap-3">
          {(
            [
              {
                stage: 1 as const,
                title: UI_STRINGS.bcStage1ChoiceTitle,
                sub: UI_STRINGS.bcStage1ChoiceSub,
              },
              {
                stage: 2 as const,
                title: UI_STRINGS.bcStage2ChoiceTitle,
                sub: UI_STRINGS.bcStage2ChoiceSub,
              },
            ] as const
          ).map((choice) => {
            const selected = currentStage === choice.stage;
            return (
              <button
                key={choice.stage}
                type="button"
                onClick={() => onSelectStage(choice.stage)}
                aria-pressed={selected}
                className={`flex min-h-[62px] flex-col justify-center rounded-2xl border px-4 py-3.5 text-start transition ${
                  selected
                    ? "border-[#0B3D24] bg-[#0B3D24] text-[#FAF6EF] shadow-md"
                    : "border-[#0B3D24]/15 bg-white text-[#0B3D24] shadow-2xs hover:border-[#0B3D24]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <span
                    className={`font-bold ${
                      isUr
                        ? "urdu-body text-base"
                        : "font-sans text-sm sm:text-base"
                    }`}
                  >
                    {t(choice.title, locale)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="latin-num text-lg font-extrabold"
                  >
                    {selected ? "✓" : "○"}
                  </span>
                </div>
                <span
                  className={`mt-1 text-xs font-medium ${
                    selected ? "text-[#DFF5EA]" : "text-[#0B3D24]/80"
                  } ${isUr ? "urdu-body" : "font-sans"}`}
                >
                  {t(choice.sub, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}