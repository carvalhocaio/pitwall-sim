import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TEAM_COLOR_PRESETS } from "@/engine/roster";
import type { TeamCustomization } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

interface TeamModalProps {
  initial: TeamCustomization;
  onSave: (team: TeamCustomization) => void;
  onClose: () => void;
  copy: Copy;
}

export function TeamModal({ initial, onSave, onClose, copy }: TeamModalProps) {
  const [form, setForm] = useState<TeamCustomization>(initial);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      driver1Code: form.driver1Code.toUpperCase().slice(0, 3) || "CAR",
      driver2Code: form.driver2Code.toUpperCase().slice(0, 3) || "HIN",
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle>{copy.customizeTitle}</DialogTitle>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
              {copy.teamNameLabel}
            </label>
            <input
              type="text"
              maxLength={24}
              value={form.teamName}
              onChange={(e) => setForm({ ...form, teamName: e.target.value })}
              className="w-full border border-(--border) bg-(--surface) px-3 py-2 text-sm text-(--text) outline-none focus:border-(--accent)"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase text-(--dim)">
              {copy.teamColorLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {TEAM_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.label}
                  onClick={() => setForm({ ...form, primaryColor: preset.hex })}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    form.primaryColor === preset.hex
                      ? "scale-110 border-(--text)"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_72px_62px] gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.driver1Label}
              </label>
              <input
                type="text"
                maxLength={20}
                value={form.driver1Name}
                onChange={(e) => setForm({ ...form, driver1Name: e.target.value })}
                className="w-full border border-(--border) bg-(--surface) px-2.5 py-1.5 text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.codeLabel}
              </label>
              <input
                type="text"
                maxLength={3}
                value={form.driver1Code}
                onChange={(e) =>
                  setForm({ ...form, driver1Code: e.target.value.toUpperCase() })
                }
                className="w-full border border-(--border) bg-(--surface) px-2.5 py-1.5 font-mono uppercase text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.numberLabel}
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.driver1Number}
                onChange={(e) =>
                  setForm({ ...form, driver1Number: Number(e.target.value) || 11 })
                }
                className="w-full border border-(--border) bg-(--surface) px-2 py-1.5 font-mono text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_72px_62px] gap-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.driver2Label}
              </label>
              <input
                type="text"
                maxLength={20}
                value={form.driver2Name}
                onChange={(e) => setForm({ ...form, driver2Name: e.target.value })}
                className="w-full border border-(--border) bg-(--surface) px-2.5 py-1.5 text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.codeLabel}
              </label>
              <input
                type="text"
                maxLength={3}
                value={form.driver2Code}
                onChange={(e) =>
                  setForm({ ...form, driver2Code: e.target.value.toUpperCase() })
                }
                className="w-full border border-(--border) bg-(--surface) px-2.5 py-1.5 font-mono uppercase text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-(--dim)">
                {copy.numberLabel}
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.driver2Number}
                onChange={(e) =>
                  setForm({ ...form, driver2Number: Number(e.target.value) || 27 })
                }
                className="w-full border border-(--border) bg-(--surface) px-2 py-1.5 font-mono text-(--text) outline-none focus:border-(--accent)"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-dashed border-(--border) pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              {copy.cancel}
            </Button>
            <Button type="submit" variant="accent">
              {copy.saveAndRestart}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
