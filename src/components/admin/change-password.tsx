"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ChangePassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    if (password.length < 10) {
      setError("Please use a longer password (at least 10 characters).");
      return;
    }
    if (password !== confirm) {
      setError("New password and confirmation do not match.");
      return;
    }
    setBusy(true);
    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setPassword("");
    setConfirm("");
    setDone(true);
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900";

  return (
    <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
        <KeyRound className="h-5 w-5 text-gold" /> Change My Password
      </h2>
      <p className="mt-1 text-sm text-stone-600">
        Especially important after your first login with a temporary password from the Super
        Admin.
      </p>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div>
          <label className="block text-sm font-medium text-stone-700">New password</label>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Confirm new password</label>
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-maroon px-5 py-2 text-sm font-semibold text-white hover:bg-maroon-dark disabled:opacity-60"
        >
          {busy ? "Saving…" : "Change Password"}
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
      {done ? (
        <p className="mt-3 text-sm font-medium text-green-700">
          Password changed successfully. Use this new password at your next login.
        </p>
      ) : null}
    </section>
  );
}
