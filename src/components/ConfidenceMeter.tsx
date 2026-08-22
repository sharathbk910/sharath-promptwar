"use client";

import React from "react";

interface ConfidenceArcProps {
  score: number; // 0 – 100
  size?: "sm" | "md" | "lg";
}

/**
 * Radial arc gauge — BackToYou AI signature visual element.
 * Gradient: --lost (low) → --brand (mid) → --found (high)
 * Displays the AI Match Score in JetBrains Mono at centre.
 * Supports light & dark mode dynamically.
 */
export function ConfidenceArc({ score, size = "md" }: ConfidenceArcProps) {
  const clampedScore = Math.min(100, Math.max(0, score));

  // Dimensions by size
  const dims = {
    sm: { wh: 68,  stroke: 5, textSize: "12px", labelSize: "8px"  },
    md: { wh: 104, stroke: 7, textSize: "19px", labelSize: "10px" },
    lg: { wh: 136, stroke: 9, textSize: "25px", labelSize: "11px" },
  }[size];

  const { wh, stroke, textSize, labelSize } = dims;
  const r = (wh - stroke) / 2;
  const cx = wh / 2;
  const cy = wh / 2;

  const arcAngle = 300; // degrees
  const startAngle = 210; // degrees from 3 o'clock
  const circumference = 2 * Math.PI * r;
  const arcLength = (arcAngle / 360) * circumference;
  const dashOffset = arcLength - (clampedScore / 100) * arcLength;

  function polarToCartesian(angleDeg: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeArc(startDeg: number, endDeg: number) {
    const s = polarToCartesian(startDeg);
    const e = polarToCartesian(endDeg);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  }

  const trackPath = describeArc(startAngle, startAngle + arcAngle);
  const gradientId = `arc-grad-${size}-${Math.round(clampedScore)}`;

  let label = "Low Match";
  let labelColor = "var(--lost)";
  if (clampedScore >= 70) { label = "Strong Match"; labelColor = "var(--found)"; }
  else if (clampedScore >= 40) { label = "Moderate Match"; labelColor = "var(--brand)"; }

  return (
    <div className="confidence-arc-wrap" aria-label={`AI Match Score: ${clampedScore}%`}>
      <span
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: "11px",
          fontWeight: 700,
          color: "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          lineHeight: 1,
        }}
      >
        AI Match Score
      </span>

      <svg
        width={wh}
        height={wh}
        viewBox={`0 0 ${wh} ${wh}`}
        role="img"
        aria-hidden="true"
        style={{ overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="var(--lost)" />
            <stop offset="50%"  stopColor="var(--brand)" />
            <stop offset="100%" stopColor="var(--found)" />
          </linearGradient>
        </defs>

        {/* Track (background) */}
        <path
          d={trackPath}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          strokeLinecap="round"
          style={{ opacity: 0.8 }}
        />

        {/* Fill arc */}
        <path
          d={trackPath}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />

        {/* Score text */}
        <text
          x={cx}
          y={cy + 6}
          textAnchor="middle"
          fontFamily="'JetBrains Mono', monospace"
          fontSize={textSize}
          fontWeight="600"
          fill="var(--ink)"
        >
          {Math.round(clampedScore)}%
        </text>
      </svg>

      {/* Label below the arc */}
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: labelSize,
          fontWeight: 700,
          color: labelColor,
          letterSpacing: "0.04em",
          textTransform: "uppercase" as const,
          lineHeight: 1,
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function ConfidenceMeter({
  score,
  size = "md",
}: {
  score: number;
  showDetails?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  return <ConfidenceArc score={score} size={size} />;
}
