"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronLeft, Truck, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { OrderTimeline } from "@/components/Dashboard";
import { Spinner, badgeCls, btnEmber } from "@/components/ui";
import { usd, fmtDateTime } from "@/lib/format";
export default function SaleDetail({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  async function load() { setOrder(await apiFetch(`/api/orders/${id}`, { auth: true }).catch((e) => { toast.error(e.message); return null; })); }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);
  if (!order) return <Spinner label="Loading sale…" />;
  const ship = order.shippingAddress || {};
  async function shipIt() {
    setBusy(true);
    try { await apiFetch(`/api/orders/${order._id}/status`, { auth: true, method: "PATCH", body: { status: "shipped" } }); toast.success("Order marked as shipped"); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-ember"><ChevronLeft size={16} /> My Sales</Link>
      <div className="flex flex-wrap gap-3 items-center justify-between mt-3">
        <h1 className="font-display text-3xl font-semibold text-forest">Order #{String(order._id).slice(-8)}</h1>
        <div className="flex gap-2"><span className={badgeCls(order.status)}>{order.status}</span><span className={badgeCls(order.paymentStatus)}>{order.paymentStatus}</span></div>
      </div>
      <p className="text-sm text-charcoal/60 mt-1">Placed {fmtDateTime(order.createdAt)} · {usd(order.amount)}</p>
      <div className="bg-white border border-sage rounded-2xl p-6 mt-6"><OrderTimeline status={order.status} /></div>
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Buyer & delivery</h2>
          <p className="text-sm mt-3 text-charcoal/75 leading-relaxed"><strong className="text-forest">{order.buyer?.name}</strong> ({order.buyer?.email})<br />{ship.receiverName} · {ship.phone}<br />{ship.address}<br />{[ship.city, ship.postalCode].filter(Boolean).join(" ")}{ship.note && <><br />Note: {ship.note}</>}</p>
        </div>
        <div className="bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Item sold</h2>
          {order.listing ? <p className="mt-3 flex gap-3"><img src={order.listing.images?.[0]} alt="" className="w-16 h-16 rounded-lg object-cover border border-sage" /><span className="text-sm"><span className="font-semibold block">{order.listing.title}</span><span className="text-charcoal/60">{order.wallet || ""}{usd(order.amount)} · {order.listing.location}</span></span></p> : <p className="text-sm mt-3">Listing removed.</p>}
          {order.status === "confirmed" && <button onClick={shipIt} disabled={busy} className={`${btnEmber} mt-5`}>{busy ? <><Loader2 className="animate-spin" size={16} /> Updating…</> : <><Truck size={16} /> Mark as shipped</>}</button>}
          {order.status === "shipped" && <p className="text-sm text-forest font-medium mt-4">Shipped — waiting for the buyer to confirm delivery.</p>}
        </div>
      </div>
    </div>
  );
}
