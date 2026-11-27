import { UI_STRINGS, t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { ScoreRingGeometry } from "@/lib/verdictService";

interface ReadyScoreRingProps {
  readonly ring: ScoreRingGeometry;
  readonly locale: Locale;
  readonly tone?: "ready" | "not_ready";
}

export function ReadyScoreRing({
  ring,
  locale,
  tone = "ready",
}: ReadyScoreRingProps) {
  const isUr = locale === "ur";
  const size = 140;
  const center = size / 2;
  const strokeColor = tone === "not_ready" ? "#FFB231" : "#0B3D24";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex h-[140px] w-[140px] items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          aria-label={`${t(UI_STRINGS.readyScoreLabel, locale)}: ${ring.ready}/${ring.total} (${ring.percentage}%)`}
          className="-rotate-90"
        >
          <circle
            cx={center}
            cy={center}
            r={ring.radius}
            fill="none"
            stroke="#0B3D24"
            strokeOpacity={0.12}
            strokeWidth={12}
          />
          <circle
            cx={center}
            cy={center}
            r={ring.radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={ring.circumference}
            strokeDashoffset={ring.strokeDashoffset}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#0B3D24]">
          <span className="latin-num text-2xl font-black leading-none">
            {ring.percentage}%
          </span>
          <span className="latin-num mt-1 text-xs font-bold opacity-80">
            {ring.ready}/{ring.total}
          </span>
        </div>
      </div>

      <p
        className={`text-center text-xs font-bold text-[#0B3D24] ${
          isUr ? "urdu-body" : "font-sans"
        }`}
      >
        {t(UI_STRINGS.readyScoreLabel, locale)}
      </p>
      <p
        className={`max-w-[220px] text-center text-[11px] font-medium text-[#0B3D24]/75 ${
          isUr ? "urdu-body" : "font-sans"
        }`}
      >
        {t(UI_STRINGS.readyScoreSubnote, locale)}
      </p>
    </div>
  );
}