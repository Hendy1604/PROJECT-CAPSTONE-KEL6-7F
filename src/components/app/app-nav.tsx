"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/jadwal", label: "Jadwal" },
  { href: "/progres", label: "Progres" },
  { href: "/hasil", label: "Level" },
] as const;

/** Navigasi utama aplikasi (setelah login). Target sentuh >= 44px. */
export function AppNav({ logout }: { logout: () => Promise<void> }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="border-b-2 border-ink bg-paper">
      <div className="mx-auto flex max-w-xl items-center gap-1 px-3">
        <Link href="/jadwal" className="mr-auto py-3 pr-2 font-display text-sm font-black uppercase tracking-wider">
          Meno<span className="text-accent">Fit</span>
        </Link>
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={pathname.startsWith(l.href) ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-lg px-2.5 text-sm font-semibold",
              pathname.startsWith(l.href) ? "bg-ink text-paper" : "hover:bg-line/60",
            )}
          >
            {l.label}
          </Link>
        ))}
        <form action={logout}>
          <button type="submit" className="flex min-h-11 items-center rounded-lg px-2.5 text-sm font-semibold hover:bg-line/60">
            Keluar
          </button>
        </form>
      </div>
    </nav>
  );
}
