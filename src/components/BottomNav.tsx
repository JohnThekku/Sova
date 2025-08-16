// src/components/BottomNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const TABS = [
  { href: "/",       label: "Home"   },
  { href: "/live",   label: "Live"   },
  { href: "/history",label: "History"},
  { href: "/profile",label: "Profile"},
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-neutral-900 bg-black/85 backdrop-blur">
      <div className="mx-auto max-w-md h-14 px-2 grid grid-cols-4 gap-1">
        {TABS.map(tab => {
          const active = pathname === tab.href || (tab.href !== "/" && pathname?.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cx(
                "flex items-center justify-center text-sm rounded-md",
                active ? "text-white font-medium" : "text-neutral-400 hover:text-white"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
