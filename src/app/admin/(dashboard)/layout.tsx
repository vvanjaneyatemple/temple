import type { ReactNode } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Gauge,
  HeartHandshake,
  Images,
  LayoutDashboard,
  MapPin,
  Megaphone,
  PlayCircle,
  ScrollText,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { SignOutButton } from "@/components/admin/sign-out-button";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const ctx = await requireAdmin();
  const isSuper = ctx.profile.role === "super_admin";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:flex-row lg:gap-8">
      <aside className="mb-6 shrink-0 lg:mb-0 lg:w-64">
        <div className="rounded-2xl border border-sand bg-white p-5 shadow-sm">
          <p className="font-serif text-lg font-bold text-maroon">Temple Admin</p>
          <p className="mt-1 break-all text-sm text-stone-600">{ctx.email}</p>
          <p className="mt-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                isSuper ? "bg-maroon text-white" : "bg-sand text-maroon"
              }`}
            >
              {isSuper ? "Super Admin" : "Content Admin"}
            </span>
          </p>

          <nav aria-label="Admin" className="mt-5 space-y-1">
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
            >
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </Link>
            <Link
              href="/admin/announcements"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
            >
              <Megaphone className="h-4 w-4" /> Announcements
            </Link>
            <Link
              href="/admin/videos"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
            >
              <PlayCircle className="h-4 w-4" /> Videos & Live
            </Link>
            <Link
              href="/admin/gallery"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
            >
              <Images className="h-4 w-4" /> Photo Gallery
            </Link>
            <Link
              href="/admin/panchangam"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
            >
              <Sun className="h-4 w-4" /> Panchangam
            </Link>
            {isSuper ? (
              <>
                <Link
                  href="/admin/history"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <BookOpen className="h-4 w-4" /> Temple History
                </Link>
                <Link
                  href="/te/usage"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <Gauge className="h-4 w-4" /> Usage Dashboard
                </Link>
                <Link
                  href="/admin/festivals"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <CalendarDays className="h-4 w-4" /> Festivals
                </Link>
                <Link
                  href="/admin/donations"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <HeartHandshake className="h-4 w-4" /> Donation Details
                </Link>
                <Link
                  href="/admin/deities"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <Sparkles className="h-4 w-4" /> Deities
                </Link>
                <Link
                  href="/admin/poojas"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <Clock className="h-4 w-4" /> Pooja Schedule
                </Link>
                <Link
                  href="/admin/contact"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <MapPin className="h-4 w-4" /> Contact Info
                </Link>
                <Link
                  href="/admin/audit-logs"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <ScrollText className="h-4 w-4" /> Audit Logs
                </Link>
                <Link
                  href="/admin/users"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-sand hover:text-maroon"
                >
                  <Users className="h-4 w-4" /> Admin Users
                </Link>
              </>
            ) : null}
          </nav>

          <div className="mt-5 border-t border-sand pt-4">
            <SignOutButton />
          </div>
        </div>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
