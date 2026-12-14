import { Radio } from "lucide-react";

import type { RadioMessage } from "../engine/types";
import { type Copy, type Lang, formatRadioMessage } from "../i18n/translations";

interface RadioFeedProps {
  messages: RadioMessage[];
  lang: Lang;
  copy: Copy;
}

export function RadioFeed({ messages, lang, copy }: RadioFeedProps) {
  return (
    <div className="rounded-xl border border-[#232B36] bg-[#0E1218]/90">
      <div className="flex items-center gap-2 border-b border-[#1E2530] px-3.5 py-2">
        <Radio className="h-3.5 w-3.5 text-amber-400" />
        <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-200">
          {copy.radioTitle}
        </span>
      </div>
      <div className="max-h-32 divide-y divide-[#171D26] overflow-y-auto px-3.5 py-1 font-mono text-[11px]">
        {messages.slice(0, 12).map((msg) => {
          const tone =
            msg.severity === "critical"
              ? "text-amber-300"
              : msg.severity === "warning"
                ? "text-sky-300"
                : msg.severity === "success"
                  ? "text-emerald-300"
                  : "text-slate-300";
          return (
            <div key={msg.id} className="flex items-baseline gap-2.5 py-1.5">
              <span className="shrink-0 text-[10px] tabular-nums text-slate-500">
                L{String(msg.lap).padStart(2, "0")}
              </span>
              <span className={tone}>{formatRadioMessage(msg, lang)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
