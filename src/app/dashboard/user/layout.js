"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthGate, DashboardShell } from "@/components/Dashboard";

function UserDashboardLayout({ children, user }) {
  const pathname = usePathname();
  const router = useRouter();
  const isSellerOverview = pathname.replace(/\/+$/, "") === "/dashboard/user"
    && user.role === "seller"
    && user.sellerStatus === "approved";
  const isSellerNotifications = pathname.replace(/\/+$/, "") === "/dashboard/user/notifications"
    && user.role === "seller"
    && user.sellerStatus === "approved";

  useEffect(() => {
    if (isSellerOverview) router.replace("/dashboard/seller");
    if (isSellerNotifications) router.replace("/dashboard/seller/notifications");
  }, [isSellerOverview, isSellerNotifications, router]);

  if (isSellerOverview || isSellerNotifications) return <p className="py-12 text-center text-sm text-charcoal/65" role="status">Opening seller dashboard…</p>;

  return <DashboardShell role="user" user={user} title={user.name}>{children}</DashboardShell>;
}

export default function Layout({ children }) {
  return <AuthGate roles={["user", "seller"]} render={(user) => <UserDashboardLayout user={user}>{children}</UserDashboardLayout>} />;
}
