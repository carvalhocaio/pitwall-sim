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
    <div className="flex min-h-0 flex-1 flex-col border border-(--border) bg-(--bg)">
      <div className="flex shrink-0 items-center gap-2 border-b border-(--border) bg-(--surface) px-3 py-1.5 font-mono">
        <Radio className="h-3.5 w-3.5 text-(--accent)" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text)">
          {copy.radioTitle}
        </span>
      </div>
      <div className="min-h-[72px] flex-1 divide-y divide-(--border) overflow-y-auto px-3 py-1 font-mono text-[10px] xl:max-h-none max-h-28">
        {messages.slice(0, 12).map((msg) => {
          const tone =
            msg.severity === "critical"
              ? "text-(--accent)"
              : msg.severity === "warning"
                ? "text-(--cyan)"
                : msg.severity === "success"
                  ? "text-(--emerald)"
                  : "text-(--text)";
          return (
            <div key={msg.id} className="flex items-baseline gap-2 py-1">
              <span className="tabular shrink-0 text-[9px] text-(--dim)">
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
