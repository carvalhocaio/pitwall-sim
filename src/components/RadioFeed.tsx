import { Radio } from "lucide-react";

import type { RadioMessage } from "@/engine/types";
import { type Copy, type Lang, formatRadioMessage } from "@/i18n/translations";

interface RadioFeedProps {
  messages: RadioMessage[];
  lang: Lang;
  copy: Copy;
}

export function RadioFeed({ messages, lang, copy }: RadioFeedProps) {
  return (
    <div className="border border-(--border) bg-(--bg)">
      <div className="flex items-center gap-2 border-b border-(--border) bg-(--surface) px-3 py-2 font-mono">
        <Radio className="h-3.5 w-3.5 text-(--accent)" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text)">
          {copy.radioTitle}
        </span>
      </div>
      <div className="max-h-[340px] divide-y divide-(--border) overflow-y-auto px-3 py-1 font-mono text-[11px]">
        {messages.slice(0, 16).map((msg) => {
          const tone =
            msg.severity === "critical"
              ? "text-(--accent)"
              : msg.severity === "warning"
                ? "text-(--cyan)"
                : msg.severity === "success"
                  ? "text-(--emerald)"
                  : "text-(--text)";
          return (
            <div key={msg.id} className="flex items-baseline gap-2.5 py-2">
              <span className="tabular shrink-0 text-[10px] text-(--dim)">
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
