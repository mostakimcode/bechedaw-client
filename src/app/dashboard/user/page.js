"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, CreditCard, Heart, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useMe, OrdersTable, StatCard } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
import { usd } from "@/lib/format";

export default function UserOverview() {
  const { user } = useMe();
  const [stats, setStats] = useState(null);
  useEffect(() => { apiFetch("/api/analytics/user", { auth: true }).then(setStats).catch(() => setStats(null)); }, []);
  if (!stats) return <Spinner label="Loading your overview…" />;
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest">Hello, {user?.name?.split(" ")[0] || "there"}</h1>
      <p className="text-charcoal/65 mt-1">Your Bechedaw activity at a glance.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-6">
        <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} />
        <StatCard icon={CreditCard} label="Total spent" value={usd(stats.totalSpent)} />
        <StatCard icon={Heart} label="Wishlist items" value={stats.wishlistCount} sub={<Link href="/dashboard/user/wishlist" className="font-bold text-forest">View wishlist →</Link>} />
      </div>
      <h2 className="font-display text-xl font-semibold text-forest mt-10 mb-4">Recent orders</h2>
      <OrdersTable orders={stats.recentOrders} />
      <h2 className="font-display text-xl font-semibold text-forest mt-10 mb-4 flex items-center gap-2"><Star size={18} className="text-ember" /> Recent reviews you wrote</h2>
      {stats.recentReviews?.length ? (
        <div className="grid sm:grid-cols-2 gap-4">{stats.recentReviews.map((r) => (
          <div key={r._id} className="bg-white border border-sage rounded-xl p-4">
            <p className="flex text-ember">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</p>
            <p className="text-sm mt-2 text-charcoal/80">“{r.comment}”</p>
          </div>))}</div>
      ) : <p className="text-sm bg-white border border-sage rounded-xl p-5 text-charcoal/65">No reviews yet — after an order is delivered you can review the seller.</p>}
    </div>
  );
}
