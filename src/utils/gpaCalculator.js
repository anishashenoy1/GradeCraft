import { gradingConfigs } from "../data/gradingConfig";

const RESERVED_PENDING_GRADES = new Set(["-", "—"]);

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
    "Unnamed course"
  );
}

function resolveGradePoints(university) {
  try {
    return { gradePoints: getGradePoints(university), error: null };
  } catch (error) {
    return {
      gradePoints: null,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function processCourses(courses, gradePoints) {
  let weightedPoints = 0;
  let totalCredits = 0;
  let completedCourses = 0;
  let pendingCourses = 0;
  const errors = [];

  courses.forEach((course) => {
    if (!course || typeof course !== "object" || Array.isArray(course)) {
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
    const points = Object.prototype.hasOwnProperty.call(
      gradePoints,
      normalizedGrade
    )
      ? gradePoints[normalizedGrade]
      : undefined;

    if (!Number.isFinite(points) || points < 0) {
      errors.push(`Invalid grade for ${courseLabel}.`);
      return;
    }

    weightedPoints += course.credits * points;
    totalCredits += course.credits;
    completedCourses++;
  });

  return {
    weightedPoints,
    totalCredits,
    completedCourses,
    pendingCourses,
    errors,
  };
}

export function calculateSGPA(courses, university = "default") {
  const { gradePoints, error } = resolveGradePoints(university);
  if (error) {
    return {
      sgpa: null,
      totalCredits: 0,
      completedCourses: 0,
      pendingCourses: 0,
      errors: [error],
    };
  }

  if (!Array.isArray(courses)) {
    return {
      sgpa: null,
      totalCredits: 0,
      completedCourses: 0,
      pendingCourses: 0,
      errors: ["Invalid course data."],
    };
  }

  const {
    weightedPoints,
    totalCredits,
    completedCourses,
    pendingCourses,
    errors,
  } = processCourses(courses, gradePoints);

  return {
    sgpa:
      totalCredits > 0
        ? Number((weightedPoints / totalCredits).toFixed(2))
        : null,
    totalCredits,
    completedCourses,
    pendingCourses,
    errors,
  };
}

export function calculateCGPA(semesters, university = "default") {
  const { gradePoints, error } = resolveGradePoints(university);
  if (error) {
    return {
      cgpa: null,
      totalCredits: 0,
      errors: [error],
    };
  }

  if (!Array.isArray(semesters)) {
    return {
      cgpa: null,
      totalCredits: 0,
      errors: ["Invalid semester data."],
    };
  }

  let weightedPoints = 0;
  let totalCredits = 0;
  const errors = [];
  const maxGradePoint = Math.max(...Object.values(gradePoints));

  semesters.forEach((semester, index) => {
    if (!semester || typeof semester !== "object" || Array.isArray(semester)) {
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
      const { importedSGPA, credits } = semester;

      if (
        !Number.isFinite(importedSGPA) ||
        importedSGPA < 0 ||
        importedSGPA > maxGradePoint ||
        !Number.isFinite(credits) ||
        credits <= 0
      ) {
        errors.push(`Invalid imported record for semester ${index + 1}.`);
        return;
      }

      weightedPoints += importedSGPA * credits;
      totalCredits += credits;
      return;
    }

    // Detailed course records
    if (!Array.isArray(semester.courses)) {
      errors.push(`Invalid courses for semester ${index + 1}.`);
      return;
    }

    const result = processCourses(semester.courses, gradePoints);
    weightedPoints += result.weightedPoints;
    totalCredits += result.totalCredits;
    errors.push(...result.errors);
  });

  return {
    cgpa:
      totalCredits > 0
        ? Number((weightedPoints / totalCredits).toFixed(2))
        : null,
    totalCredits,
    errors,
  };
}

export function getGradePoints(university = "default") {
  const config = Object.prototype.hasOwnProperty.call(gradingConfigs, university)
    ? gradingConfigs[university]
    : undefined;

  if (!config) {
    throw new Error(`Grading configuration not found: ${university}`);
  }

  const validation = validateGradingConfig(config);

  if (!validation.isValid) {
    throw new Error(validation.errors.join(" "));
  }

  return config.gradePoints;
}

export function validateGradingConfig(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    return {
      isValid: false,
      errors: ["Grading configuration is missing."],
    };
  }

  const errors = [];

  if (typeof config.name !== "string" || !config.name.trim()) {
    errors.push("Grading configuration needs a name.");
  }

  if (
    !config.gradePoints ||
    typeof config.gradePoints !== "object" ||
    Array.isArray(config.gradePoints)
  ) {
    errors.push("Grade points must be provided.");
  } else {
    const grades = Object.entries(config.gradePoints);

    if (grades.length === 0) {
      errors.push("At least one grade must be defined.");
    }

    grades.forEach(([grade, points]) => {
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

      if (!Number.isFinite(points) || points < 0) {
        errors.push(`Invalid grade points for ${grade}.`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
