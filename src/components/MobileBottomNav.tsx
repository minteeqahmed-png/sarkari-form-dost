import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale, ScreenId } from "@/lib/types";
import { ChecklistNavIcon, HomeIcon, PacketNavIcon } from "./Icons";

export type CheckStageScreen = "intake" | "scan" | "analysis" | "verdict";

interface MobileBottomNavProps {
  readonly locale: Locale;
  readonly currentScreen: ScreenId;
  readonly lastCheckScreen: CheckStageScreen;
  readonly onSelectScreen: (screen: ScreenId) => void;
  readonly className?: string;
}

/**
 * Stitch `mobile_tab` fixed bottom navigation bar for Mobile Phone layout.
 * Routes strictly across the 6 locked screens (Services -> Home, Check -> active check step, My Packet -> Packet).
 */
export function MobileBottomNav({
  locale,
  currentScreen,
  lastCheckScreen,
  onSelectScreen,
  className = "",
}: MobileBottomNavProps) {
  const isUr = locale === "ur";
  const isHomeActive = currentScreen === "home";
  const isCheckActive =
    currentScreen === "intake" ||
    currentScreen === "scan" ||
    currentScreen === "analysis" ||
    currentScreen === "verdict";
  const isPacketActive = currentScreen === "packet";

  const tabs = [
    {
      id: "home" as const,
      target: "home" as ScreenId,
      label: UI_STRINGS.mobileNavServices,
      active: isHomeActive,
      icon: <HomeIcon className="h-5 w-5" />,
    },
    {
      id: "check" as const,
      target: lastCheckScreen as ScreenId,
      label: UI_STRINGS.mobileNavCheck,
      active: isCheckActive,
      icon: <ChecklistNavIcon className="h-5 w-5" />,
    },
    {
      id: "packet" as const,
      target: "packet" as ScreenId,
      label: UI_STRINGS.mobileNavPacket,
      active: isPacketActive,
      icon: <PacketNavIcon className="h-5 w-5" />,
    },
  ];

  return (
    <nav
      aria-label={t(UI_STRINGS.appName, locale)}
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#0B3D24]/20 bg-[#0B3D24]/95 pb-safe backdrop-blur-xl shadow-[0_-2px_12px_rgba(11,61,36,0.14)] ${className}`}
    >
      <div className="mx-auto flex h-[72px] max-w-[480px] items-center justify-around px-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectScreen(tab.target)}
            aria-current={tab.active ? "page" : undefined}
            className={`relative flex min-h-[52px] min-w-[84px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-1.5 transition ${
              tab.active
                ? "bg-white/15 font-bold text-[#FAF6EF]"
                : "text-[#DFF5EA]/75 hover:bg-white/10 hover:text-[#FAF6EF]"
            }`}
          >
            {tab.icon}
            <span
              className={`text-[11px] leading-none ${
                isUr ? "urdu-body" : "font-sans"
              }`}
            >
              {t(tab.label, locale)}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
