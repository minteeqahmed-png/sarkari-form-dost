interface DostAvatarProps {
  /** Optional raster image URL to swap in cleanly instead of the inline SVG later. */
  readonly imageSrc?: string;
  readonly alt?: string;
  readonly className?: string;
}

/**
 * Circular avatar for Dost (56x56 frame).
 * Renders a drawn inline SVG friendly Pakistani guide face wearing a deep-green
 * (#0B3D24) cap by default, or swaps in a PNG/image when imageSrc is provided.
 * Zero text, zero emoji.
 */
export function DostAvatar({
  imageSrc,
  alt = "",
  className = "",
}: DostAvatarProps) {
  return (
    <div
      className={`h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#0B3D24]/20 bg-[#DFF5EA] shadow-sm ${className}`}
    >
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt={alt}
          aria-hidden={alt ? undefined : true}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill="#DFF5EA" />

          {/* Shoulders / Kurta */}
          <path
            d="M12 64C12 52 20 46 32 46C44 46 52 52 52 64H12Z"
            fill="#0B3D24"
          />
          <path d="M27 46L32 54L37 46" fill="#FAF6EF" />

          {/* Neck & ears */}
          <rect x="27" y="39" width="10" height="9" rx="4" fill="#E0A986" />
          <circle cx="19" cy="29" r="3" fill="#E0A986" />
          <circle cx="45" cy="29" r="3" fill="#E0A986" />

          {/* Face */}
          <circle cx="32" cy="29" r="13" fill="#F1C2A0" />

          {/* Soft cheeks */}
          <circle cx="24.2" cy="31.5" r="2.2" fill="#E29578" fillOpacity="0.38" />
          <circle cx="39.8" cy="31.5" r="2.2" fill="#E29578" fillOpacity="0.38" />

          {/* Friendly eyes */}
          <circle cx="27" cy="28" r="1.8" fill="#0B3D24" />
          <circle cx="37" cy="28" r="1.8" fill="#0B3D24" />

          {/* Eyebrows */}
          <path
            d="M24 24.5C25.5 23.5 28.5 23.5 30 24.5"
            stroke="#0B3D24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M34 24.5C35.5 23.5 38.5 23.5 40 24.5"
            stroke="#0B3D24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Warm smile */}
          <path
            d="M27 34C28.5 36.5 35.5 36.5 37 34"
            stroke="#0B3D24"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Deep-green (#0B3D24) cap + brim */}
          <path
            d="M18 23C18 14 24 9 32 9C40 9 46 14 46 23H18Z"
            fill="#0B3D24"
          />
          <path
            d="M16 23H49C51 23 52 25 49 26H16V23Z"
            fill="#002613"
          />
          <circle cx="32" cy="15" r="2.2" fill="#DFF5EA" />
        </svg>
      )}
    </div>
  );
}