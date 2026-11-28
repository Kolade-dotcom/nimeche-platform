import Link from "next/link";
import { BrandLockup } from "@/components/brand-mark";
import type { Metadata } from "next";
import { requireTechAdmin } from "@/lib/auth/roles";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireTechAdmin();
  return (
    <div className="min-h-dvh">
      <header className="bg-band text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link href="/" aria-label="Branch home"><BrandLockup knockout /></Link>
          <nav aria-label="Technical administration" className="flex flex-wrap gap-1 text-sm font-semibold">
            <Link href="/admin" className="rounded-md px-3 py-3 hover:bg-white/10">Overview</Link>
            <Link href="/admin/settings" className="rounded-md px-3 py-3 hover:bg-white/10">Settings</Link>
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
