"use client";

import { useState } from "react";

type TelemetryPreset = "safe" | "flood" | "intruder";

export interface AgriGuardPreviewStageProps {
  /** "compact" fits the 208px Projects preview card; "expanded" fits the full ProjectDetailModal cover stage. */
  variant?: "compact" | "expanded";
}

interface TelemetryState {
  waterPercent: number;
  intruderCm: number | null;
  lcdLine1: string;
  lcdLine2: string;
  waterStatus: string;
  radarStatus: string;
}

function resolveTelemetry(
  preset: TelemetryPreset,
  manualOff: boolean
): TelemetryState {
  if (manualOff) {
    return {
      waterPercent: preset === "flood" ? 78 : 28,
      intruderCm: null,
      lcdLine1: "System: MAN-OFF ",
      lcdLine2: "Radar Paused    ",
      waterStatus: preset === "flood" ? "CRITICAL ≥70%" : "Normal <40%",
      radarStatus: "MAN-OFF",
    };
  }

  if (preset === "flood") {
    return {
      waterPercent: 78,
      intruderCm: null,
      lcdLine1: "AgriGuard Online",
      lcdLine2: "Status: Safe    ",
      waterStatus: "flood_alert ≥70%",
      radarStatus: "Scanning 0-180°",
    };
  }

  if (preset === "intruder") {
    return {
      waterPercent: 32,
      intruderCm: 18,
      lcdLine1: "AgriGuard Online",
      lcdLine2: "INTRUDER! 18cm  ",
      waterStatus: "Normal <40%",
      radarStatus: "ALERT · 18cm",
    };
  }

  return {
    waterPercent: 28,
    intruderCm: null,
    lcdLine1: "AgriGuard Online",
    lcdLine2: "Status: Safe    ",
    waterStatus: "Normal <40%",
    radarStatus: "Safe · >30cm",
  };
}

/**
 * Dual-stage showcase for AgriGuard:
 * Left: Transparent 3D hardware enclosure (HC-SR04, LDR, Red/Blue LEDs, Buzzer, Water Sensor)
 * Right: Interactive Blynk IoT dashboard faithfully reflecting AgriGuard.ino (V0 LCD, V1 Water %, V2 Intruder LED, V3 Manual Switch).
 */
