"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, Users, LayoutDashboard, BadgeCheck, UserRound } from "lucide-react";

export function MobileDestinations({ executive = false, signedIn = false }: { executive?: boolean; signedIn?: boolean }) {
  const path = usePathname();
  const items = executive ? [
    { href: "/exco", label: "Overview", icon: LayoutDashboard },
    { href: "/exco/events", label: "Events", icon: CalendarDays },
    { href: "/exco/members", label: "Members", icon: Users },
  ] : [
    { href: "/", label: "Home", icon: House },
    { href: "/events", label: "Events", icon: CalendarDays },
    { href: "/verify", label: "Verify", icon: BadgeCheck },
    { href: signedIn ? "/me" : "/sign-in", label: signedIn ? "My account" : "Sign in", icon: UserRound },
  ];
  return <nav aria-label={executive ? "Executive shortcuts" : "Branch shortcuts"} className="bg-surface border-border fixed inset-x-0 bottom-0 z-30 flex border-t pb-[env(safe-area-inset-bottom)] lg:hidden">
    {items.map(({ href, label, icon: Icon }) => <Link key={href} href={href}
      aria-current={path === href || (href !== "/" && href !== "/exco" && path.startsWith(href + "/")) ? "page" : undefined}
      className="text-muted-foreground flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold">
      <Icon aria-hidden size={19} />{label}
    </Link>)}
  </nav>;
}
