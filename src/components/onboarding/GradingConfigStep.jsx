import { Plus, Trash2, Copy } from "lucide-react";
import {
  configToGradeEntries,
  createEmptyGradeEntry,
  getAvailableGradingPresets,
} from "../../utils/onboardingHelpers";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#0d0d16] px-2.5 py-1.5 text-xs text-white outline-none focus:border-violet-500";

export function GradingConfigStep({ value, validation, onChange }) {
  const presets = getAvailableGradingPresets();
  const selectedPreset = presets.find((preset) => preset.id === value.presetId);
  const presetPreviewEntries = selectedPreset
    ? configToGradeEntries(selectedPreset.config)
    : [];

  const { errors = {}, rowErrors = {} } = validation || {};

  const setMode = (mode) => {
    onChange({ ...value, mode });
  };

  const handleSelectPreset = (presetId) => {
    onChange({ ...value, mode: "preset", presetId });
  };

  const handleCustomNameChange = (event) => {
    onChange({ ...value, customName: event.target.value });
  };

  const handleUpdateRow = (rowId, field, nextVal) => {
    const updated = value.customEntries.map((entry) => {
      if (entry.id !== rowId) return entry;
      const nextEntry = { ...entry, [field]: nextVal };
      if (field === "countsTowardsGPA" && !nextVal && nextEntry.gradePoints === "") {
        nextEntry.gradePoints = "";
      }
      return nextEntry;
    });
    onChange({ ...value, customEntries: updated });
  };

  const handleAddRow = () => {
    onChange({
      ...value,
      customEntries: [
        ...value.customEntries,
        createEmptyGradeEntry(`${Date.now()}-${value.customEntries.length}`),
      ],
    });
  };

  const handleRemoveRow = (rowId) => {
  if (value.customEntries.length <= 1) return;

  onChange({
    ...value,
    customEntries: value.customEntries.filter((entry) => entry.id !== rowId),
  });
};

  const handleClonePresetToCustom = (preset) => {
    onChange({
      ...value,
      mode: "custom",
      customName: `${preset.label} (Custom)`,
      customEntries: configToGradeEntries(preset.config),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Grading configuration</h3>
        <p className="mt-1 text-xs text-slate-400">
          Choose an existing grading preset or define your university&apos;s exact grading rules.
        </p>
      </div>

      {/* Mode toggle */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("preset")}
          className={`rounded-xl border p-4 text-left transition ${
            value.mode === "preset"
              ? "border-violet-500/50 bg-violet-600/15"
              : "border-white/10 bg-[#0d0d16]/60 hover:border-white/20"
          }`}
        >
          <p className="text-sm font-semibold text-white">
            Use existing grading preset
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Pick a pre-configured scale without modifying the shared preset.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode("custom")}
          className={`rounded-xl border p-4 text-left transition ${
            value.mode === "custom"
              ? "border-violet-500/50 bg-violet-600/15"
              : "border-white/10 bg-[#0d0d16]/60 hover:border-white/20"
          }`}
        >
          <p className="text-sm font-semibold text-white">
            Create custom grading system
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Configure custom symbols, points, GPA inclusion, earned credits, and makeup rules.
          </p>
        </button>
      </div>

      {errors.general && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errors.general}
        </p>
      )}

      {value.mode === "preset" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {presets.map((preset) => {
              const isSelected = value.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-violet-500 bg-violet-600/15"
                      : "border-white/10 bg-[#0d0d16] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">
                      {preset.label}
                    </p>
                    <span className="rounded-md bg-white/8 px-2 py-0.5 text-[10px] text-slate-300">
                      {preset.config.scale}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
          {errors.presetId && (
            <p className="text-xs text-rose-400">{errors.presetId}</p>
          )}

          {selectedPreset && (
            <div className="rounded-xl border border-white/8 bg-[#0d0d16] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-300">
                  Preset preview: {selectedPreset.label}
                </p>
                <button
                  type="button"
                  onClick={() => handleClonePresetToCustom(selectedPreset)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200"
                >
                  <Copy size={13} />
                  Customize a copy
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {presetPreviewEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-white/8 bg-[#151522] px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-white">
                      {entry.symbol}
                    </span>
                    <span className="mx-1.5 text-slate-600">·</span>
                    <span className="text-violet-300">
                      {entry.countsTowardsGPA ? `${entry.gradePoints} pts` : "Non-GPA"}
                    </span>
                    {!entry.earnsCredits && (
                      <span className="ml-1.5 text-[10px] text-rose-400">
                        (No credit)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Grading system name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={value.customName}
              onChange={handleCustomNameChange}
              placeholder="e.g., University 4.0 Scale"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500 sm:max-w-md"
            />
            {errors.customName && (
              <p className="mt-1.5 text-xs text-rose-400">{errors.customName}</p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">
                Grade entries ({value.customEntries.length})
              </p>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:bg-violet-600/30"
              >
                <Plus size={14} />
                Add grade
              </button>
            </div>

            <div className="space-y-2.5">
              {value.customEntries.map((entry) => {
                const entryErrs = rowErrors[entry.id] || [];
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border p-3 ${
                      entryErrs.length > 0
                        ? "border-rose-500/40 bg-rose-500/5"
                        : "border-white/8 bg-[#0d0d16]"
                    }`}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-12 sm:items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400">
                          Symbol
                        </label>
                        <input
                          type="text"
                          value={entry.symbol}
                          onChange={(e) =>
                            handleUpdateRow(entry.id, "symbol", e.target.value)
                          }
                          placeholder="e.g., A+"
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400">
                          Points
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={entry.gradePoints}
                          onChange={(e) =>
                            handleUpdateRow(
                              entry.id,
                              "gradePoints",
                              e.target.value
                            )
                          }
                          placeholder={entry.countsTowardsGPA ? "e.g., 9" : "None"}
                          className={`mt-1 ${inputClass}`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400">
                          Status
                        </label>
                        <select
                          value={entry.status}
                          onChange={(e) =>
                            handleUpdateRow(entry.id, "status", e.target.value)
                          }
                          className={`mt-1 ${inputClass}`}
                        >
                          <option value="Pass">Pass</option>
                          <option value="Fail">Fail</option>
                          <option value="Satisfactory">Satisfactory</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 sm:col-span-5 sm:pb-1">
                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={entry.countsTowardsGPA}
                            onChange={(e) =>
                              handleUpdateRow(
                                entry.id,
                                "countsTowardsGPA",
                                e.target.checked
                              )
                            }
                            className="accent-violet-500"
                          />
                          Counts in GPA
                        </label>

                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={entry.earnsCredits}
                            onChange={(e) =>
                              handleUpdateRow(
                                entry.id,
                                "earnsCredits",
                                e.target.checked
                              )
                            }
                            className="accent-violet-500"
                          />
                          Earns credit
                        </label>

                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={entry.makeupRequired}
                            onChange={(e) =>
                              handleUpdateRow(
                                entry.id,
                                "makeupRequired",
                                e.target.checked
                              )
                            }
                            className="accent-violet-500"
                          />
                          Makeup
                        </label>
                      </div>

                      <div className="flex justify-end sm:col-span-1">
                        <button
  type="button"
  onClick={() => handleRemoveRow(entry.id)}
  disabled={value.customEntries.length <= 1}
  aria-label={`Remove grade ${entry.symbol || "entry"}`}
  title={
    value.customEntries.length <= 1
      ? "At least one grade entry is required"
      : "Remove grade"
  }
  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {entryErrs.length > 0 && (
                      <p className="mt-2 text-xs text-rose-400">
                        {entryErrs.join(" ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
