import { type DeviceMode, getDeviceLayoutClasses } from "@/lib/deviceMode";
import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale, LocalizedText, ScreenId } from "@/lib/types";
import { DostAvatar } from "./DostAvatar";
import { HomeIcon } from "./Icons";

interface AppHeaderProps {
  readonly locale: Locale;
  readonly onChangeLocale: (next: Locale) => void;
  readonly showHomeShortcut?: boolean;
  readonly onGoHome?: () => void;
  readonly currentScreen?: ScreenId;
  readonly hasAnalysisResult?: boolean;
  readonly onSelectScreen?: (screen: ScreenId) => void;
  readonly deviceMode?: DeviceMode | null;
}

const LOCALE_OPTIONS: ReadonlyArray<{
  readonly id: Locale;
  readonly label: string;
  readonly shortLabel: string;
  readonly isUrduScript?: boolean;
}> = [
  { id: "ur", label: "اردو", shortLabel: "اردو", isUrduScript: true },
  { id: "romanUr", label: "Roman Urdu", shortLabel: "Roman" },
  { id: "en", label: "English", shortLabel: "EN" },
];

export function AppHeader({
  locale,
  onChangeLocale,
  showHomeShortcut = false,
  onGoHome,
  currentScreen = "home",
  hasAnalysisResult = false,
  onSelectScreen,
  deviceMode,
}: AppHeaderProps) {
  const isUr = locale === "ur";
  const canGoHome = Boolean(showHomeShortcut && onGoHome);
  const isHomeScreen = currentScreen === "home";
  const { isMobileOnly, isDesktopOnly, mobileVis, desktopVis } =
    getDeviceLayoutClasses(deviceMode);

  const navSteps: ReadonlyArray<{
    readonly id: ScreenId;
    readonly label: LocalizedText;
    readonly disabled?: boolean;
  }> = [
    { id: "home", label: UI_STRINGS.headerHomeShortcut },
    { id: "intake", label: UI_STRINGS.intakeStepIndicator },
    { id: "scan", label: UI_STRINGS.scanStepIndicator },
    {
      id: "analysis",
      label: UI_STRINGS.analysisStepIndicator,
      disabled: !hasAnalysisResult,
    },
    { id: "verdict", label: UI_STRINGS.verdictStepIndicator },
    { id: "packet", label: UI_STRINGS.packetStepIndicator },
  ];

  return (
    <>
      {/* Mobile Header (< 1024px or resolved Mobile Phone) */}
      {!isDesktopOnly &&
        (isHomeScreen ? (
          <header className={`px-4 pt-3 pt-safe ${mobileVis}`}>
            <div className="relative mx-auto flex max-w-[480px] flex-col gap-3 overflow-hidden rounded-[20px] bg-gradient-to-bl from-[#0B3D24] via-[#0B3D24] to-[#006A60] p-5 text-[#FAF6EF] shadow-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#DFF5EA]/10 blur-xl"
              />

              <div className="relative flex items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <h1
                    className={`font-bold text-[#FAF6EF] ${
                      isUr
                        ? "urdu-heading text-2xl sm:text-[28px]"
                        : "font-sans text-xl tracking-tight sm:text-2xl"
                    }`}
                  >
                    {t(UI_STRINGS.appName, locale)}
                  </h1>
                  <p
                    className={`mt-0.5 text-xs text-[#DFF5EA] sm:text-sm ${
                      isUr ? "urdu-reading" : "font-sans font-medium"
                    }`}
                  >
                    {t(UI_STRINGS.positioningLine, locale)}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full bg-[#DFF5EA] px-3 py-1 text-xs font-bold tracking-wide text-[#0B3D24] shadow-xs">
                  {t(UI_STRINGS.punjabOnlyBadge, locale)}
                </span>
              </div>

              <div
                role="group"
                aria-label={t(UI_STRINGS.languageToggleAria, locale)}
                className="relative flex flex-wrap items-center gap-2 pt-0.5"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const active = locale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLocale(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-full px-4 py-1 text-xs font-bold transition-all sm:text-sm ${
                        opt.isUrduScript ? "urdu-body" : "font-sans"
                      } ${
                        active
                          ? "bg-[#FAF6EF] text-[#0B3D24] shadow-sm"
                          : "bg-[#002613]/50 text-[#DFF5EA] hover:bg-[#002613]/75"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>
        ) : (
          <header
            className={`sticky top-0 z-40 border-b border-[#0B3D24]/15 bg-[#0B3D24]/95 px-4 py-2 pt-safe text-[#FAF6EF] shadow-xs backdrop-blur-xl ${mobileVis}`}
          >
            <div className="mx-auto flex min-h-[40px] max-w-[480px] items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {canGoHome && (
                  <button
                    type="button"
                    onClick={onGoHome}
                    aria-label={t(UI_STRINGS.headerHomeShortcutAria, locale)}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-[#FAF6EF] px-3 py-1 text-xs font-extrabold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA] ${
                      isUr ? "urdu-body" : "font-sans"
                    }`}
                  >
                    <HomeIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{t(UI_STRINGS.headerHomeShortcut, locale)}</span>
                  </button>
                )}

                <span
                  className={`truncate text-sm font-bold text-[#FAF6EF] ${
                    isUr ? "urdu-body" : "font-sans"
                  }`}
                >
                  {t(UI_STRINGS.appName, locale)}
                </span>
              </div>

              <div
                role="group"
                aria-label={t(UI_STRINGS.languageToggleAria, locale)}
                className="inline-flex shrink-0 items-center rounded-full bg-[#002613]/70 p-0.5"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const active = locale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLocale(opt.id)}
                      aria-label={opt.label}
                      aria-pressed={active}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        opt.isUrduScript ? "urdu-body" : "font-sans"
                      } ${
                        active
                          ? "bg-[#FAF6EF] text-[#0B3D24] shadow-xs"
                          : "text-[#DFF5EA]/85 hover:text-[#FAF6EF]"
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>
        ))}

      {/* Desktop Two-Tier Header (>= 1024px or resolved Desktop Computer) */}
      {!isMobileOnly && (
        <header
          className={`sticky top-0 z-40 border-b border-[#0B3D24]/10 bg-[#FAF6EF]/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(11,61,36,0.05)] ${desktopVis}`}
        >
        {/* Top Deep-Green Utility Bar */}
        <div className="w-full bg-[#0B3D24] py-2 text-[#FAF6EF]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-8 text-xs">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-[#DFF5EA] px-2.5 py-0.5 font-bold text-[#0B3D24]">
                {t(UI_STRINGS.punjabOnlyBadge, locale)}
              </span>
              <span
                className={`text-[#DFF5EA]/90 ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.homeSourceStrip, locale)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div
                role="group"
                aria-label={t(UI_STRINGS.languageToggleAria, locale)}
                className="inline-flex items-center rounded-full bg-[#002613] p-0.5"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const active = locale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLocale(opt.id)}
                      aria-pressed={active}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        opt.isUrduScript ? "urdu-body" : "font-sans"
                      } ${
                        active
                          ? "bg-[#FAF6EF] text-[#0B3D24] shadow-xs"
                          : "text-[#DFF5EA]/85 hover:text-[#FAF6EF]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-[#DFF5EA]">
                <span className="h-2 w-2 rounded-full bg-[#DFF5EA]" />
                <span className={isUr ? "urdu-body" : "font-sans"}>
                  {t(UI_STRINGS.dostName, locale)} —{" "}
                  {t(UI_STRINGS.dostRole, locale)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Brand & Step Navigation Bar */}
        <div className="mx-auto flex min-h-[80px] max-w-7xl items-center justify-between gap-6 px-8 py-3">
          <div className="flex shrink-0 items-center gap-3">
            <DostAvatar className="h-11 w-11" />
            <div>
              {canGoHome ? (
                <button
                  type="button"
                  onClick={onGoHome}
                  aria-label={t(UI_STRINGS.headerHomeShortcutAria, locale)}
                  className={`text-start font-bold text-[#0B3D24] transition hover:text-[#0D7A6F] ${
                    isUr
                      ? "urdu-heading text-2xl xl:text-3xl"
                      : "font-sans text-xl xl:text-2xl"
                  }`}
                >
                  {t(UI_STRINGS.appName, locale)}
                </button>
              ) : (
                <span
                  className={`block font-bold text-[#0B3D24] ${
                    isUr
                      ? "urdu-heading text-2xl xl:text-3xl"
                      : "font-sans text-xl xl:text-2xl"
                  }`}
                >
                  {t(UI_STRINGS.appName, locale)}
                </span>
              )}
              <p
                className={`text-xs text-[#0B3D24]/75 ${
                  isUr ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.positioningLine, locale)}
              </p>
            </div>
          </div>

          {onSelectScreen && (
            <nav
              aria-label={t(UI_STRINGS.appName, locale)}
              className="flex flex-wrap items-center justify-end gap-1.5"
            >
              {navSteps.map((step) => {
                const active = currentScreen === step.id;
                const isDisabled = Boolean(step.disabled);
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onSelectScreen(step.id)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-xl px-3 py-2 text-xs transition xl:text-sm ${
                      isUr ? "urdu-body" : "font-sans"
                    } ${
                      active
                        ? "bg-[#0B3D24] font-bold text-[#FAF6EF] shadow-xs"
                        : isDisabled
                          ? "cursor-not-allowed text-[#0B3D24]/35"
                          : "font-semibold text-[#0B3D24]/80 hover:bg-[#DFF5EA]/70 hover:text-[#0B3D24]"
                    }`}
                  >
                    {t(step.label, locale)}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
        </header>
      )}
    </>
  );
}