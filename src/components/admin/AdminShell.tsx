"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV: NavItem[] = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "অর্ডার", icon: ShoppingBag },
  { href: "/admin/products", label: "প্রোডাক্ট", icon: Package },
  { href: "/admin/reviews", label: "রিভিউ", icon: MessageSquareText },
  { href: "/admin/customers", label: "কাস্টমার", icon: Users },
];

function titleFor(pathname: string): string {
  const match = NAV.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href),
  );
  return match?.label ?? "অ্যাডমিন";
}

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "FF"
  );
}

export default function AdminShell({
  user,
  today,
  children,
}: {
  user: { name: string; email: string };
  today: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const initials = initialsOf(user.name);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f1e6] text-ink">
      {/* mobile overlay */}
      {open && (
        <button
          aria-label="মেনু বন্ধ করুন"
          className="fixed inset-0 z-40 bg-[#101a12]/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-green text-cream shadow-[8px_0_30px_rgba(15,40,20,.16)] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-5 pt-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#d9b66e] bg-[#f0d28d] text-green outline outline-1 outline-offset-2 outline-[#f0d28d]">
              <Leaf size={20} />
            </span>
            <span className="leading-none">
              <span className="block text-[17px] font-bold text-white">
                নবান্ন গুড়
              </span>
              <small className="mt-1 block font-display text-[8px] font-semibold tracking-[2.5px] text-[#e3c68a]">
                ADMIN PANEL
              </small>
            </span>
          </Link>
          <button
            className="grid h-8 w-8 place-items-center rounded-lg text-[#cfe0c7] hover:bg-white/10 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="মেনু বন্ধ করুন"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pt-2">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[2.4px] text-[#9fba97]">
            ম্যানেজমেন্ট
          </p>
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact
              ? pathname === href
              : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition ${
                  active
                    ? "bg-[#f3d38c] text-green shadow-[0_8px_18px_rgba(0,0,0,.18)]"
                    : "text-[#dbe8d4] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  size={18}
                  className={active ? "text-green" : "text-[#a9c3a0]"}
                />
                {label}
                {active && <ChevronRight size={15} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-black/15 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f3d38c] text-[12px] font-bold text-green">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-[10.5px] text-[#b9cdb1]">
                {user.email}
              </p>
            </div>
          </div>
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-[12.5px] font-medium text-[#dbe8d4] transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={15} /> সাইট দেখুন
          </Link>
          <button
            onClick={logout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-[12.5px] font-medium text-[#f0c9bd] transition hover:bg-[#a8301f] hover:text-white disabled:opacity-60"
          >
            <LogOut size={15} /> {loggingOut ? "লগআউট হচ্ছে…" : "লগআউট"}
          </button>
        </div>
      </aside>

      {/* content */}
      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[70px] items-center gap-3 border-b border-[#e6dcc9] bg-[#f6f1e6]/85 px-4 backdrop-blur md:px-8">
          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-[#e2d6c0] bg-white/70 text-green hover:bg-white lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="মেনু খুলুন"
          >
            <Menu size={18} />
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#a18452]">
              অ্যাডমিন
            </p>
            <h1 className="truncate text-[16px] font-bold text-[#2b2015] md:text-[17px]">
              {titleFor(pathname || "/admin")}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#e2d6c0] bg-white/70 px-3 py-1.5 text-[11.5px] text-[#7d705d] md:flex">
              <CalendarDays size={13} /> {today}
            </span>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-[#e2d6c0] bg-white/70 px-3 py-1.5 text-[11.5px] font-medium text-green hover:bg-white sm:flex"
            >
              সাইট <ExternalLink size={13} />
            </Link>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-green text-[12px] font-bold text-[#f3d38c]">
              {initials}
            </span>
          </div>
        </header>

        <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
