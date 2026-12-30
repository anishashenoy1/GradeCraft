import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import {
  DEFAULT_COUNTRY,
  ONBOARDING_STEPS,
  buildOnboardingProfile,
  createEmptyGradeEntry,
  getScaleMaxFromConfig,
  resolveSelectedGradingConfig,
  validateStep1,
  validateStep2,
  validateStep3,
  validateStep4,
} from "../../utils/onboardingHelpers";
import { StepIndicator } from "./StepIndicator";
import { AcademicDetailsStep } from "./AcademicDetailsStep";
import { GradingConfigStep } from "./GradingConfigStep";
import { AcademicStructureStep } from "./AcademicStructureStep";
import { AcademicGoalsStep } from "./AcademicGoalsStep";

function createInitialFormState() {
  return {
    details: {
      studentName: "",
      institution: "",
      country: DEFAULT_COUNTRY,
      degree: "",
      programme: "",
      academicYear: "",
      programmeDurationYears: "",
    },
    grading: {
      mode: "preset",
      presetId: "",
      customName: "",
      customEntries: [createEmptyGradeEntry("initial-1")],
    },
    structure: {
      totalSemesters: "",
      currentSemester: "",
    },
    goals: {
      targetCGPA: "",
      targetSGPA: "",
    },
  };
}

