import type {
  CourtRank,
  ProjectBlueprintKind,
  ProjectSuit,
} from "@/data/portfolio";

export function SuitGlyph({
  suit,
  className = "h-5 w-5",
  solid = false,
}: {
  suit: ProjectSuit;
  className?: string;
  solid?: boolean;
}) {
  switch (suit) {
    case "spades":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3C9.2 6.8 5 10 5 13.7C5 16 6.8 17.6 8.8 17.6C10.1 17.6 11.1 17 11.6 16.1C11.4 18.2 10.7 19.7 9.4 20.8H14.6C13.3 19.7 12.6 18.2 12.4 16.1C12.9 17 13.9 17.6 15.2 17.6C17.2 17.6 19 16 19 13.7C19 10 14.8 6.8 12 3Z"
            fill="currentColor"
            fillOpacity={solid ? "1" : "0.16"}
            stroke={solid ? "none" : "currentColor"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {!solid && <circle cx="12" cy="11.6" r="1.25" fill="currentColor" />}
        </svg>
      );
    case "hearts":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20.2C12 20.2 4.5 15.4 4.5 9.8C4.5 7.1 6.6 5.2 9 5.2C10.5 5.2 11.5 6 12 7C12.5 6 13.5 5.2 15 5.2C17.4 5.2 19.5 7.1 19.5 9.8C19.5 15.4 12 20.2 12 20.2Z"
            fill="currentColor"
            fillOpacity={solid ? "1" : "0.16"}
            stroke={solid ? "none" : "currentColor"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {!solid && (
            <path
              d="M12 10.2L13.3 11.8L12 13.4L10.7 11.8L12 10.2Z"
              fill="currentColor"
            />
          )}
        </svg>
      );
    case "diamonds":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.2L19 12L12 20.8L5 12L12 3.2Z"
            fill="currentColor"
            fillOpacity={solid ? "1" : "0.16"}
            stroke={solid ? "none" : "currentColor"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {!solid && (
            <path
              d="M12 8.2L15 12L12 15.8L9 12L12 8.2Z"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.7"
            />
          )}
        </svg>
      );
    case "clubs":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4.2C10.1 4.2 8.6 5.7 8.6 7.5C8.6 8.3 8.9 9 9.4 9.6C8.8 9.4 8.2 9.2 7.5 9.2C5.7 9.2 4.3 10.7 4.3 12.5C4.3 14.3 5.7 15.8 7.6 15.8C9 15.8 10.3 14.9 10.8 13.7C11.1 16.5 10.5 18.8 9.2 20.5H14.8C13.5 18.8 12.9 16.5 13.2 13.7C13.7 14.9 15 15.8 16.4 15.8C18.3 15.8 19.7 14.3 19.7 12.5C19.7 10.7 18.3 9.2 16.5 9.2C15.8 9.2 15.2 9.4 14.6 9.6C15.1 9 15.4 8.3 15.4 7.5C15.4 5.7 13.9 4.2 12 4.2Z"
            fill="currentColor"
            fillOpacity={solid ? "1" : "0.16"}
            stroke={solid ? "none" : "currentColor"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {!solid && <circle cx="12" cy="11.2" r="1.2" fill="currentColor" />}
        </svg>
      );
  }
}

/**
 * Architectural technical-blueprint preview cover matching the Hero's illuminated obsidian,
 * orbital ring geometry, and restrained cyan/violet palette for projects without a static image yet.
 */
