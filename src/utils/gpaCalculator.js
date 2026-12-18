import { gradingConfigs } from "../data/gradingConfig";

const RESERVED_PENDING_GRADES = new Set(["-", "—"]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isPendingGrade(grade) {
  if (grade === null || grade === undefined) {
    return true;
  }

  if (typeof grade !== "string") {
    return false;
  }

  const trimmed = grade.trim();
  return trimmed === "" || RESERVED_PENDING_GRADES.has(trimmed);
}

function getCourseLabel(course) {
  return (
    (typeof course.name === "string" && course.name.trim()) ||
    (typeof course.code === "string" && course.code.trim()) ||
    (typeof course.courseCode === "string" && course.courseCode.trim()) ||
    "Unnamed course"
  );
}

function validateGradeLabel(grade, errors) {
  const trimmedGrade = grade.trim();

  if (!trimmedGrade) {
    errors.push("Grade labels cannot be empty.");
  } else if (grade !== trimmedGrade) {
    errors.push(
      `Grade label "${grade}" cannot have leading or trailing whitespace.`
    );
  } else if (RESERVED_PENDING_GRADES.has(grade)) {
    errors.push(`Grade label "${grade}" is reserved for pending grades.`);
  }
}

function resolveConfigObject(gradingConfigOrUniversity = "default") {
  const config =
    typeof gradingConfigOrUniversity === "string"
      ? Object.prototype.hasOwnProperty.call(
          gradingConfigs,
          gradingConfigOrUniversity
        )
        ? gradingConfigs[gradingConfigOrUniversity]
        : undefined
      : gradingConfigOrUniversity;

  if (typeof gradingConfigOrUniversity === "string" && !config) {
    throw new Error(
      `Grading configuration not found: ${gradingConfigOrUniversity}`
    );
  }

  const validation = validateGradingConfig(config);

  if (!validation.isValid) {
    throw new Error(validation.errors.join(" "));
  }

  return config;
}

function normalizeGradeRules(config) {
  const rules = {};

  if (config.grades) {
    Object.entries(config.grades).forEach(([grade, rule]) => {
      rules[grade] = {
        gradePoints: rule.gradePoints,
        status: rule.status.trim(),
        countsTowardsGPA: rule.countsTowardsGPA,
        earnsCredits: rule.earnsCredits,
        makeupRequired: Boolean(rule.makeupRequired),
      };
    });
    return rules;
  }

  Object.entries(config.gradePoints).forEach(([grade, points]) => {
    rules[grade] = {
      gradePoints: points,
      status: points > 0 ? "Pass" : "Fail",
      countsTowardsGPA: true,
      earnsCredits: points > 0,
      makeupRequired: points === 0,
    };
  });

  return rules;
}

function resolveGradeRules(gradingConfigOrUniversity) {
  try {
    const config = resolveConfigObject(gradingConfigOrUniversity);
    return { gradeRules: normalizeGradeRules(config), error: null };
  } catch (error) {
    return {
      gradeRules: null,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function processCourses(courses, gradeRules) {
  let weightedPoints = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let completedCourses = 0;
  let pendingCourses = 0;
  const errors = [];

  courses.forEach((course) => {
    if (!isPlainObject(course)) {
      errors.push("Invalid course record.");
      return;
    }

    const courseLabel = getCourseLabel(course);
    const hasExplicitCredits =
      course.credits !== null && course.credits !== undefined;

    if (isPendingGrade(course.grade)) {
      if (
        hasExplicitCredits &&
        (!Number.isFinite(course.credits) || course.credits <= 0)
      ) {
        errors.push(`Invalid credits for ${courseLabel}.`);
        return;
      }

      pendingCourses++;
      return;
    }

    if (!Number.isFinite(course.credits) || course.credits <= 0) {
      errors.push(`Invalid credits for ${courseLabel}.`);
      return;
    }

    if (typeof course.grade !== "string") {
      errors.push(`Invalid grade for ${courseLabel}.`);
      return;
    }

    const normalizedGrade = course.grade.trim();
    const rule = Object.prototype.hasOwnProperty.call(
      gradeRules,
      normalizedGrade
    )
      ? gradeRules[normalizedGrade]
      : undefined;

    if (!rule) {
      errors.push(`Invalid grade for ${courseLabel}.`);
      return;
    }

    if (rule.countsTowardsGPA) {
      weightedPoints += course.credits * rule.gradePoints;
      totalCredits += course.credits;
    }

    if (rule.earnsCredits) {
      earnedCredits += course.credits;
    }

    completedCourses++;
  });

  return {
    weightedPoints,
    totalCredits,
    earnedCredits,
    completedCourses,
    pendingCourses,
    errors,
  };
}

export function calculateSGPA(courses, gradingConfigOrUniversity = "default") {
  const { gradeRules, error } = resolveGradeRules(gradingConfigOrUniversity);
  if (error) {
    return {
      sgpa: null,
      totalCredits: 0,
      earnedCredits: 0,
      completedCourses: 0,
      pendingCourses: 0,
      errors: [error],
    };
  }

  if (!Array.isArray(courses)) {
    return {
      sgpa: null,
      totalCredits: 0,
      earnedCredits: 0,
      completedCourses: 0,
      pendingCourses: 0,
      errors: ["Invalid course data."],
    };
  }

  const {
    weightedPoints,
    totalCredits,
    earnedCredits,
    completedCourses,
    pendingCourses,
    errors,
  } = processCourses(courses, gradeRules);

  return {
    sgpa:
      errors.length === 0 && totalCredits > 0
        ? Number((weightedPoints / totalCredits).toFixed(2))
        : null,
    totalCredits,
    earnedCredits,
    completedCourses,
    pendingCourses,
    errors,
  };
}

export function calculateCGPA(semesters, gradingConfigOrUniversity = "default") {
  const { gradeRules, error } = resolveGradeRules(gradingConfigOrUniversity);
  if (error) {
    return {
      cgpa: null,
      totalCredits: 0,
      earnedCredits: 0,
      errors: [error],
    };
  }

  if (!Array.isArray(semesters)) {
    return {
      cgpa: null,
      totalCredits: 0,
      earnedCredits: 0,
      errors: ["Invalid semester data."],
    };
  }

  let weightedPoints = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let hasMissingImportedEarnedCredits = false;
  const errors = [];

  const gpaPointValues = Object.values(gradeRules)
    .filter((rule) => rule.countsTowardsGPA)
    .map((rule) => rule.gradePoints);
  const maxGradePoint =
    gpaPointValues.length > 0 ? Math.max(...gpaPointValues) : null;

  semesters.forEach((semester, index) => {
    if (!isPlainObject(semester)) {
      errors.push(`Invalid semester record at position ${index + 1}.`);
      return;
    }

    const hasImportedSGPA =
      semester.importedSGPA !== undefined && semester.importedSGPA !== null;
    const hasCoursesProp = semester.courses !== undefined;

    if (hasImportedSGPA && hasCoursesProp) {
      errors.push(
        `Semester ${index + 1} cannot have both importedSGPA and courses.`
      );
      return;
    }

    // Imported previous academic record
    if (semester.importedSGPA !== undefined && !hasCoursesProp) {
      const { importedSGPA, credits, earnedCredits: importedEarned } = semester;
      const hasExplicitEarned = importedEarned !== undefined;

      if (
        maxGradePoint === null ||
        !Number.isFinite(importedSGPA) ||
        importedSGPA < 0 ||
        importedSGPA > maxGradePoint ||
        !Number.isFinite(credits) ||
        credits <= 0 ||
        (hasExplicitEarned &&
          (!Number.isFinite(importedEarned) || importedEarned < 0))
      ) {
        errors.push(`Invalid imported record for semester ${index + 1}.`);
        return;
      }

      weightedPoints += importedSGPA * credits;
      totalCredits += credits;

      if (hasExplicitEarned) {
        earnedCredits += importedEarned;
      } else {
        hasMissingImportedEarnedCredits = true;
      }

      return;
    }

    // Detailed course records
    if (!Array.isArray(semester.courses)) {
      errors.push(`Invalid courses for semester ${index + 1}.`);
      return;
    }

    const result = processCourses(semester.courses, gradeRules);
    weightedPoints += result.weightedPoints;
    totalCredits += result.totalCredits;
    earnedCredits += result.earnedCredits;
    errors.push(...result.errors);
  });

  return {
    cgpa:
      errors.length === 0 && totalCredits > 0
        ? Number((weightedPoints / totalCredits).toFixed(2))
        : null,
    totalCredits,
    earnedCredits: hasMissingImportedEarnedCredits ? null : earnedCredits,
    errors,
  };
}

export function getGradePoints(gradingConfigOrUniversity = "default") {
  const config = resolveConfigObject(gradingConfigOrUniversity);

  if (config.gradePoints) {
    return config.gradePoints;
  }

  const gradePoints = {};
  Object.entries(config.grades).forEach(([grade, rule]) => {
    gradePoints[grade] = rule.gradePoints;
  });

  return gradePoints;
}

export function validateGradingConfig(config) {
  if (!isPlainObject(config)) {
    return {
      isValid: false,
      errors: ["Grading configuration is missing."],
    };
  }

  const errors = [];

  if (typeof config.name !== "string" || !config.name.trim()) {
    errors.push("Grading configuration needs a name.");
  }

  const hasFlatGradePoints = config.gradePoints !== undefined;
  const hasRichGrades = config.grades !== undefined;

  if (hasFlatGradePoints && hasRichGrades) {
    errors.push(
      "Grading configuration cannot define both gradePoints and grades."
    );
  } else if (!hasFlatGradePoints && !hasRichGrades) {
    errors.push("Grade points must be provided.");
  } else if (hasFlatGradePoints) {
    if (!isPlainObject(config.gradePoints)) {
      errors.push("Grade points must be provided.");
    } else {
      const grades = Object.entries(config.gradePoints);

      if (grades.length === 0) {
        errors.push("At least one grade must be defined.");
      }

      grades.forEach(([grade, points]) => {
        validateGradeLabel(grade, errors);

        if (!Number.isFinite(points) || points < 0) {
          errors.push(`Invalid grade points for ${grade}.`);
        }
      });
    }
  } else if (!isPlainObject(config.grades)) {
    errors.push("Grades configuration must be an object.");
  } else {
    const grades = Object.entries(config.grades);

    if (grades.length === 0) {
      errors.push("At least one grade must be defined.");
    }

    grades.forEach(([grade, rule]) => {
      validateGradeLabel(grade, errors);

      if (!isPlainObject(rule)) {
        errors.push(`Invalid grade rule for ${grade}.`);
        return;
      }

      if (typeof rule.countsTowardsGPA !== "boolean") {
        errors.push(`countsTowardsGPA must be a boolean for ${grade}.`);
      }

      if (typeof rule.earnsCredits !== "boolean") {
        errors.push(`earnsCredits must be a boolean for ${grade}.`);
      }

      if (typeof rule.status !== "string" || !rule.status.trim()) {
        errors.push(`Invalid status for ${grade}.`);
      }

      if (
        rule.makeupRequired !== undefined &&
        typeof rule.makeupRequired !== "boolean"
      ) {
        errors.push(`makeupRequired must be a boolean for ${grade}.`);
      }

      if (rule.countsTowardsGPA === true) {
        if (!Number.isFinite(rule.gradePoints) || rule.gradePoints < 0) {
          errors.push(`Invalid grade points for ${grade}.`);
        }
      } else if (
        rule.gradePoints !== null &&
        (!Number.isFinite(rule.gradePoints) || rule.gradePoints < 0)
      ) {
        errors.push(`Invalid grade points for ${grade}.`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
