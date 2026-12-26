import type { ReactNode } from "react";

export interface TechLogoProps {
  name: string;
  className?: string;
}

type LogoRenderer = (className: string) => ReactNode;

/**
 * Full-color authentic vector SVG brand logos for all 23 technologies in 04 // MAD HATTER
 * and the Hero featured stack strip. Designed to sit cleanly unboxed on both dark obsidian
 * and light day-mode backgrounds.
 */
const TECH_LOGO_REGISTRY: Record<string, LogoRenderer> = {
  Python: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M11.9 2.4C7.9 2.4 8.2 4.1 8.2 4.1V6.7H12.1V7.5H6.7C6.7 7.5 4.2 7.2 4.2 11.1C4.2 15 6.4 14.9 6.4 14.9H7.8V12.9C7.8 12.9 7.7 10.7 10 10.7H13.8C13.8 10.7 15.9 10.7 15.9 8.7V4.9C15.9 4.9 16.2 2.4 11.9 2.4ZM9.9 3.9C10.4 3.9 10.8 4.3 10.8 4.8C10.8 5.3 10.4 5.7 9.9 5.7C9.4 5.7 9 5.3 9 4.8C9 4.3 9.4 3.9 9.9 3.9Z"
        fill="#3776AB"
      />
      <path
        d="M12.1 21.6C16.1 21.6 15.8 19.9 15.8 19.9V17.3H11.9V16.5H17.3C17.3 16.5 19.8 16.8 19.8 12.9C19.8 9 17.6 9.1 17.6 9.1H16.2V11.1C16.2 11.1 16.3 13.3 14 13.3H10.2C10.2 13.3 8.1 13.3 8.1 15.3V19.1C8.1 19.1 7.8 21.6 12.1 21.6ZM14.1 20.1C13.6 20.1 13.2 19.7 13.2 19.2C13.2 18.7 13.6 18.3 14.1 18.3C14.6 18.3 15 18.7 15 19.2C15 19.7 14.6 20.1 14.1 20.1Z"
        fill="#FFD43B"
      />
    </svg>
  ),

  "C / C++": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M12 2L20.7 7V17L12 22L3.3 17V7L12 2Z" fill="#00599C" />
      <path d="M20.7 7V17L12 22V12L20.7 7Z" fill="#004482" />
      <path d="M12 12L20.7 7L12 2L3.3 7L12 12Z" fill="#659AD2" fillOpacity="0.32" />
      <path
        d="M13.3 9.1A3.6 3.6 0 1 0 13.3 14.9"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M14.5 12H17.1M15.8 10.7V13.3M17.8 12H19.8M18.8 11V13"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  ),

  JavaScript: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#F7DF1E" />
      <path
        d="M11.1 10.6V15.9C11.1 17.3 10.2 18.1 8.8 18.1C7.9 18.1 7.2 17.7 6.8 17"
        stroke="#111111"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M17.9 11.7C17.5 11 16.8 10.6 15.8 10.6C14.6 10.6 13.8 11.2 13.8 12.2C13.8 13.2 14.5 13.6 15.9 14.1C17.2 14.6 18 15 18 16.2C18 17.4 17 18.1 15.7 18.1C14.5 18.1 13.7 17.6 13.2 16.8"
        stroke="#111111"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  ),

  HTML: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M3.8 2.8L5.3 19.3L12 21.3L18.7 19.3L20.2 2.8H3.8Z" fill="#E34F26" />
      <path d="M12 4.2V19.8L17.4 18.2L18.6 4.2H12Z" fill="#EF652A" />
      <path
        d="M16.4 7.3H7.8L8.3 11.6H15.8L15.3 16.1L12 17.1L8.7 16.1L8.5 14"
        stroke="#FFFFFF"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),

  CSS: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M3.8 2.8L5.3 19.3L12 21.3L18.7 19.3L20.2 2.8H3.8Z" fill="#1572B6" />
      <path d="M12 4.2V19.8L17.4 18.2L18.6 4.2H12Z" fill="#33A9DC" />
      <path
        d="M7.6 7.4H16.4L16 11.6H9.4M16 11.6L15.3 16.2L12 17.2L8.7 16.2L8.5 14.1"
        stroke="#FFFFFF"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),

  Flask: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M9.4 3H14.6M10.4 3V8.5L5.3 17.4C4.6 18.7 5.5 20.3 7 20.3H17C18.5 20.3 19.4 18.7 18.7 17.4L13.6 8.5V3"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.1 15C9 14 11.2 15.8 13.4 15C15 14.4 16 14.7 17.1 15.2L18.2 17.2C18.6 18 18 19 17 19H7C6 19 5.4 18 5.8 17.2L7.1 15Z"
        fill="#38BDF8"
        fillOpacity="0.85"
      />
      <circle cx="10.4" cy="17.1" r="0.9" fill="#FFFFFF" />
      <circle cx="13.8" cy="16.8" r="0.7" fill="#FFFFFF" />
    </svg>
  ),

  PostgreSQL: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6.4 9.2C5.1 6.7 6.8 3.9 9.6 3.9C11.1 3.9 12.2 4.5 12.8 5.2C13.7 4.3 15.2 3.7 16.9 4.2C19.6 4.9 20.2 8.4 19 11.4C18.1 13.4 17.4 15.1 16.9 17.4C16.5 19.3 15.4 20.5 14 20.5C12.7 20.5 12.1 19.5 12.1 18V14.8C11.3 15.4 10.6 15.5 10.4 15.1C10.8 17 10.3 19 9.3 20C7.8 18.7 7.8 16.5 8.1 15.4C5.4 14.4 4.8 11 6.4 9.2Z"
        fill="#336791"
      />
      <path
        d="M12.2 14.8V18C12.2 19.3 12.8 20.1 13.9 20.1C15 20.1 15.9 19.1 16.3 17.4C16.7 15.3 17.4 13.5 18.3 11.4"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="10.1" cy="8.7" r="1.15" fill="#FFFFFF" />
      <circle cx="10.3" cy="8.7" r="0.55" fill="#1E293B" />
      <path
        d="M14.3 11.5C15.5 11.7 16.5 11.2 17 10.2"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),

  SQL: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.5 6.4V17.6C4.5 19.3 7.85 20.7 12 20.7C16.15 20.7 19.5 19.3 19.5 17.6V6.4H4.5Z"
        fill="#0284C7"
      />
      <ellipse cx="12" cy="6.4" rx="7.5" ry="3.1" fill="#38BDF8" />
      <path
        d="M4.5 11.9C4.5 13.6 7.85 15 12 15C16.15 15 19.5 13.6 19.5 11.9"
        stroke="#E0F2FE"
        strokeWidth="1.4"
      />
      <path
        d="M4.5 16C4.5 17.6 7.85 19 12 19C16.15 19 19.5 17.6 19.5 16"
        stroke="#BAE6FD"
        strokeWidth="1.2"
        strokeOpacity="0.8"
      />
    </svg>
  ),

  "Apache Spark": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14.8 2.4L13.2 9.9L21 11.1L13.7 14.5L15.6 21.6L10.3 16.2L3.8 18.9L7.8 12.7L4.2 6.5L11.1 9L14.8 2.4Z"
        fill="#E25A1C"
      />
      <path
        d="M14.8 2.4L13.2 9.9L11.1 9L14.8 2.4Z"
        fill="#F97316"
      />
    </svg>
  ),

  "Hadoop (HDFS)": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.8 15.2V11.2C4.8 7.5 7.6 5.1 11.4 5.1C14.9 5.1 17.3 7.2 17.9 10L20.1 10.7C20.8 10.9 21.1 11.7 20.8 12.4C20.5 13 19.7 13.3 19 13L17.6 12.6V18.4H14.8V15.2H10V18.4H7.2V15.2H4.8Z"
        fill="#FFCC00"
        stroke="#B45309"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 8.3C10 8.3 9 9.5 9 11.1C9 12.3 9.9 13.2 11 13.2"
        stroke="#92400E"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="14.9" cy="9.2" r="0.95" fill="#1F2937" />
    </svg>
  ),

  JSON: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M8.8 4.4C7 4.4 6.3 5.3 6.3 6.9V9.3C6.3 10.7 5.5 11.6 4.2 12C5.5 12.4 6.3 13.3 6.3 14.7V17.1C6.3 18.7 7 19.6 8.8 19.6"
        stroke="#F59E0B"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.2 4.4C17 4.4 17.7 5.3 17.7 6.9V9.3C17.7 10.7 18.5 11.6 19.8 12C18.5 12.4 17.7 13.3 17.7 14.7V17.1C17.7 18.7 17 19.6 15.2 19.6"
        stroke="#38BDF8"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.2" cy="12" r="1.25" fill="#F59E0B" />
      <circle cx="13.8" cy="12" r="1.25" fill="#38BDF8" />
    </svg>
  ),

  "Data Structures": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10.4 7L7.3 11.7M13.6 7L16.7 11.7M7.8 15.1L10.7 17.9M16.2 15.1L13.3 17.9"
        stroke="#94A3B8"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="5.2" r="2.5" fill="#8B5CF6" />
      <circle cx="6" cy="13.6" r="2.3" fill="#38BDF8" />
      <circle cx="18" cy="13.6" r="2.3" fill="#38BDF8" />
      <circle cx="12" cy="19.3" r="2.1" fill="#A78BFA" />
    </svg>
  ),

  ESP8266: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M8.3 6.3C10.4 4.7 13.6 4.7 15.7 6.3M6.1 4.1C9.4 1.7 14.6 1.7 17.9 4.1"
        stroke="#E7352C"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M9.5 19V21.5M12 19V21.5M14.5 19V21.5M4 12H6.5M4 15.5H6.5M17.5 12H20M17.5 15.5H20"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="6.5" y="8.8" width="11" height="10.4" rx="2" fill="#E7352C" />
      <rect x="9.6" y="11.9" width="4.8" height="4.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.92" />
    </svg>
  ),

  Microcontrollers: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M9 3V6.5M12 3V6.5M15 3V6.5M9 17.5V21M12 17.5V21M15 17.5V21M3 9H6.5M3 12H6.5M3 15H6.5M17.5 9H21M17.5 12H21M17.5 15H21"
        stroke="#38BDF8"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="2" fill="#10B981" />
      <rect x="9.4" y="9.4" width="5.2" height="5.2" rx="0.9" fill="#064E3B" />
      <circle cx="8.3" cy="8.3" r="0.85" fill="#A7F3D0" />
    </svg>
  ),

  Sensors: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="2.7" fill="#06B6D4" />
      <path
        d="M8.4 8.4A5.1 5.1 0 0 0 8.4 15.6M15.6 8.4A5.1 5.1 0 0 1 15.6 15.6"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5.3 5.3A9.4 9.4 0 0 0 5.3 18.7M18.7 5.3A9.4 9.4 0 0 1 18.7 18.7"
        stroke="#8B5CF6"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  ),

  "IoT Integration": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6.4 7.3L10 10.3M17.6 7.3L14 10.3M6.4 16.7L10 13.7M17.6 16.7L14 13.7"
        stroke="#6366F1"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" fill="#38BDF8" />
      <circle cx="5" cy="6" r="1.9" fill="#8B5CF6" />
      <circle cx="19" cy="6" r="1.9" fill="#22C55E" />
      <circle cx="5" cy="18" r="1.9" fill="#22C55E" />
      <circle cx="19" cy="18" r="1.9" fill="#8B5CF6" />
    </svg>
  ),

  OpenCV: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14.7 9.4A3.6 3.6 0 1 0 9.3 9.4"
        stroke="#FF2D20"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M8.3 13.4A3.6 3.6 0 1 0 10.6 18.3"
        stroke="#22C55E"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M13.4 18.3A3.6 3.6 0 1 0 15.7 13.4"
        stroke="#3B82F6"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
    </svg>
  ),

  EasyOCR: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.8 8.2V5.4C3.8 4.5 4.5 3.8 5.4 3.8H8.2M15.8 3.8H18.6C19.5 3.8 20.2 4.5 20.2 5.4V8.2M20.2 15.8V18.6C20.2 19.5 19.5 20.2 18.6 20.2H15.8M8.2 20.2H5.4C4.5 20.2 3.8 19.5 3.8 18.6V15.8"
        stroke="#8B5CF6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8.8 16L12 7.8L15.2 16M9.9 13.4H14.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5.8 12H18.2" stroke="#38BDF8" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  ),

  Roboflow: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3.4" fill="#6706CE" />
      <rect x="7.4" y="7.4" width="13.4" height="13.4" rx="2.6" fill="#A855F7" />
      <rect x="11.6" y="11.6" width="5.4" height="5.4" rx="1.2" fill="#FFFFFF" />
    </svg>
  ),

  Blynk: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#23C48E" />
      <path
        d="M8.4 6.5H13.3C15.1 6.5 16.4 7.5 16.4 9.1C16.4 10.2 15.7 11.1 14.6 11.5C16 11.9 16.9 13 16.9 14.4C16.9 16.3 15.4 17.5 13.3 17.5H8.4V6.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M8.4 11.8H14.2" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),

  "Visual Studio Code": (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M17 2.8L21 4.8V19.2L17 21.2L8.4 14.1L4.6 17L3 15.7V8.3L4.6 7L8.4 9.9L17 2.8Z"
        fill="#007ACC"
      />
      <path d="M17 2.8L21 4.8V19.2L17 21.2V2.8Z" fill="#24A0ED" />
      <path
        d="M17 7.6L11.3 12L17 16.4V7.6Z"
        fill="var(--bg-canvas, #050507)"
      />
      <path d="M4.6 9.5L7.6 12L4.6 14.5V9.5Z" fill="var(--bg-canvas, #050507)" />
    </svg>
  ),

  Git: (className) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 2.2L21.8 12L12 21.8L2.2 12L12 2.2Z"
        fill="#F05032"
      />
      <path
        d="M9.1 5.4L12 8.3V15.2M12 8.3L15.4 11.7"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8.3" r="1.5" fill="#FFFFFF" />
      <circle cx="12" cy="15.5" r="1.5" fill="#FFFFFF" />
      <circle cx="15.6" cy="11.9" r="1.5" fill="#FFFFFF" />
    </svg>
  ),

  GitHub: (className) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.58 2 12.24C2 16.76 4.87 20.59 8.84 21.95C9.34 22.04 9.52 21.73 9.52 21.46C9.52 21.22 9.51 20.41 9.51 19.55C6.73 20.17 6.14 18.18 6.14 18.18C5.69 17 5.03 16.69 5.03 16.69C4.12 16.05 5.1 16.06 5.1 16.06C6.1 16.13 6.63 17.12 6.63 17.12C7.52 18.69 8.97 18.24 9.54 17.98C9.63 17.32 9.89 16.87 10.18 16.61C7.96 16.35 5.62 15.47 5.62 11.55C5.62 10.43 6.01 9.52 6.65 8.8C6.55 8.54 6.2 7.49 6.75 6.08C6.75 6.08 7.59 5.8 9.5 7.13C10.3 6.9 11.15 6.79 12 6.78C12.85 6.79 13.7 6.9 14.5 7.13C16.41 5.8 17.25 6.08 17.25 6.08C17.8 7.49 17.45 8.54 17.35 8.8C17.99 9.52 18.38 10.43 18.38 11.55C18.38 15.48 16.04 16.35 13.81 16.6C14.17 16.92 14.5 17.55 14.5 18.51C14.5 19.89 14.49 21 14.49 21.46C14.49 21.73 14.67 22.05 15.18 21.95C19.14 20.59 22 16.76 22 12.24C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  ),
};

export const TECH_LOGO_KEYS: readonly string[] = Object.keys(TECH_LOGO_REGISTRY);

export function hasTechLogo(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(TECH_LOGO_REGISTRY, name);
}

export function TechLogo({ name, className = "h-9 w-9" }: TechLogoProps) {
  const render = TECH_LOGO_REGISTRY[name];
  if (render) {
    return <>{render(className)}</>;
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="8" stroke="#38BDF8" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.5" fill="#8B5CF6" />
    </svg>
  );
}
