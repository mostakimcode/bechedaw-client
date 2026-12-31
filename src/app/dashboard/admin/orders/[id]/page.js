"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronLeft, Loader2, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ConfirmButton, OrderTimeline } from "@/components/Dashboard";
import { Spinner, badgeCls, btnEmber } from "@/components/ui";
import { usd, fmtDateTime } from "@/lib/format";

export default function AdminOrderDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  async function load() { setOrder(await apiFetch(`/api/orders/${id}`, { auth: true }).catch((e) => { toast.error(e.message); return null; })); }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);
  if (!order) return <Spinner label="Loading order…" />;
  const ship = order.shippingAddress || {};

  async function refund() {
    const paymentId = order.payment?._id;
    if (!paymentId) return toast.error("No payment record found for this order");
    setBusy(true);
    try { await apiFetch(`/api/payments/${paymentId}/refund`, { auth: true, method: "POST" }); toast.success("Stripe refund confirmed — records updated"); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  async function setStatus(status) {
    setBusy(true);
    try { await apiFetch(`/api/orders/${order._id}/status`, { auth: true, method: "PATCH", body: { status } }); toast.success(`Order ${status}`); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }

  return (
    <div>
      <Link href="/dashboard/admin/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-ember"><ChevronLeft size={16} /> All orders</Link>
      <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
        <h1 className="font-display text-3xl font-semibold text-forest">Order #{String(order._id).slice(-8)}</h1>
        <div className="flex gap-2"><span className={badgeCls(order.status)}>{order.status}</span><span className={badgeCls(order.paymentStatus)}>{order.paymentStatus}</span></div>
      </div>
      <p className="text-sm text-charcoal/60 mt-1">{fmtDateTime(order.createdAt)} · {usd(order.amount)}</p>
      <div className="bg-white border border-sage rounded-2xl p-6 mt-6"><OrderTimeline status={order.status} /></div>
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="bg-white border border-sage rounded-2xl p-6 text-sm space-y-2">
          <h2 className="font-display text-lg font-semibold text-forest mb-2">Parties & item</h2>
          <p><strong>Buyer:</strong> {order.buyer?.name} ({order.buyer?.email})</p>
          <p><strong>Seller:</strong> {order.seller?.businessName || order.seller?.name} ({order.seller?.email})</p>
          <p><strong>Item:</strong> {order.listing?.title || "—"}</p>
          <p><strong>Ship to:</strong> {ship.receiverName}, {ship.address}, {[ship.city, ship.postalCode].filter(Boolean).join(" ")} · {ship.phone}</p>
          {order.payment && <p className="font-mono text-xs break-all pt-2"><strong>Txn:</strong> {order.payment.transactionId}</p>}
        </div>
        <div className="bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest mb-3">Admin actions</h2>
          <div className="flex flex-wrap gap-2">
            {order.status === "confirmed" && <button disabled={busy} onClick={() => setStatus("shipped")} className={btnEmber}>Mark shipped</button>}
            {order.status === "shipped" && <button disabled={busy} onClick={() => setStatus("delivered")} className={btnEmber}>Mark delivered</button>}
            {["pending", "confirmed"].includes(order.status) && <button disabled={busy} onClick={() => setStatus("cancelled")} className="rounded-lg border border-red-200 text-red-700 font-semibold px-4 py-2 text-sm">Cancel order</button>}
            {order.paymentStatus === "paid" && (
              <ConfirmButton confirmText="Process a real Stripe refund for this payment? Records update only after Stripe confirms." onConfirm={refund} className="rounded-lg bg-ember text-white font-semibold px-4 py-2.5 text-sm hover:bg-ember-dark inline-flex items-center gap-2">{busy ? <Loader2 className="animate-spin" size={15} /> : null}Refund via Stripe</ConfirmButton>
            )}
            <ConfirmButton
              confirmText="Delete this order history permanently? Its payment and review records will also be removed."
              onConfirm={async () => {
                await apiFetch(`/api/orders/${order._id}`, { auth: true, method: "DELETE" });
                toast.success("Order history deleted");
                router.push("/dashboard/admin/orders");
              }}
              className="rounded-lg border border-red-200 text-red-700 font-semibold px-4 py-2.5 text-sm hover:bg-red-50 inline-flex items-center gap-2"
            ><Trash2 size={15} /> Delete history</ConfirmButton>
          </div>
          <p className="text-xs text-charcoal/55 mt-3">Refunds hit the gateway first; order/payment records change only on confirmation. Unpaid orders can simply be cancelled.</p>
        </div>
      </div>
    </div>
  );
}
