"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "no-profile"
      ? "This account is not an authorized administrator. Please contact the temple Super Admin."
      : null,
  );
  const [notice] = useState<string | null>(
    searchParams.get("reset") === "done"
      ? "Password updated successfully. Please sign in with your new password."
      : null,
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (signInError) {
      setError("Invalid email or password.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-sand bg-white p-8 shadow-sm">
        <span className="mx-auto inline-flex rounded-full bg-sand p-3 text-maroon">
          <LockKeyhole className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-center font-serif text-2xl font-bold text-maroon">
          Admin Login
        </h1>
        <p className="mt-2 text-center text-sm text-stone-600">
          Authorized temple administrators only. There is no public registration.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-4 py-2.5 text-stone-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-stone-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-4 py-2.5 text-stone-900 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
            />
          </div>
          {notice ? (
            <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 ring-1 ring-green-200">
              {notice}
            </p>
          ) : null}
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
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          <Link href="/admin/forgot-password" className="font-medium text-maroon hover:underline">
            Forgot password?
          </Link>
        </p>
        <p className="mt-2 text-center text-sm">
          <Link href="/te" className="font-medium text-maroon hover:underline">
            ← Back to website
          </Link>
        </p>
      </section>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
