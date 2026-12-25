
import { CountrySelect } from "./CountrySelect";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-rose-400">{message}</p>;
}

const inputBaseClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500";

const degreeOptions = {
  "B.Tech / B.E.": [
    "Computer Science and Engineering",
    "Information Technology",
    "Artificial Intelligence and Machine Learning",
    "Data Science",
    "Cyber Security",
    "Electronics and Communication Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Chemical Engineering",
    "Other",
  ],
  BCA: [
    "General",
    "Computer Applications",
    "Data Science",
    "Artificial Intelligence",
    "Other",
  ],
  "B.Sc.": [
    "Computer Science",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Statistics",
    "Other",
  ],
  "B.Com.": [
    "General",
    "Accounting and Finance",
    "Banking and Insurance",
    "Other",
  ],
  BBA: [
    "General",
    "Finance",
    "Marketing",
    "Human Resources",
    "Business Analytics",
    "Other",
  ],
  BA: [
    "English",
    "Economics",
    "Psychology",
    "Political Science",
    "History",
    "Other",
  ],
  "B.Arch.": ["Architecture", "Other"],
  MCA: [
    "Computer Applications",
    "Artificial Intelligence and Machine Learning",
    "Data Science",
    "Cyber Security",
    "Other",
  ],
  "M.Tech / M.E.": [
    "Computer Science and Engineering",
    "Information Technology",
    "Artificial Intelligence and Machine Learning",
    "Data Science",
    "Cyber Security",
    "Electronics and Communication Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Other",
  ],
  MBA: [
    "General",
    "Finance",
    "Marketing",
    "Human Resources",
    "Operations",
    "Business Analytics",
    "Other",
  ],
  Other: ["General / Not applicable", "Other"],
};

const degreeList = Object.keys(degreeOptions);

export function AcademicDetailsStep({ values, errors, onChange }) {
  const handleField = (field) => (event) => {
    onChange(field, event.target.value);
  };

  const handleDegreeChange = (event) => {
    const degree = event.target.value;
    onChange("degree", degree);
    onChange("programme", "");
  };

  const programmeOptions = degreeOptions[values.degree] || [];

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
            placeholder="Enter your name"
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
            placeholder="Enter your university or institution"
            className={inputBaseClass}
          />
          <FieldError message={errors.institution} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Country <span className="text-rose-400">*</span>
          </label>
          <CountrySelect
            value={values.country}
            onChange={(country) => onChange("country", country)}
            hasError={Boolean(errors.country)}
          />
          <FieldError message={errors.country} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Degree <span className="text-rose-400">*</span>
          </label>
          <select
            value={values.degree}
            onChange={handleDegreeChange}
            className={inputBaseClass}
          >
            <option value="">Select your degree</option>
            {degreeList.map((degree) => (
              <option key={degree} value={degree}>
                {degree}
              </option>
            ))}
          </select>
          <FieldError message={errors.degree} />

          {values.degree === "Other" && (
            <input
              type="text"
              value={values.customDegree || ""}
              onChange={handleField("customDegree")}
              placeholder="Enter your degree"
              className={inputBaseClass}
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Programme / Branch <span className="text-rose-400">*</span>
          </label>
          <select
            value={values.programme}
            onChange={handleField("programme")}
            disabled={!values.degree}
            className={`${inputBaseClass} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <option value="">
              {values.degree ? "Select your programme" : "Select a degree first"}
            </option>
            {programmeOptions.map((programme) => (
              <option key={programme} value={programme}>
                {programme}
              </option>
            ))}
          </select>
          <FieldError message={errors.programme} />

          {values.programme === "Other" && (
            <input
              type="text"
              value={values.customProgramme || ""}
              onChange={handleField("customProgramme")}
              placeholder="Enter your programme or branch"
              className={inputBaseClass}
            />
          )}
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
