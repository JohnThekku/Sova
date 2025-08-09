"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";

export default function BottomNav() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const Item = ({ href, label }: { href: string, label: string }) => (
    <Link href={href} className={`flex-1 text-center py-3 ${pathname === href ? 'text-white' : 'text-neutral-400'}`}>
      {label}
    </Link>
  );
  return (
    <nav className="safe sticky bottom-0 left-0 w-full border-t border-neutral-800 bg-neutral-900/80 backdrop-blur">
      <div className="container flex">
        <Item href="/" label={t("nav.home") as string} />
        <Item href="/live" label={t("nav.live") as string} />
        <Item href="/history" label={t("nav.history") as string} />
        <Item href="/profile" label={t("nav.profile") as string} />
      </div>
    </nav>
  );
}
