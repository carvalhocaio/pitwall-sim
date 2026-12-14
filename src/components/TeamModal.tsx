import { useState } from "react";

import { TEAM_COLOR_PRESETS } from "../engine/roster";
import type { TeamCustomization } from "../engine/types";
import type { Copy } from "../i18n/translations";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-[#2B3544] bg-[#10151D] p-5 shadow-2xl"
      >
        <h2 className="text-base font-bold text-slate-100">{copy.customizeTitle}</h2>

        <div className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-mono text-[11px] text-slate-400">
              {copy.teamNameLabel}
            </label>
            <input
              type="text"
              maxLength={24}
              value={form.teamName}
              onChange={(e) => setForm({ ...form, teamName: e.target.value })}
              className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] text-slate-400">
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
                      ? "scale-110 border-white"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>
          </div>

          {/* Driver 1 */}
          <div className="grid grid-cols-[1fr_72px_62px] gap-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.driver1Label}
              </label>
              <input
                type="text"
                maxLength={20}
                value={form.driver1Name}
                onChange={(e) => setForm({ ...form, driver1Name: e.target.value })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2.5 py-1.5 text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.codeLabel}
              </label>
              <input
                type="text"
                maxLength={3}
                value={form.driver1Code}
                onChange={(e) => setForm({ ...form, driver1Code: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2.5 py-1.5 font-mono uppercase text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.numberLabel}
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.driver1Number}
                onChange={(e) => setForm({ ...form, driver1Number: Number(e.target.value) || 11 })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2 py-1.5 font-mono text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Driver 2 */}
          <div className="grid grid-cols-[1fr_72px_62px] gap-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.driver2Label}
              </label>
              <input
                type="text"
                maxLength={20}
                value={form.driver2Name}
                onChange={(e) => setForm({ ...form, driver2Name: e.target.value })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2.5 py-1.5 text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.codeLabel}
              </label>
              <input
                type="text"
                maxLength={3}
                value={form.driver2Code}
                onChange={(e) => setForm({ ...form, driver2Code: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2.5 py-1.5 font-mono uppercase text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">
                {copy.numberLabel}
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.driver2Number}
                onChange={(e) => setForm({ ...form, driver2Number: Number(e.target.value) || 27 })}
                className="w-full rounded-lg border border-[#283241] bg-[#090B0E] px-2 py-1.5 font-mono text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#283241] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            {copy.cancel}
          </button>
          <button
            type="submit"
            className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {copy.saveAndRestart}
          </button>
        </div>
      </form>
    </div>
  );
}
