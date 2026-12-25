"use client";
import { AuthGate, DashboardShell } from "@/components/Dashboard";
export default function Layout({ children }) {
  return <AuthGate roles={["seller"]} render={(user) => <DashboardShell role="seller" user={user} title={user.businessName || user.name}>{children}</DashboardShell>} />;
}
