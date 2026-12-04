export type DeviceMode = "mobile" | "desktop";

export interface DeviceSignals {
  readonly viewportWidth: number;
  readonly userAgent: string;
  readonly hasCoarsePointer: boolean;
  readonly maxTouchPoints: number;
}

export const MOBILE_BREAKPOINT_PX = 1024;

const PHONE_UA_PATTERN =
  /(iPhone|iPod|Android.*Mobile|Windows Phone|Mobile Safari|BlackBerry|Opera Mini|IEMobile)/i;

/**
 * Resolves whether to render the dedicated Mobile Phone or Desktop Computer layout.
 * Any phone user-agent always stays on the Mobile Phone experience even in landscape.
 */
export function resolveDeviceMode(signals: DeviceSignals): DeviceMode {
  if (signals.viewportWidth < MOBILE_BREAKPOINT_PX) {
    return "mobile";
  }
  if (PHONE_UA_PATTERN.test(signals.userAgent)) {
    return "mobile";
  }
  return "desktop";
}

/**
 * Shared visibility helpers so SSR falls back cleanly to Tailwind `lg:` breakpoints
 * while resolved client state renders exclusively either the Mobile or Desktop tree.
 */
export function getDeviceLayoutClasses(deviceMode?: DeviceMode | null) {
  const isMobileOnly = deviceMode === "mobile";
  const isDesktopOnly = deviceMode === "desktop";

  return {
    isMobileOnly,
    isDesktopOnly,
    mobileVis: isDesktopOnly ? "hidden" : isMobileOnly ? "" : "lg:hidden",
    desktopVis: isMobileOnly
      ? "hidden"
      : isDesktopOnly
        ? "block"
        : "hidden lg:block",
    desktopFlexVis: isMobileOnly
      ? "hidden"
      : isDesktopOnly
        ? "flex"
        : "hidden lg:flex",
    mainContainerClass: isMobileOnly
      ? "mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pt-3 pb-44"
      : isDesktopOnly
        ? "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-7 px-8 py-7 pb-12"
        : "mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pt-3 pb-44 lg:max-w-7xl lg:gap-7 lg:px-8 lg:py-7 lg:pb-12",
    topBarBtnClass: isMobileOnly
      ? "inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#0B3D24]/20 bg-white px-3.5 py-1.5 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA]"
      : isDesktopOnly
        ? "inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#0B3D24]/20 bg-white px-4 py-2 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA]"
        : "inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#0B3D24]/20 bg-white px-3.5 py-1.5 font-bold text-[#0B3D24] shadow-xs transition hover:bg-[#DFF5EA] lg:min-h-[48px] lg:px-4 lg:py-2",
    stepBadgeClass: isMobileOnly
      ? "rounded-full bg-[#0B3D24] px-3 py-1 text-[11px] font-bold text-[#FAF6EF] shadow-xs"
      : isDesktopOnly
        ? "rounded-full bg-[#0B3D24] px-3.5 py-1.5 text-xs font-bold text-[#FAF6EF] shadow-xs"
        : "rounded-full bg-[#0B3D24] px-3 py-1 text-[11px] font-bold text-[#FAF6EF] shadow-xs lg:px-3.5 lg:py-1.5 lg:text-xs",
  };
}
