import { useEffect, useState } from "react";
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from "../lib/supabaseClient";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setAuthError(error.message);
        } else {
          setSession(data?.session ?? null);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setAuthError(
          err instanceof Error ? err.message : "Failed to restore session."
        );
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      setAuthError(null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithEmail = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        data: null,
        error: new Error(supabaseConfigError || "Supabase is not configured."),
      };
    }

    return supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
  };

  const signUpWithEmail = async ({ email, password, fullName }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        data: null,
        error: new Error(supabaseConfigError || "Supabase is not configured."),
      };
    }

    const trimmedName = typeof fullName === "string" ? fullName.trim() : "";

    return supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: trimmedName ? { full_name: trimmedName } : undefined,
      },
    });
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        data: null,
        error: new Error(supabaseConfigError || "Supabase is not configured."),
      };
    }

    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  const signOut = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(supabaseConfigError || "Supabase is not configured."),
      };
    }

    const result = await supabase.auth.signOut();
    if (!result.error) {
      setSession(null);
    }
    return result;
  };

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    authError,
    isSupabaseConfigured,
    supabaseConfigError,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
