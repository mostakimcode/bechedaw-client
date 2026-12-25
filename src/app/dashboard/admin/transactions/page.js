"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import { Spinner, badgeCls, inputCls } from "@/components/ui";
import { usd, fmtDate } from "@/lib/format";

export default function AdminTransactions() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => { apiFetch(`/api/payments${qs({ search, status, limit: 50 })}`, { auth: true }).then(setData).catch((e) => toast.error(e.message)); }, [search, status]);
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Transactions</h1>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Transaction or order ID…" className={`${inputCls} pl-9`} /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-sage-dark/30 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option><option>paid</option><option>pending</option><option>failed</option><option>refunded</option></select>
      </div>
      {!data ? <Spinner label="Loading transactions…" /> : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[860px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Transaction ID", "Order", "Buyer → Seller", "Amount", "Method", "Status", "Date"].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{data.transactions.map((t) => (
              <tr key={t._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3 font-mono text-xs max-w-[220px] truncate" title={t.transactionId}>{t.transactionId}</td>
                <td className="px-4 py-3 font-mono text-xs">#{String(t.orderId).slice(-8)}</td>
                <td className="px-4 py-3 text-xs">{t.buyer?.name || "—"}<br /><span className="text-charcoal/55">→ {t.seller?.name || "—"}</span></td>
                <td className="px-4 py-3 font-semibold">{usd(t.amount)}</td>
                <td className="px-4 py-3 capitalize">{t.method}</td>
                <td className="px-4 py-3"><span className={badgeCls(t.status)}>{t.status}</span></td>
                <td className="px-4 py-3 text-charcoal/65">{fmtDate(t.createdAt)}</td>
              </tr>
            ))}</tbody>
          </table>
          {data.transactions.length === 0 && <p className="p-8 text-center text-sm text-charcoal/60">No transactions recorded yet — payments appear after successful Stripe verification.</p>}
        </div>
      )}
    </div>
  );
}
