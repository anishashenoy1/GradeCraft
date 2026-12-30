# GradeCraft 🎓

**Your academics, understood. Your goals, within reach.**

GradeCraft is a multi-university academic performance and planning platform designed to help students track their academic progress, calculate GPA, set realistic goals, and make informed decisions about their studies.

Rather than being just another GPA calculator, GradeCraft aims to bring academic tracking, performance analytics, and personalized academic planning together in one place.

## ✨ Features

### Currently Implemented

- **Academic Dashboard** – A centralized view of academic performance and progress using sample student data.
- **Performance Overview** – Visualize semester-wise academic performance through charts and statistics.
- **Course Overview** – View academic records, including courses, credits, and grades.
- **Configurable GPA Calculation Engine** – Credit-weighted SGPA and CGPA calculations with support for different grading rules.
- **Multiple Grading Configurations** – Support for predefined grading presets and custom grading systems.
- **Academic Profile Setup** – A four-step onboarding wizard to configure:
  - Personal and academic details.
  - University grading system or custom grading scale.
  - Academic structure, including programme duration and semesters.
  - Target CGPA and SGPA goals.
- **Input Validation** – Validation of academic details, grading configurations, and academic goals.
- **Authentication UI** – Login and signup pages with email/password and Google sign-in options.
- **Protected Routing** – Separate public and authenticated routes to restrict access to dashboard pages.
- **Supabase Client Configuration** – Initial Supabase integration with environment-variable validation and safe handling of missing configuration.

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
- **Cloud Persistence** – Store academic profiles and academic records securely across devices.
- **Authentication Completion** – Complete Supabase project configuration, email authentication testing, and Google OAuth provider setup.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Development environment and build tool |
| JavaScript | Application logic |
| Tailwind CSS 4 | Styling |
| Recharts | Data visualization |
| Lucide React | Icons |
| Supabase | Authentication and backend infrastructure |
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
│   ├── components/
│   │   └── auth/
│   │       ├── AuthLayout.jsx
│   │       ├── ProtectedRoute.jsx
│   │       └── PublicOnlyRoute.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── authContext.js
│   ├── hooks/
│   │   └── useAuth.js
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   └── SignupPage.jsx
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
- `components/auth/` – Contains authentication layouts and route protection components.
- `context/` – Manages authentication state and session handling.
- `hooks/` – Contains reusable authentication hooks.
- `lib/` – Contains Supabase client configuration.
- `pages/` – Contains login and signup pages.
- `data/` – Contains sample student records and grading configurations.
- `utils/` – Contains reusable GPA calculation, dashboard data preparation, and onboarding validation logic.
- `App.jsx` – Main application component and route configuration.
- `main.jsx` – Application entry point with routing and authentication providers.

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

### Environment Configuration

GradeCraft uses Supabase for authentication and backend integration.

1. Create a Supabase project.
2. Create a `.env.local` file in the project root.
3. Add your Supabase project credentials:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
   ```

4. Replace the placeholders with your actual Supabase project URL and publishable key.

**Important:** Never expose your Supabase secret or service-role key in frontend environment variables or commit your `.env.local` file to Git.

Authentication requires valid Supabase configuration. Google sign-in also requires configuring the Google OAuth provider in the Supabase dashboard.

### Run Locally

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint checks |
| `npm run preview` | Preview the production build |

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

GradeCraft currently includes an academic dashboard, a configurable GPA calculation engine, a four-step academic profile setup wizard, and the initial authentication and Supabase integration.

Authentication pages and protected routing are implemented, but Supabase credentials and OAuth provider configuration are still required to enable and test authentication.

Cloud persistence, personalized dashboard integration, interactive academic record management, and advanced planning features are part of the ongoing development roadmap.

---

**Built with curiosity, code, and a goal to make academic planning smarter.** 💜