export function AgriGuardPreviewStage({
  variant = "compact",
}: AgriGuardPreviewStageProps) {
  const [preset, setPreset] = useState<TelemetryPreset>("safe");
  const [manualOff, setManualOff] = useState(false);

  const isExpanded = variant === "expanded";
  const data = resolveTelemetry(preset, manualOff);
  const isFloodCritical = data.waterPercent >= 70;
  const isFloodWarn = data.waterPercent >= 40 && data.waterPercent < 70;
  const isIntruderActive = data.intruderCm !== null && !manualOff;

  // Semi-circle gauge arc math (radius 24, half-circumference ≈ 75.4)
  const arcTotal = 75.4;
  const arcFilled = (Math.min(100, Math.max(0, data.waterPercent)) / 100) * arcTotal;

  const gaugeStroke = isFloodCritical
    ? "#F43F5E"
    : isFloodWarn
      ? "#38BDF8"
      : "#23C48E";

  return (
    <div
      className={`relative flex h-full w-full items-center overflow-hidden select-none ${
        isExpanded
          ? "gap-4 px-5 py-4 sm:gap-6 sm:px-7 sm:py-5"
          : "gap-2.5 px-3 pt-7 pb-2.5 sm:gap-3.5 sm:px-4"
      }`}
    >
      {/* Subtle Studio Backdrop Glow Behind Floating Hardware & Console */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_24%_54%,rgba(35,196,142,0.16),rgba(56,189,248,0.08)_42%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_24%_54%,rgba(35,196,142,0.22),rgba(56,189,248,0.1)_46%,transparent_74%)]"
      />

      {/* LEFT: Background-Free 3D AgriGuard Hardware Unit */}
      <div
        className={`relative z-10 flex h-full shrink-0 flex-col items-center justify-center ${
          isExpanded ? "w-[33%] sm:w-[34%]" : "w-[34%] sm:w-[36%]"
        }`}
      >
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Soft floor shadow beneath tripod stand */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0.5 h-2.5 w-[58%] rounded-full bg-[#0F172A]/25 blur-[5px] dark:bg-black/75"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/projects/agriguard-hardware.png"
            alt="AgriGuard ESP8266 hardware enclosure with HC-SR04 ultrasonic sensor, LEDs, LDR, buzzer, and water-level sensor"
            className="relative z-10 h-full w-auto max-w-full object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.28)] dark:drop-shadow-[0_16px_26px_rgba(0,0,0,0.85)]"
          />
        </div>
      </div>

      {/* RIGHT: Authentic Blynk IoT Dashboard UI/UX Derived Directly From AgriGuard.ino */}
      <div
        className={`relative z-10 flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-[13px] border border-[#23C48E]/26 bg-[#0B111C]/96 text-[#ECFDF5] shadow-[0_16px_36px_-14px_rgba(11,17,28,0.68),inset_0_1px_0_rgba(255,255,255,0.09)] ${
          isExpanded ? "p-3.5 sm:p-4" : "p-2 sm:p-2.5"
        }`}
      >
        {/* Blynk Top Bar: Brand + Online Status + V3 Manual Radar Switch */}
        <div className="flex shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.08] pb-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {/* Blynk signature emerald node emblem */}
            <span
              aria-hidden="true"
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] bg-[#23C48E]/18 text-[9px] font-bold text-[#23C48E] ring-1 ring-[#23C48E]/40"
            >
              B
            </span>
            <div className="min-w-0 leading-none">
              <p
                className={`truncate font-display font-semibold tracking-[-0.015em] text-white ${
                  isExpanded ? "text-[12px]" : "text-[10px]"
                }`}
              >
                AgriGuard
              </p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.1em] text-[#94A3B8]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    manualOff ? "bg-amber-400" : "bg-[#23C48E]"
                  }`}
                />
                <span>{manualOff ? "MAN-OFF" : "Blynk · ESP8266"}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isExpanded && (
              <div
                className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-0.5 sm:inline-flex"
                role="group"
                aria-label="Simulate AgriGuard firmware states"
              >
                {(
                  [
                    { id: "safe", label: "Safe" },
                    { id: "flood", label: "Flood" },
                    { id: "intruder", label: "Intruder" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setPreset(mode.id);
                      if (mode.id === "intruder") setManualOff(false);
                    }}
                    className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] transition-colors ${
                      preset === mode.id
                        ? "bg-[#23C48E] font-semibold text-[#062118]"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            )}

            {/* V3 Manual Radar Switch (BLYNK_WRITE(V3)) */}
            <button
              type="button"
              role="switch"
              aria-checked={!manualOff}
              aria-label="Toggle V3 radar manual switch"
              onClick={() => setManualOff((prev) => !prev)}
              title="V3 Radar Switch (BLYNK_WRITE V3)"
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] transition-colors ${
                manualOff
                  ? "border-amber-400/35 bg-amber-400/12 text-amber-300"
                  : "border-[#23C48E]/45 bg-[#23C48E]/16 text-[#6EE7B7]"
              }`}
            >
              <span>V3</span>
              <span
                className={`inline-flex h-2.5 w-4.5 items-center rounded-full p-[1.5px] transition-colors ${
                  manualOff ? "bg-slate-600" : "bg-[#23C48E]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full bg-white transition-transform ${
                    manualOff ? "translate-x-0" : "translate-x-2"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* V0 WidgetLCD (2x16 character backlit readout) */}
        <div
          className={`relative mt-1.5 shrink-0 rounded-[8px] border border-[#23C48E]/28 bg-[#051814] font-mono shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)] ${
            isExpanded ? "px-3 py-2" : "px-2 py-1"
          }`}
        >
          <span className="absolute top-1 right-1.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#23C48E]/70">
            V0 LCD
          </span>
          <p
            className={`truncate leading-tight tracking-[0.04em] text-[#6EE7B7] ${
              isExpanded ? "text-[11px]" : "text-[8.5px]"
            }`}
          >
            {data.lcdLine1}
          </p>
          <p
            className={`mt-0.5 truncate leading-tight tracking-[0.04em] ${
              isIntruderActive
                ? "font-semibold text-[#FDA4AF]"
                : manualOff
                  ? "text-amber-300"
                  : "text-[#A7F3D0]/85"
            } ${isExpanded ? "text-[11px]" : "text-[8.5px]"}`}
          >
            {data.lcdLine2}
          </p>
        </div>

        {/* Bottom 2-Column Telemetry Grid: V1 Water Gauge + V2 Intruder Radar */}
        <div
          className={`mt-1.5 grid min-h-0 flex-1 grid-cols-2 ${
            isExpanded ? "gap-2.5" : "gap-1.5"
          }`}
        >
          {/* V1: Water Level Gauge (A0 mapped 0–100%) */}
          <div
            className={`flex min-w-0 flex-col justify-between rounded-[9px] border border-white/[0.08] bg-white/[0.03] ${
              isExpanded ? "p-2.5" : "px-2 py-1.5"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-mono text-[7.5px] uppercase tracking-[0.1em] text-[#94A3B8]">
                Water
              </span>
              <span className="font-mono text-[7px] text-[#38BDF8]">V1</span>
            </div>

            <div className="relative my-auto flex items-center justify-center">
              <svg
                viewBox="0 0 60 36"
                aria-hidden="true"
                className={isExpanded ? "h-12 w-20" : "h-8 w-14"}
              >
                <path
                  d="M 6 30 A 24 24 0 0 1 54 30"
                  fill="none"
                  stroke="rgba(148,163,184,0.22)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M 6 30 A 24 24 0 0 1 54 30"
                  fill="none"
                  stroke={gaugeStroke}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${arcFilled} ${arcTotal}`}
                />
              </svg>
              <span
                className={`tabular-clock absolute bottom-0 font-display font-bold leading-none text-white ${
                  isExpanded ? "text-[14px]" : "text-[10.5px]"
                }`}
              >
                {data.waterPercent}%
              </span>
            </div>

            <p
              className={`truncate text-center font-mono text-[7px] uppercase tracking-[0.06em] ${
                isFloodCritical ? "text-[#FDA4AF]" : "text-[#94A3B8]"
              }`}
            >
              {data.waterStatus}
            </p>
          </div>

          {/* V2: Night Security Radar & Intruder LED (HC-SR04 + LDR) */}
          <div
            className={`flex min-w-0 flex-col justify-between rounded-[9px] border border-white/[0.08] bg-white/[0.03] ${
              isExpanded ? "p-2.5" : "px-2 py-1.5"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-mono text-[7.5px] uppercase tracking-[0.1em] text-[#94A3B8]">
                Radar
              </span>
              <span className="font-mono text-[7px] text-[#23C48E]">V2</span>
            </div>

            <div className="my-auto flex items-center justify-center gap-2">
              {/* 180-degree ultrasonic sweep radar mini-graphic */}
              <svg
                viewBox="0 0 56 32"
                aria-hidden="true"
                className={isExpanded ? "h-11 w-16" : "h-7.5 w-11"}
              >
                <path
                  d="M 5 28 A 23 23 0 0 1 51 28"
                  fill="none"
                  stroke="rgba(35,196,142,0.24)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 13 28 A 15 15 0 0 1 43 28"
                  fill="none"
                  stroke={
                    isIntruderActive
                      ? "rgba(244,63,94,0.45)"
                      : "rgba(35,196,142,0.22)"
                  }
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                {!manualOff && (
                  <line
                    x1="28"
                    y1="28"
                    x2={isIntruderActive ? "39" : "44"}
                    y2={isIntruderActive ? "15" : "12"}
                    stroke={isIntruderActive ? "#F43F5E" : "#23C48E"}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                )}
                <circle
                  cx="28"
                  cy="28"
                  r="2.4"
                  fill={
                    manualOff
                      ? "#94A3B8"
                      : isIntruderActive
                        ? "#F43F5E"
                        : "#23C48E"
                  }
                />
                {isIntruderActive && (
                  <circle cx="38" cy="16" r="2.6" fill="#F43F5E" />
                )}
              </svg>

              {/* V2 Status LED */}
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    manualOff
                      ? "bg-slate-600"
                      : isIntruderActive
                        ? "bg-[#F43F5E] shadow-[0_0_10px_rgba(244,63,94,0.9)]"
                        : "bg-[#23C48E] shadow-[0_0_8px_rgba(35,196,142,0.75)]"
                  }`}
                />
                <span className="mt-1 font-mono text-[6.5px] uppercase tracking-[0.08em] text-[#94A3B8]">
                  {isIntruderActive ? "LED 1" : "LED 0"}
                </span>
              </div>
            </div>

            <p
              className={`truncate text-center font-mono text-[7px] uppercase tracking-[0.06em] ${
                isIntruderActive
                  ? "text-[#FDA4AF]"
                  : manualOff
                    ? "text-amber-300"
                    : "text-[#6EE7B7]"
              }`}
            >
              {data.radarStatus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
