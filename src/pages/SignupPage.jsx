import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { AuthLayout } from "../components/auth/AuthLayout";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:cursor-not-allowed disabled:opacity-50";

export function SignupPage() {
  const {
    signUpWithEmail,
    signInWithGoogle,
    isSupabaseConfigured,
    supabaseConfigError,
    authError,
  } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await signUpWithEmail({
        email: trimmedEmail,
        password,
        fullName,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data?.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setSuccessMessage(
          "Account created! Check your email inbox to confirm your address before signing in."
        );
        setPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to create your account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setErrorMessage(error.message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to start Google sign-in."
      );
      setGoogleLoading(false);
    }
  };

  const displayError = errorMessage || authError;
  const disabled = !isSupabaseConfigured || submitting || googleLoading;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your semesters, GPA, and academic goals."
      configError={!isSupabaseConfigured ? supabaseConfigError : null}
    >
      {displayError && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-rose-400" />
          <span>{displayError}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          <CheckCircle2
            size={15}
            className="mt-0.5 shrink-0 text-emerald-400"
          />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Full name <span className="text-slate-500">(optional)</span>
          </label>
          <input
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
  setFullName(e.target.value);
  setErrorMessage("");
  setSuccessMessage("");
}}
            placeholder="Your name"
            disabled={disabled}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Email address
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
  setEmail(e.target.value);
  setErrorMessage("");
  setSuccessMessage("");
}}
            placeholder="you@university.edu"
            disabled={disabled}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Password
          </label>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
  setPassword(e.target.value);
  setErrorMessage("");
  setSuccessMessage("");
}}
            placeholder="At least 6 characters"
            disabled={disabled}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300">
            Confirm password
          </label>
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
  setConfirmPassword(e.target.value);
  setErrorMessage("");
  setSuccessMessage("");
}}
            placeholder="Re-enter your password"
            disabled={disabled}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={disabled}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus size={16} />
              Create account
            </>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/8" />
        <span className="text-[11px] uppercase tracking-wider text-slate-500">
          or
        </span>
        <div className="h-px flex-1 bg-white/8" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={disabled}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {googleLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Redirecting to Google...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
              />
            </svg>
            Continue with Google
          </>
        )}
      </button>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-violet-300 hover:text-violet-200"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
