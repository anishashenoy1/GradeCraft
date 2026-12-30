import { gradingConfigs } from "../data/gradingConfig";
import { mitManipalGradingConfig } from "../data/studentData";
import { DEFAULT_COUNTRY, isValidCountry } from "../data/countries";
import { getGradePoints, validateGradingConfig } from "./gpaCalculator";

export { DEFAULT_COUNTRY };

export const ONBOARDING_STEPS = [
  { id: 1, title: "Academic details", subtitle: "Your institution & programme" },
  { id: 2, title: "Grading system", subtitle: "Preset or custom rules" },
  { id: 3, title: "Academic structure", subtitle: "Semesters & progress" },
  { id: 4, title: "Academic goals", subtitle: "Target CGPA & SGPA" },
];

// Deep-clone any grading config so preset selection or edits never mutate shared objects.
export function cloneGradingConfig(config) {
  if (!config || typeof config !== "object") {
    return null;
  }

  if (typeof structuredClone === "function") {
    return structuredClone(config);
  }

  return JSON.parse(JSON.stringify(config));
}

// Convert either a flat or rich config into uniform editable rows for preview/custom initialization.
export function configToGradeEntries(config) {
  if (!config || typeof config !== "object") {
    return [];
  }

  if (config.grades && typeof config.grades === "object") {
    return Object.entries(config.grades).map(([symbol, rule], index) => ({
      id: `grade-${index}-${symbol}`,
      symbol,
      gradePoints: rule.gradePoints === null ? "" : String(rule.gradePoints),
      status: rule.status ?? "Pass",
      countsTowardsGPA: Boolean(rule.countsTowardsGPA),
      earnsCredits: Boolean(rule.earnsCredits),
      makeupRequired: Boolean(rule.makeupRequired),
    }));
  }

  if (config.gradePoints && typeof config.gradePoints === "object") {
    return Object.entries(config.gradePoints).map(([symbol, pts], index) => ({
      id: `grade-${index}-${symbol}`,
      symbol,
      gradePoints: String(pts),
      status: pts > 0 ? "Pass" : "Fail",
      countsTowardsGPA: true,
      earnsCredits: pts > 0,
      makeupRequired: pts === 0,
    }));
  }

  return [];
}

// Only expose genuinely configured presets from existing project data.
export function getAvailableGradingPresets() {
  return [
    {
      id: "default",
      label: gradingConfigs.default.name,
      description: "Standard 10-point scale (O, A+, A, B+, B, C, D, F)",
      config: cloneGradingConfig(gradingConfigs.default),
    },
    {
      id: "mit-manipal",
      label: mitManipalGradingConfig.name,
      description:
        "10-point scale (A+ to E, F/DT/I fail, S non-GPA satisfactory)",
      config: cloneGradingConfig(mitManipalGradingConfig),
    },
  ];
}

export function createEmptyGradeEntry(seed = Date.now()) {
  return {
    id: `custom-grade-${seed}`,
    symbol: "",
    gradePoints: "",
    status: "Pass",
    countsTowardsGPA: true,
    earnsCredits: true,
    makeupRequired: false,
  };
}

// Build a rich grading config object compatible with gpaCalculator.js from custom entries.
export function buildCustomGradingConfig(name, entries) {
  const grades = {};

  entries.forEach((entry) => {
    const rawSymbol = typeof entry.symbol === "string" ? entry.symbol : "";
    if (!rawSymbol) {
      return;
    }

    const rawPoints =
      typeof entry.gradePoints === "string"
        ? entry.gradePoints.trim()
        : entry.gradePoints;

    const parsedPoints =
      rawPoints === "" || rawPoints === null || rawPoints === undefined
        ? null
        : Number(rawPoints);

    grades[rawSymbol] = {
      gradePoints: parsedPoints,
      status: typeof entry.status === "string" ? entry.status.trim() : "",
      countsTowardsGPA: Boolean(entry.countsTowardsGPA),
      earnsCredits: Boolean(entry.earnsCredits),
      makeupRequired: Boolean(entry.makeupRequired),
    };
  });

  const numericValues = Object.values(grades)
    .filter((rule) => rule.countsTowardsGPA && Number.isFinite(rule.gradePoints))
    .map((rule) => rule.gradePoints);
  const scaleMax =
    numericValues.length > 0 ? Math.max(...numericValues) : null;

  return {
    name: typeof name === "string" ? name.trim() : "",
    scale: scaleMax !== null ? `${scaleMax}-point` : "custom",
    grades,
  };
}

