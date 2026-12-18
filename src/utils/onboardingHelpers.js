import { gradingConfigs } from "../data/gradingConfig";
import { mitManipalGradingConfig } from "../data/studentData";
import { getGradePoints, validateGradingConfig } from "./gpaCalculator";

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

    const parsedPoints =
      entry.gradePoints === "" || entry.gradePoints === null
        ? null
        : Number(entry.gradePoints);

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

export function validateStep1(details) {
  const errors = {};
  const requiredTextFields = [
    ["studentName", "Student name is required."],
    ["institution", "University or institution is required."],
    ["country", "Country is required."],
    ["degree", "Degree is required."],
    ["programme", "Programme or branch is required."],
    ["academicYear", "Academic year or batch is required."],
  ];

  requiredTextFields.forEach(([field, message]) => {
    if (typeof details?.[field] !== "string" || !details[field].trim()) {
      errors[field] = message;
    }
  });

  const duration = Number(details?.programmeDurationYears);
  if (
    details?.programmeDurationYears === "" ||
    details?.programmeDurationYears === null ||
    details?.programmeDurationYears === undefined ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    duration > 12
  ) {
    errors.programmeDurationYears =
      "Enter a valid programme duration in years (between 1 and 12).";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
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
  if (
    typeof gradingState?.customName !== "string" ||
    !gradingState.customName.trim()
  ) {
    errors.customName = "Custom grading system name is required.";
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

  entries.forEach((entry) => {
    const entryErrors = [];
    const rawSymbol = typeof entry.symbol === "string" ? entry.symbol : "";
    const trimmedSymbol = rawSymbol.trim();

    if (!trimmedSymbol) {
      entryErrors.push("Grade symbol is required.");
    } else if (rawSymbol !== trimmedSymbol) {
      entryErrors.push("Remove leading or trailing spaces from grade symbol.");
    } else if (trimmedSymbol === "-" || trimmedSymbol === "—") {
      entryErrors.push(`"${trimmedSymbol}" is reserved for pending grades.`);
    } else if (seenSymbols.has(trimmedSymbol)) {
      entryErrors.push(`Duplicate grade symbol "${trimmedSymbol}".`);
      const firstId = seenSymbols.get(trimmedSymbol);
      if (rowErrors[firstId] && !rowErrors[firstId].includes(`Duplicate grade symbol "${trimmedSymbol}".`)) {
        rowErrors[firstId].push(`Duplicate grade symbol "${trimmedSymbol}".`);
      } else if (!rowErrors[firstId]) {
        rowErrors[firstId] = [`Duplicate grade symbol "${trimmedSymbol}".`];
      }
    } else {
      seenSymbols.set(trimmedSymbol, entry.id);
    }

    if (entry.countsTowardsGPA) {
      gpaEntryCount++;
      const pts = Number(entry.gradePoints);
      if (
        entry.gradePoints === "" ||
        entry.gradePoints === null ||
        entry.gradePoints === undefined ||
        !Number.isFinite(pts) ||
        pts < 0
      ) {
        entryErrors.push("GPA grades require non-negative numeric points.");
      }
    } else if (
      entry.gradePoints !== "" &&
      entry.gradePoints !== null &&
      entry.gradePoints !== undefined
    ) {
      const pts = Number(entry.gradePoints);
      if (!Number.isFinite(pts) || pts < 0) {
        entryErrors.push(
          "Non-GPA grade points must be empty or a non-negative number."
        );
      }
    }

    if (typeof entry.status !== "string" || !entry.status.trim()) {
      entryErrors.push("Status is required.");
    }

    if (entryErrors.length > 0) {
      rowErrors[entry.id] = entryErrors;
    }
  });

  if (gpaEntryCount === 0) {
    errors.general =
      "Define at least one grade that counts towards GPA so academic targets can be validated.";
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
  const totalSemesters = Number(structure?.totalSemesters);
  const currentSemester = Number(structure?.currentSemester);

  if (
    structure?.totalSemesters === "" ||
    !Number.isInteger(totalSemesters) ||
    totalSemesters < 1 ||
    totalSemesters > 24
  ) {
    errors.totalSemesters =
      "Total semesters must be a whole number between 1 and 24.";
  }

  if (
    structure?.currentSemester === "" ||
    !Number.isInteger(currentSemester) ||
    currentSemester < 1
  ) {
    errors.currentSemester = "Current semester must be at least 1.";
  } else if (
    Number.isInteger(totalSemesters) &&
    totalSemesters >= 1 &&
    currentSemester > totalSemesters
  ) {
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

  const targetCGPA = Number(goals?.targetCGPA);
  if (
    goals?.targetCGPA === "" ||
    goals?.targetCGPA === null ||
    goals?.targetCGPA === undefined ||
    !Number.isFinite(targetCGPA) ||
    targetCGPA <= 0 ||
    targetCGPA > scaleMax
  ) {
    errors.targetCGPA = `Target CGPA must be greater than 0 and at most ${scaleMax}.`;
  }

  const hasTargetSGPA =
    goals?.targetSGPA !== "" &&
    goals?.targetSGPA !== null &&
    goals?.targetSGPA !== undefined;

  if (hasTargetSGPA) {
    const targetSGPA = Number(goals.targetSGPA);
    if (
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
  const hasTargetSGPA =
    formState.goals.targetSGPA !== "" &&
    formState.goals.targetSGPA !== null &&
    formState.goals.targetSGPA !== undefined;

  return {
    profile: {
      name: formState.details.studentName.trim(),
      institution: formState.details.institution.trim(),
      country: formState.details.country.trim(),
      degree: formState.details.degree.trim(),
      programme: formState.details.programme.trim(),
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
      targetSGPA: hasTargetSGPA ? Number(formState.goals.targetSGPA) : null,
      scaleMax,
    },
  };
}
