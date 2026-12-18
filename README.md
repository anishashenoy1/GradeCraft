# GradeCraft 🎓

**Your academics, understood. Your goals, within reach.**

GradeCraft is a multi-university academic performance and planning platform designed to help students track their academic progress, calculate GPA, set realistic goals, and make informed decisions about their studies.

Rather than being just another GPA calculator, GradeCraft aims to bring academic tracking, performance analytics, and personalized academic planning together in one place.

## ✨ Features

### Currently Implemented

- **Academic Dashboard** – A centralized view of academic performance and progress.
- **Performance Overview** – Visualize semester-wise academic performance through charts and statistics.
- **Course Overview** – View academic records, including courses, credits, and grades from sample student data.
- **Configurable GPA Calculation Engine** – Credit-weighted SGPA and CGPA calculations with support for different grading rules.
- **Multiple Grading Configurations** – Support for predefined grading presets and custom grading systems.
- **Academic Profile Setup** – A four-step onboarding wizard to configure:
  - Personal and academic details.
  - University grading system or custom grading scale.
  - Academic structure, including programme duration and semesters.
  - Target CGPA and SGPA goals.
- **Input Validation** – Validation of academic details, grading configurations, and academic goals.

### Planned Features

- **Profile Persistence** – Save academic profiles and restore them across sessions.
- **Personalized Dashboard** – Generate dashboard data based on the student's configured academic profile.
- **Course & Marks Management** – Add, edit, and manage courses, credits, grades, and assessment marks.
- **Grade Predictor** – Explore possible grades based on assessment performance.
- **What-if Simulator** – Understand how different grades could affect SGPA and CGPA.
- **Academic Goal Planner** – Set target GPAs and track progress towards them.
- **Performance Analytics** – Compare academic performance and identify trends.
- **Calendar & Task Management** – Keep track of academic deadlines and tasks.
- **Attendance Tracker** – Monitor attendance and stay on top of academic requirements.
- **AI-powered Insights** – Explore personalized academic recommendations in future versions.
- **Authentication & Cloud Storage** – Enable secure accounts and access to academic profiles across devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Development environment and build tool |
| JavaScript | Application logic |
| Tailwind CSS 4 | Styling |
| Recharts | Data visualization |
| Lucide React | Icons |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
GradeCraft/
├── public/
├── src/
│   ├── components/
│   │   └── onboarding/
│   │       ├── AcademicProfileSetup.jsx
│   │       ├── AcademicDetailsStep.jsx
│   │       ├── GradingConfigStep.jsx
│   │       ├── AcademicStructureStep.jsx
│   │       └── AcademicGoalsStep.jsx
│   ├── data/
│   │   ├── gradingConfig.js
│   │   └── studentData.js
│   ├── utils/
│   │   ├── gpaCalculator.js
│   │   ├── dashboardViewModel.js
│   │   └── onboardingHelpers.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

- `components/onboarding/` – Contains the academic profile setup wizard and its individual steps.
- `data/` – Contains sample student records and grading configurations.
- `utils/` – Contains reusable GPA calculation, dashboard data preparation, and onboarding validation logic.
- `App.jsx` – Main application component and dashboard interface.

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/anishashenoy1/GradeCraft.git
   ```

2. Navigate to the project directory:

   ```bash
   cd GradeCraft
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## 🧮 GPA Calculation

GradeCraft uses credit-weighted calculations rather than simply averaging course grades.

**SGPA:**

\[
SGPA = \frac{\sum (Credits \times Grade\ Points)}{\sum Credits}
\]

**CGPA:**

\[
CGPA = \frac{\sum (Semester\ Grade\ Points \times Semester\ Credits)}{\sum Semester\ Credits}
\]

The GPA calculation engine supports configurable grading rules, including whether a grade contributes to GPA, earns credits, or requires a makeup examination.

This allows GradeCraft to adapt to different university grading policies instead of assuming one universal grading system.

*Note: Grading rules should always be configured or verified against the relevant institution's official academic regulations.*

## 🌱 Project Vision

The long-term goal of GradeCraft is to make academic planning more transparent and accessible.

Students should be able to understand not just where they stand academically, but also what they can do to reach their goals.

GradeCraft is being developed with multi-university support in mind, allowing students from different institutions, programmes, and grading systems to use a common academic planning platform.

## 📌 Project Status

**Under active development**

GradeCraft currently includes an academic dashboard, a configurable GPA calculation engine, and an academic profile setup wizard.

Persistence, personalized dashboard integration, interactive academic record management, and advanced planning features are part of the ongoing development roadmap.

---

**Built with curiosity, code, and a goal to make academic planning smarter.** 💜