export function resolveSelectedGradingConfig(gradingState) {
  if (!gradingState || typeof gradingState !== "object") {
    return null;
  }

  if (gradingState.mode === "preset") {
    const presets = getAvailableGradingPresets();
    const match = presets.find((p) => p.id === gradingState.presetId);
    return match ? cloneGradingConfig(match.config) : null;
  }

  return buildCustomGradingConfig(
    gradingState.customName,
    Array.isArray(gradingState.customEntries) ? gradingState.customEntries : []
  );
}

export function getScaleMaxFromConfig(config) {
  try {
    const gradePoints = getGradePoints(config);
    const numericPoints = Object.values(gradePoints).filter((pts) =>
      Number.isFinite(pts)
    );
    return numericPoints.length > 0 ? Math.max(...numericPoints) : null;
  } catch {
    return null;
  }
}


function validateAcademicYearFormat(rawValue) {
  if (typeof rawValue !== "string" || !rawValue.trim()) {
    return "Academic year or batch is required.";
  }

  const trimmed = rawValue.trim();
  const minYear = 1950;
  const maxYear = new Date().getFullYear() + 10;

  const rangeMatch = trimmed.match(/^(\d{4})\s*[-–—/]\s*(\d{2}|\d{4})$/);
  if (rangeMatch) {
    const startYear = Number(rangeMatch[1]);
    const rawEnd = rangeMatch[2];
    let endYear = Number(rawEnd);

    if (rawEnd.length === 2) {
      const century = Math.floor(startYear / 100) * 100;
      endYear = century + endYear;
      if (endYear < startYear) {
        endYear += 100;
      }
    }

    if (startYear < minYear || startYear > maxYear) {
      return `Start year must be between ${minYear} and ${maxYear}.`;
    }

    if (endYear <= startYear || endYear > startYear + 10) {
      return "Academic year range must span 1 to 10 years forward (e.g., 2026–2027).";
    }

    return null;
  }

  const singleYearMatch = trimmed.match(/^(\d{4})$/);
  if (singleYearMatch) {
    const year = Number(singleYearMatch[1]);
    if (year < minYear || year > maxYear) {
      return `Year must be between ${minYear} and ${maxYear}.`;
    }
    return null;
  }

  return "Enter a valid academic year or batch (e.g., 2026–2027, 2026–27, or 2026).";
}

function isCleanNumberString(value) {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }
  if (typeof value !== "string") {
    return false;
  }
  return /^\d+(\.\d+)?$/.test(value.trim());
}

function isPositiveWholeNumber(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1;
  }
  if (typeof value !== "string") {
    return false;
  }
  const trimmed = value.trim();
  return /^\d+$/.test(trimmed) && Number(trimmed) >= 1;
}

