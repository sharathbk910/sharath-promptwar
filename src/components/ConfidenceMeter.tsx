import React from "react";
import { Sparkles, ShieldCheck, AlertCircle, HelpCircle } from "lucide-react";

interface ConfidenceMeterProps {
  score: number; // 0 - 100
  showDetails?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ConfidenceMeter({
  score,
  showDetails = true,
  size = "md",
}: ConfidenceMeterProps) {
  // Determine color scheme based on user requirements:
  // red <40, yellow 40–70, green >70
  let colorTheme = {
    bar: "from-rose-600 to-red-500",
    text: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    label: "Low Match Probability",
    badgeBg: "bg-red-950/60",
    badgeText: "text-red-300",
    icon: AlertCircle,
  };

  if (score >= 70) {
    colorTheme = {
      bar: "from-emerald-500 to-teal-400",
      text: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      label: "Strong Match",
      badgeBg: "bg-emerald-950/60",
      badgeText: "text-emerald-300",
      icon: ShieldCheck,
    };
  } else if (score >= 40) {
    colorTheme = {
      bar: "from-amber-500 to-yellow-400",
      text: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      label: "Moderate Match",
      badgeBg: "bg-amber-950/60",
      badgeText: "text-amber-300",
      icon: Sparkles,
    };
  }

  const IconComponent = colorTheme.icon;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <IconComponent className={`w-4 h-4 ${colorTheme.text}`} />
          <span className={`text-xs font-semibold ${colorTheme.text}`}>
            {colorTheme.label}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className={`font-bold font-mono ${colorTheme.text} ${size === 'lg' ? 'text-2xl' : 'text-lg'}`}>
            {score.toFixed(0)}%
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            Score
          </span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full h-2.5 bg-slate-800/90 rounded-full overflow-hidden p-0.5 border border-slate-700/50 shadow-inner">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colorTheme.bar} transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}
