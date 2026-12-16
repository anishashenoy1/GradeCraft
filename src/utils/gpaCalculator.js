import { gradingConfigs } from "../data/gradingConfig";

export function calculateSGPA(courses, university = "default") {
  const gradePoints = getGradePoints(university);

  if (!Array.isArray(courses)) {
    return {
      sgpa: null,
      totalCredits: 0,
      completedCourses: 0,
      pendingCourses: 0,
      errors: ["Invalid course data."],
    };
  }

  let weightedPoints = 0;
  let totalCredits = 0;
  let completedCourses = 0;
  let pendingCourses = 0;
  const errors = [];

  courses.forEach((course) => {
    if (!Number.isFinite(course.credits) || course.credits <= 0) {
      errors.push(`Invalid credits for ${course.name}.`);
      return;
    }

    if (!course.grade) {
      pendingCourses++;
      return;
    }

    const points = gradePoints[course.grade];

    if (!Number.isFinite(points) || points < 0) {
      errors.push(`Invalid grade for ${course.name}.`);
      return;
    }

    weightedPoints += course.credits * points;
    totalCredits += course.credits;
    completedCourses++;
  });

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
  const gradePoints = getGradePoints(university);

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

  semesters.forEach((semester, index) => {
    // Imported previous academic record
    if (semester.importedSGPA !== undefined) {
      const { importedSGPA, credits } = semester;

      if (
        !Number.isFinite(importedSGPA) ||
        importedSGPA < 0 ||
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

    semester.courses.forEach((course) => {
      if (!Number.isFinite(course.credits) || course.credits <= 0) {
        errors.push(`Invalid credits for ${course.name}.`);
        return;
      }

      if (!course.grade) return;

      const points = gradePoints[course.grade];

      if (!Number.isFinite(points) || points < 0) {
        errors.push(`Invalid grade for ${course.name}.`);
        return;
      }

      weightedPoints += course.credits * points;
      totalCredits += course.credits;
    });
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
  const config = gradingConfigs[university];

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
  if (!config || typeof config !== "object") {
    return {
      isValid: false,
      errors: ["Grading configuration is missing."],
    };
  }

  const errors = [];

  if (!config.name) {
    errors.push("Grading configuration needs a name.");
  }

  if (!config.gradePoints || typeof config.gradePoints !== "object") {
    errors.push("Grade points must be provided.");
  } else {
    const grades = Object.entries(config.gradePoints);

    if (grades.length === 0) {
      errors.push("At least one grade must be defined.");
    }

    grades.forEach(([grade, points]) => {
      if (!grade.trim()) {
        errors.push("Grade labels cannot be empty.");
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
