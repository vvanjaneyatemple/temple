"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });

    setLoading(false);
    if (resetError) {
      setError(
        resetError.message.toLowerCase().includes("rate limit")
          ? "Too many reset emails were requested recently. Please check your inbox/spam for the earlier link (valid about 1 hour), or wait about an hour and try once."
          : resetError.message,
      );
      return;
    }
    setSent(true);
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-sand bg-white p-8 shadow-sm">
        <span className="mx-auto inline-flex rounded-full bg-sand p-3 text-maroon">
          <Mail className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-center font-serif text-2xl font-bold text-maroon">
          Forgot Password
        </h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-stone-600">
          Enter your admin email and we will send you a secure link to set a new password.
        </p>

        {sent ? (
          <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 ring-1 ring-green-200">
            If an account exists for that email, a password reset link has been sent. Check
            your inbox (and spam folder), then open the link on this device.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
              {loading ? "Sending…" : "Send Reset Link"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/admin/login" className="font-medium text-maroon hover:underline">
            ← Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}
