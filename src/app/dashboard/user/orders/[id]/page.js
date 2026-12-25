"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronLeft, Star, Printer, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { OrderTimeline } from "@/components/Dashboard";
import { Spinner, badgeCls, btnEmber, btnGhost, inputCls } from "@/components/ui";
import { usd, fmtDateTime } from "@/lib/format";

export default function OrderDetail({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ rating: 5, comment: "" });
  const [busy, setBusy] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  async function load() {
    try {
      const o = await apiFetch(`/api/orders/${id}`, { auth: true });
      setOrder(o);
      const mine = await apiFetch("/api/reviews/mine", { auth: true }).catch(() => []);
      setReviewed(Array.isArray(mine) && mine.some((r) => String(r.orderId) === String(o._id)));
    } catch (e) { setError(e.message); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  if (error) return <p className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5">{error}</p>;
  if (!order) return <Spinner label="Loading order…" />;
  const ship = order.shippingAddress || {};
  const isPaid = order.paymentStatus === "paid";

  async function markDelivered() {
    setBusy(true);
    try { await apiFetch(`/api/orders/${order._id}/status`, { auth: true, method: "PATCH", body: { status: "delivered" } }); toast.success("Order marked as delivered"); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  async function verifyPayment() {
    setBusy(true);
    try {
      await apiFetch("/api/payments/verify", { auth: true, method: "POST", body: { sessionId: order.checkoutSessionId } });
      toast.success("Payment verified — order confirmed");
      await load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  async function submitReview(e) {
    e.preventDefault(); setBusy(true);
    try { await apiFetch("/api/reviews", { auth: true, method: "POST", body: { orderId: order._id, rating: Number(review.rating), comment: review.comment } }); toast.success("Thanks for your review"); setReviewed(true); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <>
    <div className="no-print">
      <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-ember"><ChevronLeft size={16} /> My Orders</Link>
      <div className="flex flex-wrap items-start justify-between gap-4 mt-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest">Order #{String(order._id).slice(-8)}</h1>
          <p className="text-sm text-charcoal/60 mt-1">Placed {fmtDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <span className={badgeCls(order.status)}>{order.status}</span>
          <span className={badgeCls(order.paymentStatus)}>{order.paymentStatus}</span>
          {isPaid && <button onClick={() => window.print()} className={`${btnGhost} !py-2`}><Printer size={15} /> Print / save PDF</button>}
        </div>
      </div>

      <div className="bg-white border border-sage rounded-2xl p-6 mt-6 card-shadow print:shadow-none">
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Item</h2>
          {order.listing ? (
            <Link href={`/listings/${order.listing._id}`} className="flex gap-4 mt-4 group">
              <img src={order.listing.images?.[0]} alt="" className="w-20 h-20 rounded-lg object-cover border border-sage bg-sage" />
              <span><span className="font-semibold group-hover:text-ember line-clamp-2">{order.listing.title}</span><span className="block text-sm text-charcoal/60 mt-1">Seller: {order.seller?.businessName || order.seller?.name}</span><span className="block font-display text-xl font-bold text-forest mt-1">{usd(order.amount)}</span></span>
            </Link>
          ) : <p className="mt-3 text-sm text-charcoal/65">Listing details unavailable.</p>}
          {order.payment && <p className="text-xs text-charcoal/55 mt-4 font-mono break-all">Transaction: {order.payment.transactionId} · {order.payment.method}</p>}
        </div>
        <div className="bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Shipping address</h2>
          <p className="mt-3 text-sm text-charcoal/75 leading-relaxed">{ship.receiverName}<br />{ship.address}<br />{[ship.city, ship.postalCode].filter(Boolean).join(" ")}<br />{ship.phone}{ship.note && <><br />Note: {ship.note}</>}</p>
          <p className="text-sm mt-4"><span className="text-charcoal/55">Seller contact:</span> <strong className="text-forest">{order.seller?.email || "—"}</strong></p>
        </div>
      </div>

      {order.status === "shipped" && (
        <div className="mt-5 bg-sage/60 border border-sage rounded-xl p-5 flex flex-wrap items-center gap-4 justify-between">
          <p className="text-sm text-forest font-medium">Your seller has shipped this order. Confirm once it reaches you.</p>
          <button onClick={markDelivered} disabled={busy} className={btnEmber}>{busy ? <><Loader2 className="animate-spin" size={16} /> Updating…</> : "Mark as delivered"}</button>
        </div>
      )}

      {order.paymentStatus !== "paid" && order.checkoutSessionId && (
        <div className="mt-5 bg-sage/60 border border-sage rounded-xl p-5 flex flex-wrap items-center gap-4 justify-between">
          <p className="text-sm text-forest font-medium">If Stripe shows that you paid, verify the payment here to update this order.</p>
          <button onClick={verifyPayment} disabled={busy} className={btnEmber}>{busy ? <><Loader2 className="animate-spin" size={16} /> Verifying…</> : "Verify payment"}</button>
        </div>
      )}

      {order.status === "delivered" && !reviewed && (
        <form onSubmit={submitReview} className="mt-5 bg-white border border-sage rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-forest flex items-center gap-2"><Star size={18} className="text-ember" /> Review this seller</h2>
          <div className="flex gap-1 mt-4">
            {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setReview({ ...review, rating: n })} aria-label={`${n} stars`} className={n <= review.rating ? "text-ember" : "text-sage-dark/40"}><Star size={28} fill={n <= review.rating ? "currentColor" : "none"} /></button>)}
          </div>
          <textarea required rows={3} value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} className={`${inputCls} mt-4`} placeholder="How was the item and the seller?" />
          <button disabled={busy} className={`${btnEmber} mt-4`}>{busy ? "Submitting…" : "Submit review"}</button>
        </form>
      )}
      {order.status !== "delivered" && !reviewed && <p className="mt-5 text-sm text-charcoal/65">You can review this item after it is delivered and you confirm receipt.</p>}
      {reviewed && <p className="mt-5 text-sm bg-sage/60 border border-sage rounded-xl p-4 text-forest font-medium">You have reviewed this order. Thank you for helping the community.</p>}
    </div>

    {isPaid && (
      <article className="print-receipt">
        <header className="flex items-start justify-between border-b border-[#dfe7e2] pb-8">
          <div>
            <p className="text-xl font-bold text-[#123b37]">Bechedaw.com</p>
            <p className="mt-2 text-sm text-[#52615e]">Give Good Things Another Life</p>
            <p className="mt-1 text-sm text-[#52615e]">Community Marketplace</p>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#123b37] text-2xl font-bold text-white">B</div>
        </header>

        <div className="mt-10 text-center">
          <h1 className="text-4xl font-black tracking-[0.18em] text-[#172a2a]">ORDER RECEIPT</h1>
        </div>

        <section className="mt-10 grid grid-cols-2 gap-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#73817e]">Billed to</p>
            <p className="mt-2 text-base font-bold">{ship.receiverName || order.buyer?.name || "Customer"}</p>
            {ship.address && <p className="mt-1 text-sm text-[#52615e]">{ship.address}</p>}
            {[ship.city, ship.postalCode].filter(Boolean).length > 0 && <p className="mt-1 text-sm text-[#52615e]">{[ship.city, ship.postalCode].filter(Boolean).join(", ")}</p>}
            {ship.phone && <p className="mt-1 text-sm text-[#52615e]">{ship.phone}</p>}
          </div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-3 text-sm">
            <dt className="font-bold">Receipt number</dt>
            <dd className="text-right font-mono">{String(order._id).slice(-8).toUpperCase()}</dd>
            <dt className="font-bold">Receipt date</dt>
            <dd className="text-right">{fmtDateTime(order.createdAt)}</dd>
            <dt className="font-bold">Payment status</dt>
            <dd className="text-right font-bold text-[#123b37]">PAID</dd>
          </dl>
        </section>

        <section className="mt-12">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#172a2a]">
                <th className="py-3 pr-4 text-left text-xs uppercase tracking-[0.12em]">Qty</th>
                <th className="py-3 pr-4 text-left text-xs uppercase tracking-[0.12em]">Description</th>
                <th className="py-3 pr-4 text-right text-xs uppercase tracking-[0.12em]">Unit price</th>
                <th className="py-3 text-right text-xs uppercase tracking-[0.12em]">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#dfe7e2]">
                <td className="py-5 pr-4 align-top">1</td>
                <td className="py-5 pr-4 align-top">
                  <p className="font-bold">{order.listing?.title || "Marketplace item"}</p>
                  <p className="mt-1 text-xs text-[#73817e]">Seller: {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}</p>
                </td>
                <td className="py-5 pr-4 text-right align-top">{usd(order.amount)}</td>
                <td className="py-5 text-right align-top font-bold">{usd(order.amount)}</td>
              </tr>
            </tbody>
          </table>

          <div className="ml-auto mt-5 w-[48%]">
            <dl>
              <div className="flex justify-between border-b border-[#dfe7e2] py-3"><dt>Subtotal</dt><dd className="font-bold">{usd(order.amount)}</dd></div>
              <div className="flex justify-between border-b-2 border-[#172a2a] py-3"><dt className="font-bold">Total (USD)</dt><dd className="text-lg font-black">{usd(order.amount)}</dd></div>
            </dl>
          </div>
        </section>

        {order.payment && (
          <section className="mt-10 grid grid-cols-2 gap-8 rounded-lg border border-[#dfe7e2] p-5 text-sm">
            <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#73817e]">Payment method</p><p className="mt-2 font-bold">Stripe · {order.payment.method || "Card"}</p></div>
            <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#73817e]">Transaction</p><p className="mt-2 break-all font-mono text-xs">{order.payment.transactionId}</p></div>
          </section>
        )}

        <footer className="mt-16 border-t border-[#dfe7e2] pt-5 text-xs leading-relaxed text-[#52615e]">
          <p className="font-bold text-[#172a2a]">Thank you for shopping on Bechedaw.</p>
          <p className="mt-2">Keep this receipt for your order records. Seller: {order.seller?.email || "Not provided"}.</p>
          {ship.note && <p className="mt-2">Delivery note: {ship.note}</p>}
        </footer>
      </article>
    )}
    </>
  );
}
