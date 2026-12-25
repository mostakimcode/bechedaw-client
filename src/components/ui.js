"use client";
import { Loader2, PackageSearch } from "lucide-react";

export function Spinner({ label = "Loading…" }) {
  return <div className="flex items-center justify-center gap-3 py-16 text-sage-dark"><Loader2 className="animate-spin" size={22} /><span className="font-medium">{label}</span></div>;
}
export function ListingCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-sage overflow-hidden">
      <div className="skeleton aspect-[4/3]" />
      <div className="p-4 space-y-3"><div className="skeleton h-5 rounded w-3/4" /><div className="skeleton h-4 rounded w-1/2" /><div className="skeleton h-4 rounded w-2/3" /></div>
    </div>
  );
}
export function CardGridSkeleton({ count = 8 }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">{Array.from({ length: count }).map((_, i) => <ListingCardSkeleton key={i} />)}</div>;
}
export function EmptyState({ title, message, action }) {
  return (
    <div className="text-center py-16 px-6 bg-white border border-sage rounded-2xl">
      <PackageSearch className="mx-auto text-sage-dark" size={44} />
      <h3 className="mt-4 font-display text-xl font-semibold text-forest">{title}</h3>
      <p className="mt-2 text-sm text-charcoal/70 max-w-md mx-auto">{message}</p>
      {action}
    </div>
  );
}
export function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">{eyebrow}</p>}
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-forest mt-1">{title}</h1>
      {subtitle && <p className="mt-2 text-charcoal/70 max-w-2xl">{subtitle}</p>}
    </div>
  );
}
export const inputCls = "w-full rounded-lg border border-[#C9D8D3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sea focus:ring-4 focus:ring-sea/10 transition";
export const labelCls = "block text-sm font-semibold text-forest mb-1.5";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm hover:bg-forest-deep transition disabled:opacity-60 disabled:cursor-not-allowed";
export const btnEmber = "inline-flex items-center justify-center gap-2 rounded-lg bg-ember text-white font-semibold px-5 py-2.5 text-sm hover:bg-ember-dark transition disabled:opacity-60 disabled:cursor-not-allowed";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-lg border border-sage-dark/40 bg-white font-semibold px-5 py-2.5 text-sm text-forest hover:border-forest transition disabled:opacity-60";
export const badgeCls = (s) => {
  const m = {
    approved: "bg-sage text-forest", pending: "bg-amber-100 text-amber-800", rejected: "bg-red-100 text-red-700",
    sold: "bg-forest text-white", paid: "bg-sage text-forest", unpaid: "bg-amber-100 text-amber-800",
    failed: "bg-red-100 text-red-700", refunded: "bg-violet-100 text-violet-800", confirmed: "bg-sky-100 text-sky-800",
    shipped: "bg-indigo-100 text-indigo-800", delivered: "bg-sage text-forest", cancelled: "bg-red-100 text-red-700",
  };
  return `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${m[s] || "bg-sage text-forest"}`;
};