export function validateStep1(details) {
  const errors = {};

  // Reject obvious random character sequences without restricting
  // custom institution or programme names to a predefined list.
  const hasSuspiciousWord = (value) => {
    const words = value.match(/[\p{L}]+/gu) || [];

    return words.some((word) => {
      const lower = word.toLowerCase();

      // Catch long runs of consonants, repeated characters,
      // and words containing no vowels.
      if (/(.)\1{3,}/u.test(lower)) return true;

      if (
        lower.length >= 5 &&
        !/[aeiouyà-öø-ÿ]/u.test(lower)
      ) {
        return true;
      }

      if (/[bcdfghjklmnpqrstvwxz]{6,}/u.test(lower)) {
        return true;
      }

      return false;
    });
  };

  const checkText = (value, min, max, label) => {
    if (typeof value !== "string" || !value.trim()) {
      return `${label} is required.`;
    }

    const text = value.trim();

    if (text.length < min || text.length > max) {
      return `${label} must be between ${min} and ${max} characters.`;
    }

    if (!/[\p{L}]{2}/u.test(text)) {
      return `${label} must contain at least two letters.`;
    }

    if (/\d{3,}/u.test(text)) {
      return `${label} contains an invalid number sequence.`;
    }

    if (hasSuspiciousWord(text)) {
      return `Please enter a valid ${label.toLowerCase()}.`;
    }

    return null;
  };

  errors.studentName = checkText(
    details?.studentName, 2, 80, "Student name"
  );

  errors.institution = checkText(
    details?.institution, 2, 120, "Institution"
  );

  const degreeValue =
  details?.degree === "Other"
    ? details?.customDegree
    : details?.degree;

const programmeValue =
  details?.programme === "Other"
    ? details?.customProgramme
    : details?.programme;

errors.degree = checkText(degreeValue, 2, 60, "Degree");

errors.programme = checkText(
  programmeValue,
  2,
  100,
  "Programme"
);

  const country =
    typeof details?.country === "string"
      ? details.country.trim()
      : "";

  if (!country) {
    errors.country = "Country is required.";
  } else if (!isValidCountry(country)) {
    errors.country = "Select a valid country from the list.";
  }

  const academicYearError =
    validateAcademicYearFormat(details?.academicYear);

  if (academicYearError) {
    errors.academicYear = academicYearError;
  }

  const rawDuration = details?.programmeDurationYears;
  const duration = Number(rawDuration);

  if (
    rawDuration === "" ||
    rawDuration === null ||
    rawDuration === undefined ||
    (typeof rawDuration === "string" && !rawDuration.trim())
  ) {
    errors.programmeDurationYears = "Programme duration is required.";
  } else if (
    !isCleanNumberString(rawDuration) ||
    !Number.isFinite(duration) ||
    duration < 0.5 ||
    duration > 12
  ) {
    errors.programmeDurationYears =
      "Enter a valid programme duration in years (between 0.5 and 12).";
  }

  Object.keys(errors).forEach((key) => {
    if (!errors[key]) delete errors[key];
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStep2(gradingState) {
  const errors = {};
  const rowErrors = {};

  if (gradingState?.mode === "preset") {
    const resolved = resolveSelectedGradingConfig(gradingState);
    if (!resolved) {
      errors.presetId = "Please select a grading preset.";
      return { isValid: false, errors, rowErrors };
    }

    const validation = validateGradingConfig(resolved);
    if (!validation.isValid) {
      errors.general = validation.errors.join(" ");
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      rowErrors,
    };
  }

  // Custom grading system validation
  const customName =
    typeof gradingState?.customName === "string"
      ? gradingState.customName.trim()
      : "";
  if (!customName) {
    errors.customName = "Custom grading system name is required.";
  } else if (customName.length < 2 || customName.length > 80) {
    errors.customName =
      "Grading system name must be between 2 and 80 characters.";
  }

  const entries = Array.isArray(gradingState?.customEntries)
    ? gradingState.customEntries
    : [];

  if (entries.length === 0) {
    errors.general = "Add at least one grade entry.";
    return { isValid: false, errors, rowErrors };
  }

  const seenSymbols = new Map();
  let gpaEntryCount = 0;
  let maxGPAPoints = 0;

  entries.forEach((entry) => {
    const entryErrors = [];
    const rawSymbol = typeof entry.symbol === "string" ? entry.symbol : "";
    const trimmedSymbol = rawSymbol.trim();

    if (!trimmedSymbol) {
      entryErrors.push("Grade symbol is required.");
    } else if (rawSymbol !== trimmedSymbol) {
      entryErrors.push("Remove leading or trailing spaces from grade symbol.");
    } else if (trimmedSymbol.length > 10) {
      entryErrors.push("Grade symbol must be 10 characters or fewer.");
    } else if (trimmedSymbol === "-" || trimmedSymbol === "—") {
      entryErrors.push(`"${trimmedSymbol}" is reserved for pending grades.`);
    } else if (seenSymbols.has(trimmedSymbol)) {
      const dupMsg = `Duplicate grade symbol "${trimmedSymbol}".`;
      entryErrors.push(dupMsg);
      const firstId = seenSymbols.get(trimmedSymbol);
      if (rowErrors[firstId] && !rowErrors[firstId].includes(dupMsg)) {
        rowErrors[firstId].push(dupMsg);
      } else if (!rowErrors[firstId]) {
        rowErrors[firstId] = [dupMsg];
      }
    } else {
      seenSymbols.set(trimmedSymbol, entry.id);
    }

    const rawPoints =
      typeof entry.gradePoints === "string"
        ? entry.gradePoints.trim()
        : entry.gradePoints;
    const hasPoints =
      rawPoints !== "" && rawPoints !== null && rawPoints !== undefined;
    const pts = hasPoints ? Number(rawPoints) : null;

    if (entry.countsTowardsGPA) {
      gpaEntryCount++;
      if (!hasPoints || !Number.isFinite(pts) || pts < 0) {
        entryErrors.push("GPA grades require non-negative numeric points.");
      } else if (pts > maxGPAPoints) {
        maxGPAPoints = pts;
      }
    } else if (hasPoints && (!Number.isFinite(pts) || pts < 0)) {
      entryErrors.push(
        "Non-GPA grade points must be empty or a non-negative number."
      );
    }

    const status = typeof entry.status === "string" ? entry.status.trim() : "";
    if (!status) {
      entryErrors.push("Status is required.");
    } else {
      if (status === "Fail" && entry.earnsCredits) {
        entryErrors.push("Failing grades cannot earn credits.");
      }
      if (status === "Pass" && entry.makeupRequired) {
        entryErrors.push("Pass status cannot require a makeup exam.");
      }
    }

    if (entryErrors.length > 0) {
      rowErrors[entry.id] = entryErrors;
    }
  });

  if (gpaEntryCount === 0) {
    errors.general =
      "Define at least one grade that counts towards GPA so academic targets can be validated.";
  } else if (maxGPAPoints <= 0) {
    errors.general =
      "At least one GPA-counting grade must have grade points greater than 0.";
  }

  if (
    Object.keys(errors).length === 0 &&
    Object.keys(rowErrors).length === 0
  ) {
    const built = resolveSelectedGradingConfig(gradingState);
    const engineValidation = validateGradingConfig(built);
    if (!engineValidation.isValid) {
      errors.general = engineValidation.errors.join(" ");
    }
  }

  return {
    isValid:
      Object.keys(errors).length === 0 && Object.keys(rowErrors).length === 0,
    errors,
    rowErrors,
  };
}

export function validateStep3(structure) {
  const errors = {};
  const totalRaw = structure?.totalSemesters;
  const currentRaw = structure?.currentSemester;

  const totalValid = isPositiveWholeNumber(totalRaw);
  const totalSemesters = totalValid ? Number(totalRaw) : NaN;

  if (!totalValid || totalSemesters > 24) {
    errors.totalSemesters =
      "Total semesters must be a positive whole number between 1 and 24.";
  }

  const currentValid = isPositiveWholeNumber(currentRaw);
  const currentSemester = currentValid ? Number(currentRaw) : NaN;

  if (!currentValid) {
    errors.currentSemester =
      "Current semester must be a positive whole number.";
  } else if (totalValid && totalSemesters <= 24 && currentSemester > totalSemesters) {
    errors.currentSemester =
      "Current semester cannot exceed total semesters in the programme.";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateStep4(goals, gradingConfig) {
  const errors = {};
  const scaleMax = getScaleMaxFromConfig(gradingConfig);

  if (scaleMax === null || scaleMax <= 0) {
    errors.general =
      "Selected grading scale must have a positive maximum grade point.";
    return { isValid: false, errors, scaleMax };
  }

  const rawTargetCGPA =
    typeof goals?.targetCGPA === "string"
      ? goals.targetCGPA.trim()
      : goals?.targetCGPA;
  const targetCGPA = Number(rawTargetCGPA);

  if (
    rawTargetCGPA === "" ||
    rawTargetCGPA === null ||
    rawTargetCGPA === undefined ||
    !isCleanNumberString(rawTargetCGPA) ||
    !Number.isFinite(targetCGPA) ||
    targetCGPA <= 0 ||
    targetCGPA > scaleMax
  ) {
    errors.targetCGPA = `Target CGPA must be greater than 0 and at most ${scaleMax}.`;
  }

  const rawTargetSGPA =
    typeof goals?.targetSGPA === "string"
      ? goals.targetSGPA.trim()
      : goals?.targetSGPA;
  const hasTargetSGPA =
    rawTargetSGPA !== "" &&
    rawTargetSGPA !== null &&
    rawTargetSGPA !== undefined;

  if (hasTargetSGPA) {
    const targetSGPA = Number(rawTargetSGPA);
    if (
      !isCleanNumberString(rawTargetSGPA) ||
      !Number.isFinite(targetSGPA) ||
      targetSGPA <= 0 ||
      targetSGPA > scaleMax
    ) {
      errors.targetSGPA = `Target SGPA must be greater than 0 and at most ${scaleMax}.`;
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors, scaleMax };
}

// Produces a clean onboarding payload aligned with studentData + gpaCalculator.js.
export function buildOnboardingProfile(formState) {
  const gradingConfig = resolveSelectedGradingConfig(formState.grading);
  const scaleMax = getScaleMaxFromConfig(gradingConfig);
  const rawTargetSGPA =
    typeof formState.goals.targetSGPA === "string"
      ? formState.goals.targetSGPA.trim()
      : formState.goals.targetSGPA;
  const hasTargetSGPA =
    rawTargetSGPA !== "" &&
    rawTargetSGPA !== null &&
    rawTargetSGPA !== undefined;

  return {
    profile: {
      name: formState.details.studentName.trim(),
      institution: formState.details.institution.trim(),
      country: formState.details.country.trim(),
      degree:
  formState.details.degree === "Other"
    ? formState.details.customDegree.trim()
    : formState.details.degree.trim(),

programme:
  formState.details.programme === "Other"
    ? formState.details.customProgramme.trim()
    : formState.details.programme.trim(),
      academicYear: formState.details.academicYear.trim(),
      programmeDurationYears: Number(formState.details.programmeDurationYears),
    },
    academicStructure: {
      currentSemester: Number(formState.structure.currentSemester),
      totalSemesters: Number(formState.structure.totalSemesters),
    },
    gradingConfig,
    goals: {
      targetCGPA: Number(formState.goals.targetCGPA),
      targetSGPA: hasTargetSGPA ? Number(rawTargetSGPA) : null,
      scaleMax,
    },
  };
}
