function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-rose-400">{message}</p>;
}

const inputBaseClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500";

export function AcademicDetailsStep({ values, errors, onChange }) {
  const handleField = (field) => (event) => {
    onChange(field, event.target.value);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Academic details</h3>
        <p className="mt-1 text-xs text-slate-400">
          Tell us about your university and programme so GradeCraft can tailor your profile.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Student name <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.studentName}
            onChange={handleField("studentName")}
            placeholder="e.g., Anisha Shenoy"
            className={inputBaseClass}
          />
          <FieldError message={errors.studentName} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            University / Institution <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.institution}
            onChange={handleField("institution")}
            placeholder="e.g., MIT Manipal"
            className={inputBaseClass}
          />
          <FieldError message={errors.institution} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Country <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.country}
            onChange={handleField("country")}
            placeholder="e.g., India"
            className={inputBaseClass}
          />
          <FieldError message={errors.country} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Degree <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.degree}
            onChange={handleField("degree")}
            placeholder="e.g., B.Tech"
            className={inputBaseClass}
          />
          <FieldError message={errors.degree} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Programme / Branch <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.programme}
            onChange={handleField("programme")}
            placeholder="e.g., Computer Science & Engineering"
            className={inputBaseClass}
          />
          <FieldError message={errors.programme} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Academic year or batch <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={values.academicYear}
            onChange={handleField("academicYear")}
            placeholder="e.g., 2024–2028 or 2026–27"
            className={inputBaseClass}
          />
          <FieldError message={errors.academicYear} />
        </div>

        <div className="sm:col-span-2 sm:max-w-xs">
          <label className="block text-xs font-medium text-slate-300">
            Programme duration (years) <span className="text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="1"
            max="12"
            step="0.5"
            value={values.programmeDurationYears}
            onChange={handleField("programmeDurationYears")}
            placeholder="e.g., 4"
            className={inputBaseClass}
          />
          <FieldError message={errors.programmeDurationYears} />
        </div>
      </div>
    </div>
  );
}
