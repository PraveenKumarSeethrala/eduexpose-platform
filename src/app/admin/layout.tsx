import { redirect } from "next/navigation";
import { getAdminOrNull } from "@/lib/auth/isAdmin";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

// This is the real authorization boundary (see also middleware.ts and
// lib/auth/isAdmin.ts). Every /admin/** page and every /api/leads/**
// admin route independently calls requireAdmin()/getAdminOrNull() too —
// deliberately redundant so a mistake in one layer doesn't expose data.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminOrNull();

  if (!admin) {
    // Deliberately redirects OUTSIDE /admin — a page living under
    // app/admin/** would be wrapped by this very layout and re-trigger
    // this same redirect, looping forever.
    redirect("/not-admin");
  }

  return <AdminShell admin={admin}>{children}</AdminShell>;
}
