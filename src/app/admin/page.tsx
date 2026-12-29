import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const MODULES = [
  "Temple Information",
  "Deities",
  "Pooja Schedule",
  "Festivals & Events",
  "Announcements",
  "Photo Gallery & Bulk Upload",
  "YouTube Videos",
  "Donation Details",
  "Contact Information",
  "Admin Users & Audit Logs",
];

export default function AdminPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-xl rounded-3xl border border-sand bg-white p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex rounded-full bg-sand p-3 text-maroon">
          <LockKeyhole className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-bold text-maroon">Admin Dashboard</h1>
        <p className="mt-2 leading-relaxed text-stone-600">
          Secure admin login with Super Admin / Content Admin roles is delivered in
          Phase 3. No credentials are accepted on this preview screen.
        </p>
        <ul className="mt-6 grid gap-2 text-left text-sm text-stone-700 sm:grid-cols-2">
          {MODULES.map((moduleName) => (
            <li
              key={moduleName}
              className="rounded-lg bg-cream px-3 py-2 font-medium ring-1 ring-sand"
            >
              {moduleName}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
