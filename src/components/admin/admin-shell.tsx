"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { LayoutDashboard, Users, Moon, Sun, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Leads", icon: Users, exact: false },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { email: string; fullName: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("eduexpose-admin-theme");
    const isDark = stored === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("eduexpose-admin-theme", next ? "dark" : "light");
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-slate-950">
      <div className="flex">
        <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
          <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5 font-display text-base font-bold text-ink dark:border-slate-800 dark:text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm font-bold text-white">
              E
            </span>
            Admin
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {navItems.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-indigo-light text-indigo-dark dark:bg-indigo/20 dark:text-white"
                      : "text-ink/60 hover:bg-black/5 dark:text-white/50 dark:hover:bg-white/5"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/50 hover:bg-black/5 dark:text-white/40 dark:hover:bg-white/5"
            >
              <ExternalLink className="h-4 w-4" />
              View site
            </Link>
          </nav>

          <div className="border-t border-slate-200 p-3 dark:border-slate-800">
            <button
              onClick={toggleTheme}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/60 hover:bg-black/5 dark:text-white/50 dark:hover:bg-white/5"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {dark ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </aside>

        <div className="flex-1 lg:pl-60">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex gap-1 lg:hidden">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70">
                  {item.label}
                </Link>
              ))}
            </div>
            <span className="hidden text-sm text-ink/50 dark:text-white/40 lg:block">{admin.email}</span>
            <UserButton afterSignOutUrl="/" />
          </header>

          <main className="p-5 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
