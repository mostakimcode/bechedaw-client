"use client";
import { AuthGate, DashboardShell } from "@/components/Dashboard";
export default function Layout({ children }) {
  return <AuthGate roles={["admin"]} render={(user) => <DashboardShell role="admin" user={user} title="Marketplace Admin">{children}</DashboardShell>} />;
}
