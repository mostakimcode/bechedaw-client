"use client";
import { useEffect, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { Package, CheckCircle2, Clock3, ShoppingBag, CreditCard, Truck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useMe, OrdersTable, StatCard } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
import { usd } from "@/lib/format";
import Link from "next/link";

export default function SellerOverview() {
  const { user } = useMe();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { apiFetch("/api/analytics/seller", { auth: true }).then(setStats).catch((e) => setError(e.message)); }, []);

  if (error || (user && user.sellerStatus !== "approved")) {
    return (
      <div className="bg-white border border-sage rounded-2xl p-8 text-center">
        <Clock3 className="mx-auto text-ember" size={44} />
        <h1 className="font-display text-2xl font-semibold text-forest mt-4">Seller approval {user?.sellerStatus || "pending"}</h1>
        <p className="text-charcoal/65 mt-2 max-w-md mx-auto text-sm">Your seller tools unlock once an admin approves your application. {user?.sellerStatus === "rejected" ? "You can submit a fresh application with updated documents." : "This usually takes a short while — we will notify you in-app."}</p>
        <div className="mt-5 flex gap-3 justify-center">
          <Link href="/dashboard/user/become-seller" className="rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">View application</Link>
          <Link href="/dashboard/user/orders" className="rounded-lg border border-sage-dark/40 bg-white font-semibold px-5 py-2.5 text-sm text-forest">My purchases</Link>
        </div>
      </div>
    );
  }
  if (!stats) return <Spinner label="Loading seller analytics…" />;
  const revenueData = (stats.monthlyRevenue || []).map((m) => ({ month: m.month, revenue: m.total || 0, orders: 0 }));
  const orderData = (stats.monthlyOrders || []).map((m) => ({ month: m.month, orders: m.count }));
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest">Seller overview</h1>
      <p className="text-charcoal/65 mt-1">{user?.businessName || user?.name} · approved seller</p>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mt-6">
        <StatCard icon={Package} label="Total listings" value={stats.totalListings} sub={`${stats.activeListings} active · ${stats.pendingListings} pending`} />
        <StatCard icon={ShoppingBag} label="Orders received" value={stats.totalOrders} />
        <StatCard icon={CreditCard} label="Sales revenue" value={usd(stats.revenue)} />
        <StatCard icon={Truck} label="Pending shipments" value={stats.pendingShipments} sub="Paid, awaiting dispatch" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-4">
        <StatCard icon={CheckCircle2} label="Active listings" value={stats.activeListings} />
        <StatCard icon={Clock3} label="Pending moderation" value={stats.pendingListings} />
        <StatCard icon={Package} label="Sold listings" value={stats.soldListings} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <div className="bg-white border border-sage rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold text-forest mb-4">Monthly revenue (USD)</h2>
          {revenueData.length ? <div className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueData}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip formatter={(v) => [usd(v), "Revenue"]} /><Area type="monotone" dataKey="revenue" stroke="#183F35" fill="#DCE8DC" strokeWidth={2} /></AreaChart></ResponsiveContainer></div> : <p className="text-sm text-charcoal/60 py-10 text-center">No paid sales yet — revenue trends appear after your first completed orders.</p>}
        </div>
        <div className="bg-white border border-sage rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold text-forest mb-4">Monthly orders</h2>
          {orderData.length ? <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={orderData}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Bar dataKey="orders" fill="#D96A45" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="text-sm text-charcoal/60 py-10 text-center">No orders yet.</p>}
        </div>
      </div>
      <h2 className="font-display text-xl font-semibold text-forest mt-10 mb-4">Recent orders received</h2>
      <OrdersTable orders={stats.recentOrders} mode="seller" />
      {stats.mostViewed?.length > 0 && <>
        <h2 className="font-display text-xl font-semibold text-forest mt-10 mb-4">Most viewed listings</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{stats.mostViewed.map((l) => (
          <Link key={l._id} href={`/listings/${l._id}`} className="bg-white border border-sage rounded-xl p-4 hover:border-forest transition"><p className="font-semibold text-sm line-clamp-1">{l.title}</p><p className="text-xs text-charcoal/60 mt-1">{l.views} views · {usd(l.price)} · {l.status}</p></Link>
        ))}</div>
      </>}
    </div>
  );
}