export function ProjectCoverBlueprint({
  kind,
  suit,
  courtRank,
  accentTone,
  minimal = false,
}: {
  kind: ProjectBlueprintKind;
  suit: ProjectSuit;
  courtRank?: CourtRank;
  accentTone: "cyan" | "violet";
  minimal?: boolean;
}) {
  const primary = accentTone === "cyan" ? "var(--accent-cyan)" : "var(--accent-violet)";
  const secondary = accentTone === "cyan" ? "var(--accent-violet)" : "var(--accent-cyan)";

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--surface-inset)]">
      {/* Subtle Hero-matched ambient sapphire/plum glow */}
      <div
        aria-hidden="true"
        style={{
          background:
            accentTone === "cyan"
              ? "radial-gradient(62% 72% at 24% 28%, rgba(56, 189, 248, 0.16), transparent 68%), radial-gradient(52% 66% at 80% 78%, rgba(139, 92, 246, 0.14), transparent 72%)"
              : "radial-gradient(62% 72% at 76% 28%, rgba(139, 92, 246, 0.17), transparent 68%), radial-gradient(52% 66% at 22% 78%, rgba(56, 189, 248, 0.13), transparent 72%)",
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Bespoke schematic SVG per project domain */}
      <svg
        viewBox="0 0 640 280"
        fill="none"
        className="relative z-10 h-full w-full"
        aria-hidden="true"
      >
        {/* Subtle orbital reference arcs echoing Hero armillary sphere */}
        <circle
          cx="320"
          cy="140"
          r="98"
          stroke="currentColor"
          strokeOpacity="0.09"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="320"
          cy="140"
          rx="168"
          ry="58"
          transform="rotate(-11 320 140)"
          stroke="currentColor"
          strokeOpacity="0.08"
        />

        {kind === "telemetry" && (
          <g>
            {/* Engine telemetry waveform + rule-based inference nodes */}
            <path
              d="M72 162 L134 162 L156 122 L176 184 L198 94 L222 174 L244 148 L294 148 L322 108 L348 182 L374 128 L398 156 L472 156 L500 118 L522 156 L568 156"
              stroke={primary}
              strokeWidth="1.8"
              strokeOpacity="0.82"
              strokeLinejoin="round"
            />
            <path
              d="M72 186 C160 176, 224 128, 320 144 C416 160, 484 114, 568 124"
              stroke={secondary}
              strokeWidth="1.15"
              strokeOpacity="0.55"
              strokeDasharray="4 4"
            />
            {[
              [198, 94],
              [322, 108],
              [500, 118],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="7" stroke={primary} strokeOpacity="0.45" />
                <circle cx={x} cy={y} r="2.6" fill={primary} />
              </g>
            ))}
          </g>
        )}

        {kind === "ocr" && (
          <g>
            {/* License plate detection reticle + OCR character segmentation */}
            <rect
              x="196"
              y="92"
              width="248"
              height="96"
              rx="10"
              stroke={primary}
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            <path
              d="M174 110 V76 H208 M466 110 V76 H432 M174 170 V204 H208 M466 170 V204 H432"
              stroke={secondary}
              strokeWidth="1.8"
              strokeOpacity="0.78"
            />
            {[224, 260, 296, 344, 380].map((x, idx) => (
              <rect
                key={idx}
                x={x}
                y="118"
                width="26"
                height="44"
                rx="4"
                stroke={idx < 3 ? primary : secondary}
                strokeOpacity="0.55"
                fill={idx < 3 ? primary : secondary}
                fillOpacity="0.08"
              />
            ))}
            <line
              x1="184"
              y1="140"
              x2="456"
              y2="140"
              stroke={primary}
              strokeOpacity="0.45"
              strokeDasharray="5 5"
            />
          </g>
        )}

        {kind === "monitoring" && (
          <g>
            {/* Linked-list / queue / stack node chain + coping trend curve */}
            {[150, 262, 374, 486].map((x, i) => (
              <g key={i}>
                <rect
                  x={x - 32}
                  y="114"
                  width="64"
                  height="52"
                  rx="8"
                  stroke={i % 2 === 0 ? primary : secondary}
                  strokeOpacity="0.65"
                  fill={i % 2 === 0 ? primary : secondary}
                  fillOpacity="0.08"
                />
                <circle
                  cx={x + 14}
                  cy="140"
                  r="3"
                  fill={i % 2 === 0 ? primary : secondary}
                />
                {i < 3 && (
                  <line
                    x1={x + 32}
                    y1="140"
                    x2={x + 80}
                    y2="140"
                    stroke="currentColor"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />
                )}
              </g>
            ))}
            <path
              d="M118 206 Q230 184 320 198 T522 174"
              stroke={secondary}
              strokeWidth="1.4"
              strokeOpacity="0.6"
            />
          </g>
        )}

        {kind === "iot" && (
          <g>
            {/* ESP8266 central hub broadcasting to field sensor nodes */}
            <circle cx="320" cy="140" r="24" stroke={primary} strokeWidth="1.5" fill={primary} fillOpacity="0.1" />
            <circle cx="320" cy="140" r="46" stroke={primary} strokeOpacity="0.32" strokeDasharray="4 4" />
            <circle cx="320" cy="140" r="72" stroke={secondary} strokeOpacity="0.22" />
            {[
              [172, 86],
              [468, 92],
              [186, 198],
              [462, 192],
            ].map(([x, y], i) => (
              <g key={i}>
                <line
                  x1="320"
                  y1="140"
                  x2={x}
                  y2={y}
                  stroke={i % 2 === 0 ? primary : secondary}
                  strokeOpacity="0.35"
                  strokeDasharray="3 5"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="9"
                  stroke={i % 2 === 0 ? primary : secondary}
                  strokeOpacity="0.72"
                  fill={i % 2 === 0 ? primary : secondary}
                  fillOpacity="0.12"
                />
                <circle cx={x} cy={y} r="2.6" fill={i % 2 === 0 ? primary : secondary} />
              </g>
            ))}
          </g>
        )}

        {kind === "nlp" && (
          <g>
            {/* Review stream filtering prism into structured sentiment bars */}
            <path
              d="M110 104 L268 134 M110 140 L268 140 M110 176 L268 146"
              stroke="currentColor"
              strokeOpacity="0.26"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <polygon
              points="318,86 364,140 318,194 272,140"
              stroke={primary}
              strokeWidth="1.5"
              fill={primary}
              fillOpacity="0.1"
            />
            {[
              [426, 98, 96, primary],
              [426, 128, 72, secondary],
              [426, 158, 110, primary],
            ].map(([x, y, w, c], i) => (
              <rect
                key={i}
                x={Number(x)}
                y={Number(y)}
                width={Number(w)}
                height="16"
                rx="4"
                stroke={String(c)}
                strokeOpacity="0.7"
                fill={String(c)}
                fillOpacity="0.14"
              />
            ))}
          </g>
        )}

        {kind === "rubric" && (
          <g>
            {/* PDF document transforming into structured rubric exam grid */}
            <rect
              x="166"
              y="84"
              width="104"
              height="112"
              rx="8"
              stroke={primary}
              strokeOpacity="0.65"
              fill={primary}
              fillOpacity="0.08"
            />
            {[108, 128, 148, 168].map((y, i) => (
              <line
                key={i}
                x1="186"
                y1={y}
                x2={i % 2 === 0 ? 250 : 234}
                y2={y}
                stroke={primary}
                strokeOpacity="0.48"
                strokeWidth="1.4"
              />
            ))}
            <line
              x1="286"
              y1="140"
              x2="348"
              y2="140"
              stroke={secondary}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {[0, 1, 2].map((row) =>
              [0, 1].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={368 + col * 58}
                  y={90 + row * 36}
                  width="48"
                  height="26"
                  rx="5"
                  stroke={col === 0 ? primary : secondary}
                  strokeOpacity="0.6"
                  fill={col === 0 ? primary : secondary}
                  fillOpacity="0.1"
                />
              ))
            )}
          </g>
        )}

        {kind === "voice" && (
          <g>
            {/* Acoustic voice pitch waveform + judge scorecard bars */}
            {[
              26, 48, 34, 72, 92, 54, 108, 66, 86, 44, 76, 38, 56, 30,
            ].map((h, i) => (
              <rect
                key={i}
                x={152 + i * 24}
                y={140 - h / 2}
                width="9"
                height={h}
                rx="4.5"
                fill={i % 2 === 0 ? primary : secondary}
                fillOpacity={0.28 + (h / 108) * 0.48}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Subtle corner playing-card watermark inside the preview stage */}
      {!minimal && (
        <>
          <div className="pointer-events-none absolute top-3 left-3.5 z-20 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            <SuitGlyph
              suit={suit}
              className="h-3.5 w-3.5 text-[var(--text-secondary)]"
            />
            {courtRank && (
              <span className="text-[var(--text-secondary)]">{courtRank}</span>
            )}
          </div>

          <div className="pointer-events-none absolute right-3.5 bottom-3 z-20 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            System Blueprint
          </div>
        </>
      )}
    </div>
  );
}
