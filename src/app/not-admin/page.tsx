import { SignOutButton } from "@clerk/nextjs";
import { ShieldAlert } from "lucide-react";
import { company } from "@/data/site-content";

export const metadata = { title: "Access Restricted", robots: { index: false, follow: false } };

export default function NotAdminPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-signal-light text-signal-dark">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-ink">This account isn't an admin</h1>
        <p className="mt-2 text-sm text-ink/60">
          You're signed in, but this email isn't on the admin allow-list for {company.brandName}'s dashboard.
          Contact whoever manages the site to be added.
        </p>
        <SignOutButton>
          <button className="mt-6 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-ink hover:border-indigo hover:text-indigo">
            Sign out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
