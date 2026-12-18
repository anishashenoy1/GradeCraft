// MIT Manipal grading scale reference.
// Grade points, pass/fail status, GPA inclusion, earned credits, and makeup requirements are kept separate.
export const mitManipalGradingConfig = {
  name: "MIT Manipal Grading System",
  institution: "MIT Manipal",
  scale: "10-point",
  grades: {
    "A+": {
      gradePoints: 10,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    A: {
      gradePoints: 9,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    B: {
      gradePoints: 8,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    C: {
      gradePoints: 7,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    D: {
      gradePoints: 6,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    E: {
      gradePoints: 5,
      status: "Pass",
      countsTowardsGPA: true,
      earnsCredits: true,
      makeupRequired: false,
    },
    // Provisional assumption: F, DT, and I are set to countsTowardsGPA: true;
    // their exact GPA-denominator treatment is not yet officially verified.
    F: {
      gradePoints: 0,
      status: "Fail",
      countsTowardsGPA: true,
      earnsCredits: false,
      makeupRequired: true,
    },
    DT: {
      gradePoints: 0,
      status: "Fail",
      countsTowardsGPA: true,
      earnsCredits: false,
      makeupRequired: true,
    },
    I: {
      gradePoints: 0,
      status: "Fail",
      countsTowardsGPA: true,
      earnsCredits: false,
      makeupRequired: true,
    },
    S: {
      gradePoints: null,
      status: "Satisfactory",
      countsTowardsGPA: false,
      earnsCredits: true,
      makeupRequired: false,
    },
  },
};

// Helper that derives gradePoints, countsTowardsGPA, and earnsCredits from the grading config.
function createCourse(courseCode, name, credits, grade) {
  const gradeRule = Object.prototype.hasOwnProperty.call(
    mitManipalGradingConfig.grades,
    grade
  )
    ? mitManipalGradingConfig.grades[grade]
    : undefined;

  if (!gradeRule) {
    throw new Error(`Unknown grade "${grade}" for course ${courseCode}.`);
  }

  return {
    courseCode,
    name,
    credits,
    grade,
    gradePoints: gradeRule.gradePoints,
    countsTowardsGPA: gradeRule.countsTowardsGPA,
    earnsCredits: gradeRule.earnsCredits,
  };
}

// High-level academic summary; reported CGPA is preserved as a reference value.
export const studentSummary = {
  institution: "MIT Manipal",
  currentSemester: 4,
  reportedCGPA: 8.05,
  totalEarnedCredits: 65,
  gpaCountedCredits: 63,
};

// Completed semester records; reported SGPA is preserved as a reference value.
export const semesterRecords = [
  {
    semesterNumber: 1,
    reportedSGPA: 7.65,
    gpaCountedCredits: 20,
    courses: [
      createCourse("HUM 1071", "Communication Skills in English", 2, "B"),
      createCourse("CSS 1001", "Programming for Problem Solving", 3, "C"),
      createCourse("MAT 1103", "Computational Mathematics-I", 4, "B"),
      createCourse("MME 1021", "Workshop Practice", 1, "A"),
      createCourse("CSS 1021", "Programming for Problem Solving Lab", 1, "D"),
      createCourse("PHY 1003", "Applied Physics for Engineers", 3, "B"),
      createCourse("ECE 1003", "Fundamentals of Electronics", 3, "C"),
      createCourse(
        "MME 1003",
        "Fundamentals of Mechanical Engineering",
        3,
        "B"
      ),
    ],
  },
  {
    semesterNumber: 2,
    reportedSGPA: 8.41,
    gpaCountedCredits: 22,
    courses: [
      createCourse("CHM 1003", "Applied Chemistry for Engineers", 3, "A"),
      createCourse(
        "ELE 1003",
        "Fundamentals of Electrical Engineering",
        3,
        "A"
      ),
      createCourse(
        "CIV 1003",
        "Engineering Mechanics and Smart Buildings",
        3,
        "A"
      ),
      createCourse("CIV 1004", "Environmental Studies", 2, "B"),
      createCourse(
        "MME 1022",
        "Computer Aided Engineering Graphics",
        1,
        "A"
      ),
      createCourse("MAT 1203", "Computational Mathematics-II", 4, "C"),
      createCourse(
        "CSS 1023",
        "Introduction to Object Oriented Programming Lab",
        1,
        "B"
      ),
      createCourse("CSS 1022", "Data Visualisation", 2, "B"),
      createCourse(
        "CSS 1002",
        "Introduction to Object Oriented Programming",
        3,
        "A"
      ),
    ],
  },
  {
    semesterNumber: 3,
    reportedSGPA: 8.05,
    gpaCountedCredits: 21,
    courses: [
      createCourse("CES 2112", "Digital Systems Lab", 1, "B"),
      createCourse("CES 2103", "Data Analytics", 4, "A"),
      createCourse(
        "CES 2102",
        "Data Communication and Computer Networks",
        4,
        "B"
      ),
      createCourse("SMS 2101", "Discrete Mathematical Structures", 3, "C"),
      createCourse("CES 2101", "Data Structures", 4, "B"),
      createCourse("CES 2111", "Data Structures Lab", 1, "B"),
      createCourse(
        "CES 2104",
        "Digital Systems and Computer Organization",
        4,
        "B"
      ),
    ],
  },
];

// Mandatory S-grade courses: earn credit towards degree total, excluded from SGPA/CGPA.
export const mandatoryNonGPACourses = [
  createCourse(
    "IPE 1071",
    "Universal Human Values and Professional Ethics",
    1,
    "S"
  ),
  createCourse("HUM 1072", "Human Rights and Constitution", 1, "S"),
];

// Unified student dataset export for future dashboard and planner integration.
export const studentData = {
  summary: studentSummary,
  gradingConfig: mitManipalGradingConfig,
  semesters: semesterRecords,
  mandatoryNonGPACourses,
};
