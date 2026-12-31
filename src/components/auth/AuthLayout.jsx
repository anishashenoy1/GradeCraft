import { AlertTriangle, GraduationCap, Loader2 } from "lucide-react";

export function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d0d16] p-6 text-slate-200">
      <div
  role="status"
  aria-live="polite"
  className="flex flex-col items-center gap-3 rounded-2xl border border-white/8 bg-[#151522] px-8 py-7"
>
        <Loader2 size={24} className="animate-spin text-violet-400" />
        <p className="text-sm font-medium text-slate-300">
          Checking your session...
        </p>
      </div>
    </div>
  );
}

export function AuthLayout({ title, subtitle, configError, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d0d16] px-4 py-10 text-slate-200">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-950/40">
            <GraduationCap size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              GradeCraft
            </h1>
            <p className="text-[10px] tracking-widest text-slate-500">
              YOUR ACADEMIC COMPANION
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#151522] p-6 shadow-2xl shadow-black/40 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">{title}</h2>
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          </div>

          {configError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <AlertTriangle
                size={16}
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <div>
                <p className="font-semibold text-amber-100">
                  Supabase setup required
                </p>
                <p className="mt-1 leading-relaxed text-amber-200/90">
                  {configError}
                </p>
              </div>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
