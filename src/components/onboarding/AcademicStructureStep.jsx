
const inputBaseClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500";

export function AcademicStructureStep({ values, errors, onChange }) {
  const current = Number(values.currentSemester);
  const total = Number(values.totalSemesters);

  const showSummary =
    Number.isInteger(current) &&
    Number.isInteger(total) &&
    current >= 1 &&
    total >= current;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Academic structure</h3>
        <p className="mt-1 text-xs text-slate-400">
          Specify your programme&apos;s semester count and which semester you are currently in.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Total semesters in programme <span className="text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="1"
            max="24"
            step="1"
            value={values.totalSemesters}
            onChange={(e) => onChange("totalSemesters", e.target.value)}
            placeholder="e.g., 8"
            className={inputBaseClass}
          />
          {errors.totalSemesters && (
            <p className="mt-1.5 text-xs text-rose-400">
              {errors.totalSemesters}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Current semester <span className="text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="1"
            max={total > 0 ? total : 24}
            step="1"
            value={values.currentSemester}
            onChange={(e) => onChange("currentSemester", e.target.value)}
            placeholder="e.g., 4"
            className={inputBaseClass}
          />
          {errors.currentSemester && (
            <p className="mt-1.5 text-xs text-rose-400">
              {errors.currentSemester}
            </p>
          )}
        </div>
      </div>

      {showSummary && (
        <div className="rounded-xl border border-white/8 bg-[#0d0d16] p-4">
          <p className="text-xs text-slate-400">Programme timeline</p>

          <p className="mt-1 text-sm font-medium text-white">
            Currently in Semester {current} of {total}
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{ width: `${(current / total) * 100}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>{current - 1} completed</span>
            <span>{Math.round((current / total) * 100)}% through programme</span>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            {total - current + 1} remaining (including current).
          </p>
        </div>
      )}
    </div>
  );
}
