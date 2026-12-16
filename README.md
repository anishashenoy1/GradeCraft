# GradeCraft 🎓

**Your academics, understood. Your goals, within reach.**

GradeCraft is a multi-university academic performance and planning platform designed to help students track their academic progress, calculate GPA, set realistic goals, and make informed decisions about their studies.

Rather than being just another GPA calculator, GradeCraft aims to bring academic tracking, performance analytics, and personalized planning together in one place.

## ✨ Features

### Currently Implemented
- **Academic Dashboard** – A centralized view of academic performance and progress.
- **Performance Overview** – Visualize semester-wise academic performance.
- **Course Overview** – View tracked courses, credits, and grades.
- **GPA Calculation Logic** – Credit-weighted SGPA and CGPA calculation utilities.
- **Configurable Grading Structure** – A foundation for supporting different university grading systems.

### Planned Features
- **Course & Marks Management** – Add, edit, and manage courses, credits, and assessment marks.
- **SGPA & CGPA Calculator** – Automatically calculate academic scores from course-level records.
- **Grade Predictor** – Explore possible grades based on assessment performance.
- **What-if Simulator** – Understand how different grades could affect your GPA.
- **Academic Goal Planner** – Set target GPAs and track progress towards them.
- **Performance Analytics** – Compare semester performance and identify trends.
- **Calendar & Task Management** – Keep track of academic deadlines and tasks.
- **Attendance Tracker** – Monitor attendance and stay on top of requirements.
- **AI-powered Insights** – Explore personalized academic recommendations in future versions.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development environment and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| Recharts | Data visualization |
| Lucide React | Icons |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
GradeCraft/
├── public/
├── src/
│   ├── data/
│   │   ├── dashboardData.js
│   │   └── gradingConfig.js
│   ├── utils/
│   │   └── gpaCalculator.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

- `data/` – Contains dashboard information and grading configurations.
- `utils/` – Contains reusable academic calculation logic.
- `App.jsx` – Main React application and dashboard interface.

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

The grading configuration is designed to be customizable, allowing GradeCraft to support different university grading scales instead of assuming one universal system.

*Note: The current grading configuration is illustrative and should be replaced or verified against the relevant institution's official grading policy.*

## 🌱 Project Vision

The long-term goal of GradeCraft is to make academic planning more transparent and accessible by helping students understand not just where they stand academically, but also what they can do to reach their goals.

GradeCraft is being developed with multi-university support in mind, so its grading and academic rules can adapt to different institutions.

## 📌 Project Status

<badge color="success">Under active development</badge>

GradeCraft is currently in its early development stage. The dashboard and foundational GPA calculation logic are implemented, while interactive academic management and planning features are being developed.

---

**Built with curiosity, code, and a goal to make academic planning smarter.** 💜
