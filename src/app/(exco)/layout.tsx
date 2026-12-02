import { MemberAppStatus } from "@/components/member/app-status";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { EXECUTIVE_DASHBOARD_ROLES, requireRole } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { manifest: "/pwa/executive.webmanifest", appleWebApp: { capable: true, title: "NiMechE Exco" }, icons: { apple: "/icons/apple-touch-icon.png" }, robots: { index: false, follow: false } };

export default async function ExcoLayout({ children }: { children: React.ReactNode }) {
  const { member, roles } = await requireRole(EXECUTIVE_DASHBOARD_ROLES);
  return <AdminShell fullName={member.fullName} roles={roles}><MemberAppStatus executive />{children}</AdminShell>;
}
