"use client";

import { useActionState } from "react";
import { createAdminUser, type CreateUserState } from "@/features/admin-users/actions";

const initial: CreateUserState = {};

const inputClass =
  "mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900";

export function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createAdminUser, initial);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-stone-700">Email address *</label>
          <input
            name="email"
            type="email"
            required
            placeholder="name@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Full name</label>
          <input name="full_name" className={inputClass} placeholder="Committee member name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Role *</label>
          <select name="role" defaultValue="content_admin" className={inputClass}>
            <option value="content_admin">Content Admin — announcements, videos, photo drafts</option>
            <option value="super_admin">Super Admin — everything, plus approvals, donations, users (MFA required)</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark disabled:opacity-60"
      >
        {pending ? "Creating…" : "Create Admin Login"}
      </button>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          {state.error}
        </p>
      ) : null}

      {state.tempPassword ? (
        <div role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-300">
          <p className="font-semibold">Login created for {state.email} — done, save this now:</p>
          <p className="mt-1 break-all font-mono text-base font-bold">{state.tempPassword}</p>
          <p className="mt-1">
            Hand this password to the person privately (in person or a private call — not a
            group). It is shown only once. Ask them to log in at{" "}
            <span className="font-semibold">/admin/login</span> and change their password from
            the dashboard home page. Super Admins will then be asked to set up their
            authenticator app.
          </p>
        </div>
      ) : null}
    </form>
  );
}
