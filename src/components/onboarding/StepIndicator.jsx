import { Check } from "lucide-react";

export function StepIndicator({ steps, currentStep, maxVisitedStep, onStepSelect }) {
  const progressPercent = Math.round(((currentStep - 1) / steps.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Step {currentStep} of {steps.length}
        </span>
        <span className="font-medium text-violet-300">{progressPercent}% complete</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-400 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => {
          const isCurrent = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isClickable = step.id <= maxVisitedStep && step.id !== currentStep;

          return (
            <button
              key={step.id}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepSelect(step.id)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                isCurrent
                  ? "border-violet-500/40 bg-violet-600/15"
                  : isCompleted
                    ? "border-emerald-500/20 bg-emerald-500/8 hover:border-emerald-500/40"
                    : "border-white/8 bg-[#151522]/60 opacity-60"
              } ${isClickable ? "cursor-pointer" : "cursor-default"}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isCurrent
                    ? "bg-violet-600 text-white"
                    : isCompleted
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/8 text-slate-400"
                }`}
              >
                {isCompleted ? <Check size={15} /> : step.id}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {step.title}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {step.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
