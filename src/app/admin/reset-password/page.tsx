"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let cancelled = false;

    async function init() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const tokenHash = params.get("token_hash");
      const type = params.get("type");

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (cancelled) return;
        if (exchangeError) {
          setError(
            "This reset link has expired or was already used. Please request a fresh link from Forgot Password.",
          );
          return;
        }
        setReady(true);
        return;
      }

      if (tokenHash && type === "recovery") {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });
        if (cancelled) return;
        if (verifyError) {
          setError(
            "This reset link has expired or was already used. Please request a fresh link from Forgot Password.",
          );
          return;
        }
        setReady(true);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!cancelled && data.session) {
        setReady(true);
      }
    }

    void init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!cancelled && (event === "PASSWORD_RECOVERY" || session)) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 8) {
      setError("Please use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }

    setLoading(true);
    setError(null);
    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setLoading(false);
      setError(updateError.message);
      return;
    }

    // Force a fresh sign-in with the new password.
    await supabase.auth.signOut();
    router.push("/admin/login?reset=done");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-sand bg-white p-8 shadow-sm">
        <span className="mx-auto inline-flex rounded-full bg-sand p-3 text-maroon">
          <KeyRound className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-center font-serif text-2xl font-bold text-maroon">
          Set New Password
        </h1>

        {!ready ? (
          <div className="mt-6 space-y-4">
            {error ? (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
                {error}
              </p>
            ) : (
              <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
                Verifying your reset link… If this does not open within a few seconds, please
                request a new link from Forgot Password.
              </p>
            )}
            <p className="text-center text-sm">
              <Link href="/admin/forgot-password" className="font-medium text-maroon hover:underline">
                Request a new reset link →
              </Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-stone-700">
                New Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-xl border border-sand bg-cream px-4 py-2.5 text-stone-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="block text-sm font-medium text-stone-700">
                Confirm New Password
              </label>
              <input
                id="confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-1 w-full rounded-xl border border-sand bg-cream px-4 py-2.5 text-stone-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
              />
            </div>
            {error ? (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark disabled:opacity-60"
            >
              {loading ? "Saving…" : "Save New Password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
