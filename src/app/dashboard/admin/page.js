"use client";
import { useEffect, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from "recharts";
import { Users, Store, Package, ShoppingBag, CreditCard, Clock3 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatCard } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
import { usd } from "@/lib/format";

function ChartCard({ title, children, empty }) {
  return <div className="bg-white border border-sage rounded-2xl p-5 card-shadow"><h2 className="font-display text-lg font-semibold text-forest mb-4">{title}</h2>{empty ? <p className="text-sm text-charcoal/60 py-12 text-center">Not enough data yet — trends appear as the marketplace grows.</p> : children}</div>;
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { apiFetch("/api/analytics/admin", { auth: true }).then(setStats).catch(() => setStats(false)); }, []);
  if (stats === null) return <Spinner label="Loading admin analytics…" />;
  if (stats === false) return <p className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700 text-sm">Could not load analytics.</p>;
  const rev = stats.monthlyRevenue.map((m) => ({ month: m.month, revenue: m.total || 0 }));
  const orders = stats.monthlyOrders.map((m) => ({ month: m.month, orders: m.count }));
  const listings = stats.monthlyListings.map((m) => ({ month: m.month, listings: m.count }));
  const approvals = stats.approvalTrends.map((m) => ({ month: m.month, approved: m.approved, rejected: m.rejected }));
  const cats = stats.popularCategories.map((c) => ({ name: c.name, listings: c.count }));
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest">Admin overview</h1>
      <p className="text-charcoal/65 mt-1">Marketplace health, computed with MongoDB aggregations.</p>
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 mt-6">
        <StatCard icon={Users} label="Total users" value={stats.totalUsers} sub={`${stats.admins} admin(s)`} />
        <StatCard icon={Store} label="Total sellers" value={stats.totalSellers} sub={`${stats.pendingSellers} pending approval`} />
        <StatCard icon={Clock3} label="Pending applications" value={stats.pendingApplications} />
        <StatCard icon={Package} label="Total listings" value={stats.totalListings} sub={`${stats.activeListings} active · ${stats.pendingListings} pending · ${stats.soldListings} sold`} />
        <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} />
        <StatCard icon={CreditCard} label="Total revenue" value={usd(stats.revenue)} sub="Paid orders only" />
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <ChartCard title="Monthly revenue (USD)" empty={!rev.length}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={rev}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip formatter={(v) => [usd(v), "Revenue"]} /><Area type="monotone" dataKey="revenue" stroke="#183F35" fill="#DCE8DC" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Monthly orders" empty={!orders.length}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={orders}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Bar dataKey="orders" fill="#D96A45" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Monthly listings created" empty={!listings.length}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={listings}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Bar dataKey="listings" fill="#183F35" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Popular categories (active listings)" empty={!cats.length}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={cats} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis type="number" allowDecimals={false} fontSize={12} /><YAxis type="category" dataKey="name" width={110} fontSize={12} /><Tooltip /><Bar dataKey="listings" fill="#5C7363" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div>
        </ChartCard>
        <ChartCard title="Seller application outcomes" empty={!approvals.length}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={approvals}><CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Legend /><Bar dataKey="approved" fill="#183F35" radius={[6, 6, 0, 0]} /><Bar dataKey="rejected" fill="#D96A45" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </ChartCard>
      </div>
    </div>
  );
}