export function AcademicProfileSetup({ onComplete, onCancel }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);
  const [formState, setFormState] = useState(createInitialFormState);
  const [stepValidation, setStepValidation] = useState({
    1: { errors: {} },
    2: { errors: {}, rowErrors: {} },
    3: { errors: {} },
    4: { errors: {} },
  });
  const [completedProfile, setCompletedProfile] = useState(null);

  const selectedGradingConfig = resolveSelectedGradingConfig(formState.grading);
  const scaleMax = getScaleMaxFromConfig(selectedGradingConfig);

  const updateDetails = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      details: { ...prev.details, [field]: value },
    }));
    setStepValidation((prev) => ({
      ...prev,
      1: {
        errors: { ...prev[1].errors, [field]: undefined },
      },
    }));
  };

  const updateGrading = (nextGrading) => {
    setFormState((prev) => ({ ...prev, grading: nextGrading }));
    setStepValidation((prev) => ({
      ...prev,
      2: { errors: {}, rowErrors: {} },
    }));
  };

  const updateStructure = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      structure: { ...prev.structure, [field]: value },
    }));
    setStepValidation((prev) => ({
      ...prev,
      3: {
        errors: { ...prev[3].errors, [field]: undefined },
      },
    }));
  };

  const updateGoals = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      goals: { ...prev.goals, [field]: value },
    }));
    setStepValidation((prev) => ({
      ...prev,
      4: {
        errors: { ...prev[4].errors, [field]: undefined, general: undefined },
      },
    }));
  };

  const validateCurrentStep = (stepNumber) => {
    if (stepNumber === 1) {
      const result = validateStep1(formState.details);
      setStepValidation((prev) => ({ ...prev, 1: result }));
      return result.isValid;
    }

    if (stepNumber === 2) {
      const result = validateStep2(formState.grading);
      setStepValidation((prev) => ({ ...prev, 2: result }));
      return result.isValid;
    }

    if (stepNumber === 3) {
      const result = validateStep3(formState.structure);
      setStepValidation((prev) => ({ ...prev, 3: result }));
      return result.isValid;
    }

    if (stepNumber === 4) {
      const result = validateStep4(formState.goals, selectedGradingConfig);
      setStepValidation((prev) => ({ ...prev, 4: result }));
      return result.isValid;
    }

    return false;
  };

  const handleNext = () => {
    if (!validateCurrentStep(currentStep)) {
      return;
    }

    if (currentStep < ONBOARDING_STEPS.length) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setMaxVisitedStep((prev) => Math.max(prev, nextStep));
      return;
    }

    // Re-validate all earlier steps before finalizing so no validation error can remain.
    const s1 = validateStep1(formState.details);
    const s2 = validateStep2(formState.grading);
    const s3 = validateStep3(formState.structure);
    const s4 = validateStep4(formState.goals, selectedGradingConfig);
    setStepValidation({ 1: s1, 2: s2, 3: s3, 4: s4 });

    if (!s1.isValid) {
      setCurrentStep(1);
      return;
    }
    if (!s2.isValid) {
      setCurrentStep(2);
      return;
    }
    if (!s3.isValid) {
      setCurrentStep(3);
      return;
    }
    if (!s4.isValid) {
      setCurrentStep(4);
      return;
    }

    const payload = buildOnboardingProfile(formState);
    setCompletedProfile(payload);
    if (typeof onComplete === "function") {
      onComplete(payload);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };
  const handleStartOver = () => {
  const confirmed = window.confirm(
    "Are you sure you want to start over? All your current onboarding responses will be cleared."
  );

  if (!confirmed) return;

  setFormState(createInitialFormState());
  setCurrentStep(1);
  setMaxVisitedStep(1);
  setCompletedProfile(null);
  setStepValidation({
    1: { errors: {} },
    2: { errors: {}, rowErrors: {} },
    3: { errors: {} },
    4: { errors: {} },
  });
};

  if (completedProfile) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-white/8 bg-[#151522] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              Academic profile ready
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Your profile setup is complete and validated for GradeCraft&apos;s GPA calculator.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/8 bg-[#0d0d16] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Student &amp; Programme
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              {completedProfile.profile.name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {completedProfile.profile.degree} · {completedProfile.profile.programme}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {completedProfile.profile.institution}, {completedProfile.profile.country} · {completedProfile.profile.academicYear}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Programme duration: {completedProfile.profile.programmeDurationYears}{" "}
              {completedProfile.profile.programmeDurationYears === 1 ? "year" : "years"}
            </p>
          </div>

          <div className="rounded-xl border border-white/8 bg-[#0d0d16] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Grading &amp; Goals
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              {completedProfile.gradingConfig.name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Semester {completedProfile.academicStructure.currentSemester} of{" "}
              {completedProfile.academicStructure.totalSemesters}
            </p>
            <p className="mt-1 text-xs text-violet-300">
              Target CGPA: {completedProfile.goals.targetCGPA} / {completedProfile.goals.scaleMax}
              {completedProfile.goals.targetSGPA !== null
                ? ` · Target SGPA: ${completedProfile.goals.targetSGPA}`
                : ""}
            </p>
          </div>
        </div>

       <div className="flex flex-wrap items-center gap-3 border-t border-white/8 pt-5">
  <button
    type="button"
    onClick={() => {
  setCompletedProfile(null);
  setCurrentStep(1);
}}
    className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/5"
  >
    Edit responses
  </button>

  <button
    type="button"
    onClick={handleStartOver}
    className="rounded-xl border border-rose-500/20 px-4 py-2.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
  >
    Start over
  </button>

  {onCancel && (
    <button
      type="button"
      onClick={onCancel}
      className="ml-auto rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
    >
      Return to Dashboard
    </button>
  )}
</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-white/8 bg-[#151522] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
            <GraduationCap size={21} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              Academic Profile Setup
            </h2>
            <p className="text-xs text-slate-400">
              Configure your university, grading system, semesters, and academic goals.
            </p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5"
          >
            Back to Dashboard
          </button>
        )}
      </div>
     
      <StepIndicator
        steps={ONBOARDING_STEPS}
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        onStepSelect={(stepId) => {
          if (stepId < currentStep || validateCurrentStep(currentStep)) {
            setCurrentStep(stepId);
          }
        }}
      />

      <div className="rounded-2xl border border-white/8 bg-[#11111d] p-5 sm:p-6">
        {currentStep === 1 && (
          <AcademicDetailsStep
            values={formState.details}
            errors={stepValidation[1].errors}
            onChange={updateDetails}
          />
        )}

        {currentStep === 2 && (
          <GradingConfigStep
            value={formState.grading}
            validation={stepValidation[2]}
            onChange={updateGrading}
          />
        )}

        {currentStep === 3 && (
          <AcademicStructureStep
            values={formState.structure}
            errors={stepValidation[3].errors}
            onChange={updateStructure}
          />
        )}

        {currentStep === 4 && (
          <AcademicGoalsStep
            values={formState.goals}
            scaleMax={scaleMax}
            errors={stepValidation[4].errors}
            onChange={updateGoals}
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
        >
          {currentStep === ONBOARDING_STEPS.length
            ? "Complete setup"
            : "Continue"}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
