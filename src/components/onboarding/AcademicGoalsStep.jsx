const inputBaseClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500";

export function AcademicGoalsStep({ values, scaleMax, errors, onChange }) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Academic goals</h3>
        <p className="mt-1 text-xs text-slate-400">
          Set your target GPA goals based on your selected grading scale
          {scaleMax !== null ? ` (0 to ${scaleMax})` : ""}.
        </p>
      </div>

      {errors.general && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errors.general}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Target CGPA <span className="text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="0.01"
            max={scaleMax ?? undefined}
            step="0.01"
            value={values.targetCGPA}
            onChange={(e) => onChange("targetCGPA", e.target.value)}
            placeholder={scaleMax !== null ? `e.g., ${(scaleMax * 0.85).toFixed(2)}` : "e.g., 8.50"}
            className={inputBaseClass}
          />
          {errors.targetCGPA && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.targetCGPA}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Target SGPA <span className="text-slate-500">(optional)</span>
          </label>
          <input
            type="number"
            min="0.01"
            max={scaleMax ?? undefined}
            step="0.01"
            value={values.targetSGPA}
            onChange={(e) => onChange("targetSGPA", e.target.value)}
            placeholder={scaleMax !== null ? `Up to ${scaleMax}` : "Optional"}
            className={inputBaseClass}
          />
          {errors.targetSGPA ? (
  <p className="mt-1.5 text-xs text-rose-400">{errors.targetSGPA}</p>
) : (
  <p className="mt-1.5 text-xs text-slate-500">
    You can set this later from your dashboard.
  </p>
)}
        </div>
      </div>

      {scaleMax !== null && (
        <div className="rounded-xl border border-white/8 bg-[#0d0d16] p-4 text-xs text-slate-400">
          Validation range for your selected grading configuration:{" "}
          <span className="font-semibold text-violet-300">
            greater than 0 up to {scaleMax}
          </span>
          .
        </div>
      )}
    </div>
  );
}
