export interface OrgEmblemProps {
  className?: string;
  imageSrc?: string | null;
}

/**
 * Batangas State University — The National Engineering University architectural crest emblem.
 * Automatically renders an uploaded PNG/SVG if `imageSrc` is provided in `public/images/orgs/`.
 */
export function BsuEmblem({ className = "h-10 w-10", imageSrc }: OrgEmblemProps) {
  if (imageSrc) {
    return (
      <span
        className={`${className} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10 dark:ring-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.28)]`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="Batangas State University – The National Engineering University official seal"
          draggable={false}
          className="h-full w-full scale-[1.09] object-cover object-center"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-label="Batangas State University crest"
    >
      {/* Outer TNEU Seal Ring */}
      <circle
        cx="24"
        cy="24"
        r="21.5"
        fill="#991B1B"
        fillOpacity="0.16"
        stroke="#DC2626"
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="24"
        r="17.5"
        stroke="#F59E0B"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="2.5 2.5"
      />
      {/* Engineering Gear Core */}
      <path
        d="M24 12.5L26 15.2L29.2 14.6L29.8 17.8L33 18.8L32.2 22L34.5 24.4L32.2 26.8L33 30L29.8 31L29.2 34.2L26 33.6L24 36.2L22 33.6L18.8 34.2L18.2 31L15 30L15.8 26.8L13.5 24.4L15.8 22L15 18.8L18.2 17.8L18.8 14.6L22 15.2L24 12.5Z"
        fill="#DC2626"
        fillOpacity="0.24"
        stroke="#EF4444"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Torch / Flame Emblem */}
      <path
        d="M24 17.2C25.9 19.4 26.8 21.1 26.8 22.8C26.8 24.4 25.5 25.7 24 25.7C22.5 25.7 21.2 24.4 21.2 22.8C21.2 21.1 22.1 19.4 24 17.2Z"
        fill="#FBBF24"
      />
      <path
        d="M24 25.7V31.5M21.2 29.2H26.8"
        stroke="#FDE68A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * ICpEP.SE — Institute of Computer Engineers of the Philippines (Student Edition) emblem.
 */
export function IcpepEmblem({ className = "h-8 w-8", imageSrc }: OrgEmblemProps) {
  if (imageSrc) {
    return (
      <span
        className={`${className} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10 dark:ring-white/15 shadow-[0_4px_14px_rgba(0,0,0,0.26)]`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="ICpEP.SE — Institute of Computer Engineers of the Philippines logo"
          draggable={false}
          className="h-full w-full scale-[1.03] object-cover object-center"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label="ICpEP Student Edition emblem"
    >
      <polygon
        points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
        fill="#1E3A8A"
        fillOpacity="0.22"
        stroke="#38BDF8"
        strokeOpacity="0.72"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect
        x="13.5"
        y="13.5"
        width="13"
        height="13"
        rx="2.5"
        fill="#0F172A"
        fillOpacity="0.6"
        stroke="#FBBF24"
        strokeWidth="1.35"
      />
      {/* CPU Pins */}
      <path
        d="M17 10V13.5M23 10V13.5M17 26.5V30M23 26.5V30M10 17H13.5M10 23H13.5M26.5 17H30M26.5 23H30"
        stroke="#38BDF8"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.6" fill="#FBBF24" />
    </svg>
  );
}

/**
 * CURSOR — Computer Engineering Student Organization emblem (BSU CpE org, not Coursera).
 */
export function CursorOrgEmblem({
  className = "h-8 w-8",
  imageSrc,
}: OrgEmblemProps) {
  if (imageSrc) {
    return (
      <span
        className={`${className} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0E4B5A] ring-1 ring-black/10 dark:ring-white/15 shadow-[0_4px_14px_rgba(0,0,0,0.26)]`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="CURSOR — BatStateU-TNEU Computer Engineering organization logo"
          draggable={false}
          className="h-full w-full scale-[1.08] object-cover object-[50%_52%]"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label="CURSOR Computer Engineering Organization emblem"
    >
      <rect
        x="3.5"
        y="3.5"
        width="33"
        height="33"
        rx="9"
        fill="#4C1D95"
        fillOpacity="0.22"
        stroke="#8B5CF6"
        strokeOpacity="0.72"
        strokeWidth="1.4"
      />
      {/* Precision Terminal Chevron + Cursor Pointer */}
      <path
        d="M11 14L17 20L11 26"
        stroke="#38BDF8"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 13L29.5 23.5L25 23.8L26.5 28.5L24.2 29.3L22.6 24.5L19.5 27.2L21.5 13Z"
        fill="#E2E8F0"
        stroke="#8B5CF6"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
