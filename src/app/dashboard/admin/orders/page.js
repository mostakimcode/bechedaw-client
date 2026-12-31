"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search, Trash2 } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import { Spinner, badgeCls, inputCls } from "@/components/ui";
import { usd, fmtDate } from "@/lib/format";
import { ConfirmButton } from "@/components/Dashboard";

export default function AdminOrders() {
  const [data, setData] = useState(null);
  const [f, setF] = useState({ search: "", status: "", paymentStatus: "", from: "", to: "", page: "1" });
  const load = useCallback(() => apiFetch(`/api/orders/admin${qs({ ...f, limit: 15 })}`, { auth: true }).then(setData).catch((e) => toast.error(e.message)), [f]);
  useEffect(() => { load(); }, [load]);
  const set = (k, v) => setF({ ...f, [k]: v, page: "1" });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Manage Orders</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 items-end gap-3 mb-5">
        <div className="relative min-w-0 xl:col-span-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" /><input value={f.search} onChange={(e) => set("search", e.target.value)} placeholder="Order ID or user…" className={`${inputCls} pl-9`} /></div>
        <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inputCls}><option value="">Any status</option>{["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <select value={f.paymentStatus} onChange={(e) => set("paymentStatus", e.target.value)} className={inputCls}><option value="">Any payment</option>{["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <label htmlFor="orders-from-date" className="grid gap-1 text-xs font-semibold text-charcoal/70">
          From date <span className="font-normal text-charcoal/55">(orders on or after)</span>
          <input id="orders-from-date" type="date" value={f.from} onChange={(e) => set("from", e.target.value)} className={inputCls} />
        </label>
        <label htmlFor="orders-to-date" className="grid gap-1 text-xs font-semibold text-charcoal/70">
          To date <span className="font-normal text-charcoal/55">(orders on or before)</span>
          <input id="orders-to-date" type="date" value={f.to} onChange={(e) => set("to", e.target.value)} className={inputCls} />
        </label>
      </div>
      {!data ? <Spinner label="Loading orders…" /> : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[820px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Order", "Date", "Item", "Buyer / Seller", "Amount", "Payment", "Status", "", ""].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{data.orders.map((o) => (
              <tr key={o._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3 font-mono text-xs">#{String(o._id).slice(-8)}</td>
                <td className="px-4 py-3 text-charcoal/65">{fmtDate(o.createdAt)}</td>
                <td className="px-4 py-3 font-medium line-clamp-1 max-w-[180px]">{o.listing?.title || "—"}</td>
                <td className="px-4 py-3 text-xs">{o.buyer?.name}<br /><span className="text-charcoal/55">→ {o.seller?.name}</span></td>
                <td className="px-4 py-3 font-semibold">{usd(o.amount)}</td>
                <td className="px-4 py-3"><span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span></td>
                <td className="px-4 py-3"><span className={badgeCls(o.status)}>{o.status}</span></td>
                <td className="px-4 py-3"><Link href={`/dashboard/admin/orders/${o._id}`} className="font-bold text-forest hover:text-ember">Details</Link></td>
                <td className="px-4 py-3">
                  <ConfirmButton
                    confirmText="Delete this order history permanently? Its payment and review records will also be removed."
                    onConfirm={async () => { await apiFetch(`/api/orders/${o._id}`, { auth: true, method: "DELETE" }); toast.success("Order history deleted"); load(); }}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  ><Trash2 size={15} /></ConfirmButton>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {data.orders.length === 0 && <p className="p-8 text-center text-sm text-charcoal/60">No orders match these filters.</p>}
          {data.totalPages > 1 && <div className="flex justify-center gap-2 py-4"><button disabled={Number(f.page) <= 1} onClick={() => setF({ ...f, page: String(Number(f.page) - 1) })} className="rounded-lg border border-sage px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><span className="py-2 text-sm">Page {f.page}/{data.totalPages}</span><button disabled={Number(f.page) >= data.totalPages} onClick={() => setF({ ...f, page: String(Number(f.page) + 1) })} className="rounded-lg border border-sage px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div>}
        </div>
      )}
    </div>
  );
}
