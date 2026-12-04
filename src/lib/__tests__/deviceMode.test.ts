import { describe, expect, it } from "vitest";
import { resolveDeviceMode } from "../deviceMode";

describe("resolveDeviceMode", () => {
  const DESKTOP_UA =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36";
  const IPHONE_UA =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
  const ANDROID_MOBILE_UA =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36";

  it("returns mobile for phone portrait (390px)", () => {
    expect(
      resolveDeviceMode({
        viewportWidth: 390,
        userAgent: IPHONE_UA,
        hasCoarsePointer: true,
        maxTouchPoints: 5,
      })
    ).toBe("mobile");
  });

  it("keeps mobile for phone user-agent in landscape (844px and 1100px)", () => {
    expect(
      resolveDeviceMode({
        viewportWidth: 844,
        userAgent: ANDROID_MOBILE_UA,
        hasCoarsePointer: true,
        maxTouchPoints: 5,
      })
    ).toBe("mobile");

    expect(
      resolveDeviceMode({
        viewportWidth: 1100,
        userAgent: IPHONE_UA,
        hasCoarsePointer: true,
        maxTouchPoints: 5,
      })
    ).toBe("mobile");
  });

  it("returns desktop for wide desktop viewport (1440px)", () => {
    expect(
      resolveDeviceMode({
        viewportWidth: 1440,
        userAgent: DESKTOP_UA,
        hasCoarsePointer: false,
        maxTouchPoints: 0,
      })
    ).toBe("desktop");
  });

  it("returns mobile when desktop browser is resized narrow (768px)", () => {
    expect(
      resolveDeviceMode({
        viewportWidth: 768,
        userAgent: DESKTOP_UA,
        hasCoarsePointer: false,
        maxTouchPoints: 0,
      })
    ).toBe("mobile");
  });

  it("returns desktop at 1024px non-phone viewport", () => {
    expect(
      resolveDeviceMode({
        viewportWidth: 1024,
        userAgent: DESKTOP_UA,
        hasCoarsePointer: false,
        maxTouchPoints: 0,
      })
    ).toBe("desktop");
  });
});
