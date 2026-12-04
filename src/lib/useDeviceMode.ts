"use client";

import { useEffect, useState } from "react";
import { type DeviceMode, resolveDeviceMode } from "./deviceMode";

/**
 * SSR-safe runtime device mode detector. Returns `null` during SSR / initial hydration
 * so CSS responsive fallbacks avoid hydration mismatch, then resolves to `"mobile"`
 * or `"desktop"` immediately after mount and stays synced with resize/orientation.
 */
export function useDeviceMode(): DeviceMode | null {
  const [deviceMode, setDeviceMode] = useState<DeviceMode | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mqWidth = window.matchMedia("(max-width: 1023px)");
    const mqCoarse = window.matchMedia("(pointer: coarse)");

    const update = () => {
      setDeviceMode(
        resolveDeviceMode({
          viewportWidth: window.innerWidth,
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
          hasCoarsePointer: mqCoarse.matches,
          maxTouchPoints:
            typeof navigator !== "undefined" ? navigator.maxTouchPoints ?? 0 : 0,
        })
      );
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    mqWidth.addEventListener("change", update);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      mqWidth.removeEventListener("change", update);
    };
  }, []);

  return deviceMode;
}
