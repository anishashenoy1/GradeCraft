import {
  calculateCGPA,
  calculateSGPA,
  getGradePoints,
} from "./gpaCalculator";

function formatDisplayDate(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

function getScaleMax(gradingConfig) {
  try {
    const gradePoints = getGradePoints(gradingConfig);
    const numericPoints = Object.values(gradePoints).filter((pts) =>
      Number.isFinite(pts)
    );
    return numericPoints.length > 0 ? Math.max(...numericPoints) : null;
  } catch {
    return null;
  }
}

function evaluateSemester(semester, index, gradingConfig) {
  if (!semester || typeof semester !== "object" || Array.isArray(semester)) {
    return {
      semesterNumber: index + 1,
      sgpa: null,
      credits: 0,
      isImported: false,
      courses: [],
      errors: [`Invalid semester record at position ${index + 1}.`],
    };
  }

  const semesterNumber = Number.isFinite(semester.semesterNumber)
    ? semester.semesterNumber
    : index + 1;

  const hasImportedSGPA =
    semester.importedSGPA !== undefined && semester.importedSGPA !== null;
  const hasCoursesProp = semester.courses !== undefined;

  if (hasImportedSGPA && hasCoursesProp) {
    return {
      semesterNumber,
      sgpa: null,
      credits: 0,
      isImported: true,
      courses: [],
      errors: [
        `Semester ${semesterNumber} cannot have both importedSGPA and courses.`,
      ],
    };
  }

  if (semester.importedSGPA !== undefined && !hasCoursesProp) {
    const result = calculateCGPA([semester], gradingConfig);
    return {
      semesterNumber,
      sgpa: result.errors.length === 0 ? result.cgpa : null,
      credits: result.totalCredits,
      isImported: true,
      courses: [],
      errors: result.errors,
    };
  }

  if (!Array.isArray(semester.courses)) {
    return {
      semesterNumber,
      sgpa: null,
      credits: 0,
      isImported: false,
      courses: [],
      errors: [`Invalid courses for semester ${semesterNumber}.`],
    };
  }

  const sgpaResult = calculateSGPA(semester.courses, gradingConfig);
  return {
    semesterNumber,
    sgpa: sgpaResult.errors.length === 0 ? sgpaResult.sgpa : null,
    credits: sgpaResult.totalCredits,
    isImported: false,
    courses: semester.courses,
    errors: sgpaResult.errors,
  };
}

function formatCourseItem(course, index) {
  if (!course || typeof course !== "object" || Array.isArray(course)) {
    return {
      id: `invalid-course-${index}`,
      code: "—",
      name: "Invalid course record",
      creditsLabel: "Credits unavailable",
      grade: "—",
      hasProgress: false,
      progress: null,
    };
  }

  const code =
    (typeof course.courseCode === "string" && course.courseCode.trim()) ||
    (typeof course.code === "string" && course.code.trim()) ||
    "—";
  const name =
    (typeof course.name === "string" && course.name.trim()) || "Untitled course";
  const creditsLabel =
    Number.isFinite(course.credits) && course.credits > 0
      ? `${course.credits} ${course.credits === 1 ? "credit" : "credits"}`
      : "Credits pending";
  const grade =
    typeof course.grade === "string" && course.grade.trim()
      ? course.grade.trim()
      : "—";
  const hasProgress = Number.isFinite(course.progress);
  const progress = hasProgress
    ? Math.min(100, Math.max(0, course.progress))
    : null;

  return {
    id: `${code}-${name}-${index}`,
    code,
    name,
    creditsLabel,
    grade,
    hasProgress,
    progress,
  };
}

function evaluateGoal(currentCGPA, targetCGPA, maxGradePoint, hasErrors) {
  if (targetCGPA === null || targetCGPA === undefined || targetCGPA === "") {
    return {
      isValid: false,
      targetCGPA: null,
      targetLabel: "Not set",
      currentLabel:
        !hasErrors && currentCGPA !== null ? currentCGPA.toFixed(2) : "—",
      progressPercent: null,
      progressLabel: "—",
      barWidth: "0%",
      subtitle: "Set a target CGPA in your profile settings",
    };
  }

  const outOfRange =
    !Number.isFinite(targetCGPA) ||
    targetCGPA <= 0 ||
    (maxGradePoint !== null && targetCGPA > maxGradePoint);

  if (outOfRange) {
    return {
      isValid: false,
      targetCGPA: null,
      targetLabel: "Invalid",
      currentLabel:
        !hasErrors && currentCGPA !== null ? currentCGPA.toFixed(2) : "—",
      progressPercent: null,
      progressLabel: "—",
      barWidth: "0%",
      subtitle:
        maxGradePoint !== null
          ? `Target CGPA must be between 0 and ${maxGradePoint.toFixed(2)}`
          : "Target CGPA must be a positive number",
    };
  }

  if (hasErrors || currentCGPA === null) {
    return {
      isValid: true,
      targetCGPA,
      targetLabel: targetCGPA.toFixed(2),
      currentLabel: "—",
      progressPercent: null,
      progressLabel: "—",
      barWidth: "0%",
      subtitle: hasErrors
        ? "Fix validation errors to calculate goal progress"
        : "Complete at least one graded semester to track progress",
    };
  }

  const progressPercent = Number(
    Math.min(100, Math.max(0, (currentCGPA / targetCGPA) * 100)).toFixed(1)
  );

  return {
    isValid: true,
    targetCGPA,
    targetLabel: targetCGPA.toFixed(2),
    currentLabel: currentCGPA.toFixed(2),
    progressPercent,
    progressLabel: `${progressPercent}%`,
    barWidth: `${progressPercent}%`,
    subtitle: "Based on current CGPA relative to target",
  };
}

export function buildDashboardViewModel({
  student = {},
  settings = {},
  tasks = [],
  now = new Date(),
} = {}) {
  const safeStudent =
    student && typeof student === "object" ? student : {};
  const safeSummary =
    safeStudent.summary && typeof safeStudent.summary === "object"
      ? safeStudent.summary
      : {};
  const safeSettings =
    settings && typeof settings === "object" ? settings : {};
  const gradingConfig = safeStudent.gradingConfig ?? "default";

  const semesters = Array.isArray(safeStudent.semesters)
    ? safeStudent.semesters
    : [];
  const mandatoryNonGPACourses = Array.isArray(
    safeStudent.mandatoryNonGPACourses
  )
    ? safeStudent.mandatoryNonGPACourses
    : [];

  const cgpaInput = [
    ...semesters,
    ...(mandatoryNonGPACourses.length > 0
      ? [{ courses: mandatoryNonGPACourses }]
      : []),
  ];

  const cgpaResult = calculateCGPA(cgpaInput, gradingConfig);
  const scaleMax = getScaleMax(gradingConfig);

  const sortedSemesters = [...semesters].sort((a, b) => {
    const aNum = Number.isFinite(a?.semesterNumber) ? a.semesterNumber : 0;
    const bNum = Number.isFinite(b?.semesterNumber) ? b.semesterNumber : 0;
    return aNum - bNum;
  });

  const evaluatedSemesters = sortedSemesters.map((semester, index) =>
    evaluateSemester(semester, index, gradingConfig)
  );

  const performanceData = evaluatedSemesters
    .filter((sem) => sem.errors.length === 0 && sem.sgpa !== null)
    .map((sem) => ({
      semester: `Sem ${sem.semesterNumber}`,
      sgpa: sem.sgpa,
    }));

  const completedSemesters = evaluatedSemesters.filter(
    (sem) => sem.errors.length === 0 && sem.sgpa !== null
  );
  const latestCompletedSemester =
    completedSemesters.length > 0
      ? completedSemesters[completedSemesters.length - 1]
      : null;

  const currentSemester = Number.isFinite(safeSummary.currentSemester)
    ? safeSummary.currentSemester
    : null;

  const allErrors = Array.from(new Set(cgpaResult.errors));
  const hasErrors = allErrors.length > 0;

  const effectiveCGPA = !hasErrors ? cgpaResult.cgpa : null;
  const effectiveLatestSGPA =
    !hasErrors && latestCompletedSemester
      ? latestCompletedSemester.sgpa
      : null;

  const totalCompletedCourseCount =
    semesters.reduce(
      (sum, sem) =>
        sum + (Array.isArray(sem?.courses) ? sem.courses.length : 0),
      0
    ) + mandatoryNonGPACourses.length;

  const latestCourses = latestCompletedSemester
    ? latestCompletedSemester.courses.map((course, idx) =>
        formatCourseItem(course, idx)
      )
    : [];

  const goal = evaluateGoal(
    effectiveCGPA,
    safeSettings.targetCGPA,
    scaleMax,
    hasErrors
  );

  const studentName =
    typeof safeSettings.name === "string" && safeSettings.name.trim()
      ? safeSettings.name.trim()
      : "Student";
  const studentRole =
    typeof safeSettings.role === "string" && safeSettings.role.trim()
      ? safeSettings.role.trim()
      : "Undergraduate";
  const avatarInitial =
    typeof safeSettings.avatarInitial === "string" &&
    safeSettings.avatarInitial.trim()
      ? safeSettings.avatarInitial.trim()[0].toUpperCase()
      : studentName[0].toUpperCase();
  const academicYear =
    typeof safeSettings.academicYear === "string" &&
    safeSettings.academicYear.trim()
      ? safeSettings.academicYear.trim()
      : "—";

  const stats = [
    {
      title: "Current CGPA",
      value: effectiveCGPA !== null ? effectiveCGPA.toFixed(2) : "—",
      subtitle: hasErrors
        ? "Resolve validation errors"
        : effectiveCGPA !== null
          ? `${cgpaResult.totalCredits} GPA credits${
              cgpaResult.earnedCredits !== null
                ? ` · ${cgpaResult.earnedCredits} earned`
                : ""
            }`
          : "Awaiting semester results",
    },
    {
      title: "Latest SGPA",
      value:
        effectiveLatestSGPA !== null ? effectiveLatestSGPA.toFixed(2) : "—",
      subtitle: hasErrors
        ? "Resolve validation errors"
        : latestCompletedSemester
          ? `Semester ${latestCompletedSemester.semesterNumber}${
              currentSemester !== null &&
              currentSemester !== latestCompletedSemester.semesterNumber
                ? ` · Active: Sem ${currentSemester}`
                : ""
            }`
          : currentSemester !== null
            ? `Semester ${currentSemester} in progress`
            : "No completed semesters",
    },
    {
      title: "Courses completed",
      value: String(totalCompletedCourseCount),
      subtitle:
        !hasErrors && cgpaResult.earnedCredits !== null
          ? `${cgpaResult.earnedCredits} earned credits`
          : `${cgpaResult.totalCredits} GPA credits`,
    },
    {
      title: "Target CGPA",
      value: goal.targetLabel,
      subtitle: goal.isValid
        ? scaleMax !== null
          ? `On ${scaleMax}-point scale`
          : "Your academic goal"
        : goal.subtitle,
    },
  ];

  const courseSectionSubtitle = latestCompletedSemester
    ? latestCompletedSemester.isImported
      ? `Semester ${latestCompletedSemester.semesterNumber} (imported summary record)`
      : `Latest completed: Semester ${latestCompletedSemester.semesterNumber}${
          currentSemester !== null &&
          currentSemester !== latestCompletedSemester.semesterNumber
            ? ` · Currently in Sem ${currentSemester}`
            : ""
        }`
    : currentSemester !== null
      ? `No completed courses recorded yet (Sem ${currentSemester} active)`
      : "No completed courses recorded yet";

  return {
    formattedDate: formatDisplayDate(now),
    profile: {
      name: studentName,
      accountLabel:
        typeof safeSettings.accountLabel === "string" &&
        safeSettings.accountLabel.trim()
          ? safeSettings.accountLabel.trim()
          : "Student Account",
      role: studentRole,
      avatarInitial,
      academicYear,
      institution:
        typeof safeSummary.institution === "string" &&
        safeSummary.institution.trim()
          ? safeSummary.institution.trim()
          : "Your University",
      currentSemester,
    },
    stats,
    performanceData,
    scaleMax: scaleMax ?? 10,
    goal,
    latestCompletedSemester,
    latestCourses,
    courseSectionSubtitle,
    tasks: Array.isArray(tasks) ? tasks : [],
    errors: allErrors,
  };
}
