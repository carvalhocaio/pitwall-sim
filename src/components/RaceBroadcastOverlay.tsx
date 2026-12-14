import { Flag, Zap } from "lucide-react";

import type { Copy } from "../i18n/translations";

export type LightsPhase = null | 1 | 2 | 3 | 4 | 5 | "OUT";

export type BroadcastEventKind =
  | "GREEN"
  | "SC"
  | "SC_IN"
  | "VSC"
  | "LAST_10"
  | "FINAL_LAP"
  | "FASTEST_LAP"
  | "CHECKERED";

export interface BroadcastBanner {
  id: string;
  kind: BroadcastEventKind;
  detail?: string;
}

interface RaceBroadcastOverlayProps {
  lightsPhase: LightsPhase;
  onSkipLights: () => void;
  banner: BroadcastBanner | null;
  copy: Copy;
}

function CheckeredFlagSvg() {
  const squares: Array<{ x: number; y: number; light: boolean }> = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      squares.push({
        x: col * 6,
        y: row * 5,
        light: (row + col) % 2 === 0,
      });
    }
  }
  return (
    <svg
      viewBox="0 0 36 20"
      className="animate-checkered-wave h-5 w-9 shrink-0 rounded-sm border border-slate-500/60 shadow-sm"
    >
      {squares.map((sq, i) => (
        <rect
          key={i}
          x={sq.x}
          y={sq.y}
          width={6}
          height={5}
          fill={sq.light ? "#F8FAFC" : "#0F172A"}
        />
      ))}
    </svg>
  );
}

export function RaceBroadcastOverlay({
  lightsPhase,
  onSkipLights,
  banner,
  copy,
}: RaceBroadcastOverlayProps) {
  const litCount =
    typeof lightsPhase === "number" ? lightsPhase : 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-start p-3">
      {/* 5 Red Starting Lights Gantry */}
      {lightsPhase !== null && (
        <button
          type="button"
          onClick={onSkipLights}
          className="pointer-events-auto mt-2 flex flex-col items-center gap-2 rounded-xl border border-[#2B3544] bg-[#090B0E]/95 px-5 py-3 shadow-2xl backdrop-blur transition hover:border-slate-500"
        >
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map((idx) => {
              const isLit = litCount >= idx;
              return (
                <div
                  key={idx}
                  className="flex flex-col gap-1.5 rounded-md border border-[#1E2633] bg-[#0F141C] p-1.5"
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full transition-all duration-150 ${
                      isLit
                        ? "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.95)]"
                        : "bg-[#231519]"
                    }`}
                  />
                  <span
                    className={`h-3.5 w-3.5 rounded-full transition-all duration-150 ${
                      isLit
                        ? "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.95)]"
                        : "bg-[#231519]"
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider">
            <span
              className={
                lightsPhase === "OUT" ? "text-emerald-400" : "text-slate-200"
              }
            >
              {lightsPhase === "OUT" ? copy.lightsOut : copy.lightsReady}
            </span>
            {lightsPhase !== "OUT" && (
              <span className="text-[10px] font-normal text-slate-500">
                · {copy.skipLights}
              </span>
            )}
          </div>
        </button>
      )}

      {/* F1 TV Event Broadcast Banner */}
      {lightsPhase === null && banner && (
        <div
          key={banner.id}
          className={`animate-f1-banner mt-1 flex items-center gap-2.5 border px-4 py-2 font-mono shadow-xl backdrop-blur ${
            banner.kind === "SC" || banner.kind === "VSC" || banner.kind === "SC_IN"
              ? "bg-hazard-stripes border-amber-400/70 bg-[#14110A]/95 text-amber-200"
              : banner.kind === "GREEN"
                ? "border-emerald-400/70 bg-[#0A1812]/95 text-emerald-200"
                : banner.kind === "FASTEST_LAP"
                  ? "border-purple-400/70 bg-[#160F24]/95 text-purple-200"
                  : banner.kind === "FINAL_LAP"
                    ? "border-slate-200/70 bg-[#121720]/95 text-white"
                    : banner.kind === "CHECKERED"
                      ? "border-slate-200/80 bg-[#0E131B]/95 text-white"
                      : "border-amber-500/45 bg-[#11161F]/95 text-amber-200"
          }`}
        >
          {banner.kind === "CHECKERED" ? (
            <CheckeredFlagSvg />
          ) : banner.kind === "FASTEST_LAP" ? (
            <Zap className="h-4 w-4 text-purple-300" />
          ) : (
            <Flag className="h-4 w-4 shrink-0" />
          )}

          <div className="flex items-center gap-2 text-xs font-bold tracking-wider">
            <span>
              {banner.kind === "SC"
                ? copy.flagSc
                : banner.kind === "SC_IN"
                  ? copy.scInThisLap
                  : banner.kind === "VSC"
                    ? copy.flagVsc
                    : banner.kind === "GREEN"
                      ? copy.flagGreen
                      : banner.kind === "LAST_10"
                        ? copy.last10Laps
                        : banner.kind === "FINAL_LAP"
                          ? copy.finalLap
                          : banner.kind === "FASTEST_LAP"
                            ? copy.newFastestLap
                            : copy.checkeredWave}
            </span>
            {banner.detail && (
              <span className="rounded bg-black/35 px-1.5 py-0.5 text-[11px] font-semibold text-slate-100">
                {banner.detail}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
