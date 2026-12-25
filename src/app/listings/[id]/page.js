"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Heart, MapPin, Eye, Star, BadgeCheck, ShieldCheck, ChevronLeft, ChevronRight, Loader2, ShoppingBag, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { usd, CONDITION_LABELS, fmtDate } from "@/lib/format";
import { Spinner, inputCls, labelCls, btnEmber, btnGhost } from "@/components/ui";

export default function ListingDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [busy, setBusy] = useState(false);
  const [ship, setShip] = useState({ receiverName: "", phone: "", address: "", city: "", postalCode: "", note: "" });

  useEffect(() => {
    apiFetch(`/api/listings/${id}`, { auth: !!session }).then(async (l) => {
      setListing(l);
      if (l.sellerId) setReviews(await apiFetch(`/api/reviews/seller/${l.sellerId}`).catch(() => []));
    }).catch((e) => setError(e.message));
    apiFetch("/api/users/me/wishlist", { auth: true }).then((x) => setWishlist(x.map((i) => String(i._id)))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-display text-3xl text-forest font-semibold">Listing unavailable</h1><p className="mt-3 text-charcoal/70">{error}</p><Link href="/browse" className="mt-6 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Browse listings</Link></div>;
  if (!listing) return <Spinner label="Loading listing…" />;

  const saved = wishlist.includes(String(listing._id));
  const ownListing = session && (String(session.user.id) === String(listing.sellerId) || String(session.user._id) === String(listing.sellerId));

  async function toggleWish() {
    if (!session) return toast.error("Please log in to save items");
    try {
      if (saved) { await apiFetch(`/api/users/me/wishlist/${listing._id}`, { auth: true, method: "DELETE" }); setWishlist(wishlist.filter((x) => x !== String(listing._id))); toast.success("Removed from wishlist"); }
      else { await apiFetch(`/api/users/me/wishlist/${listing._id}`, { auth: true, method: "POST" }); setWishlist([...wishlist, String(listing._id)]); toast.success("Saved to wishlist"); }
    } catch (e) { toast.error(e.message); }
  }

  async function buyNow(e) {
    e.preventDefault();
    if (!session) { toast.error("Please log in to buy"); router.push(`/login?next=/listings/${listing._id}`); return; }
    if (ownListing) return toast.error("You cannot buy your own listing");
    setBusy(true);
    try {
      const data = await apiFetch("/api/payments/create-checkout", { auth: true, method: "POST", body: { listingId: listing._id, shippingAddress: ship } });
      toast.success("Redirecting to secure Stripe checkout…");
      window.location.href = data.url;
    } catch (err) { toast.error(err.message); setBusy(false); }
  }

  const images = listing.images?.length ? listing.images : [];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-ember"><ChevronLeft size={16} /> Back to listings</Link>
      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-10 mt-5">
        <div>
          <div className="relative rounded-2xl overflow-hidden border border-sage bg-sage/40 aspect-[4/3]">
            {images.length ? <img src={images[idx]} alt={listing.title} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center font-display text-forest/50 text-xl">No photo yet</div>}
            {images.length > 1 && <>
              <button onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-2 text-forest shadow" aria-label="Previous photo"><ChevronLeft size={18} /></button>
              <button onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-2 text-forest shadow" aria-label="Next photo"><ChevronRight size={18} /></button>
              <span className="absolute bottom-3 right-3 bg-charcoal/70 text-white text-xs font-bold rounded-full px-2.5 py-1">{idx + 1} / {images.length}</span>
            </>}
          </div>
          {images.length > 1 && <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar">{images.map((src, i) => <button key={i} onClick={() => setIdx(i)} className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 ${i === idx ? "border-ember" : "border-transparent opacity-70 hover:opacity-100"}`}><img src={src} alt="" className="w-full h-full object-cover" /></button>)}</div>}
          <div className="bg-white border border-sage rounded-2xl p-6 mt-6">
            <h2 className="font-display text-xl font-semibold text-forest">About this item</h2>
            <p className="mt-3 text-charcoal/80 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 text-sm">
              {[["Condition", CONDITION_LABELS[listing.condition] || listing.condition], ["Category", listing.category?.name || "—"], ["Location", listing.location], ["Listed", fmtDate(listing.createdAt)]].map(([k, v]) => (
                <div key={k} className="bg-ivory rounded-lg p-3"><p className="text-xs font-bold uppercase tracking-wide text-sage-dark">{k}</p><p className="font-semibold text-forest mt-1">{v}</p></div>
              ))}
            </div>
          </div>
          {reviews.length > 0 && (
            <div className="bg-white border border-sage rounded-2xl p-6 mt-6">
              <h2 className="font-display text-xl font-semibold text-forest">Recent reviews for this seller</h2>
              <div className="space-y-4 mt-4">
                {reviews.slice(0, 4).map((r) => (
                  <div key={r._id} className="border-b border-sage/70 pb-4 last:border-0">
                    <p className="flex items-center gap-2 text-sm"><span className="font-bold text-forest">{r.reviewer?.name || "Buyer"}</span><span className="flex text-ember">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" />)}</span></p>
                    <p className="text-sm text-charcoal/70 mt-1">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 self-start">
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">{listing.category?.name || "Marketplace"}</p>
          <h1 className="font-display text-3xl font-semibold text-forest mt-1 leading-tight">{listing.title}</h1>
          <p className="mt-3 flex items-center gap-4 text-sm text-charcoal/60"><span className="flex items-center gap-1"><MapPin size={14} />{listing.location}</span><span className="flex items-center gap-1"><Eye size={14} />{listing.views} views</span><span className="rounded-full bg-sage px-2.5 py-0.5 font-bold text-forest text-xs">{CONDITION_LABELS[listing.condition] || listing.condition}</span></p>
          <p className="font-display text-4xl font-bold text-forest mt-5">{usd(listing.price)}</p>

          <div className="bg-white border border-sage rounded-2xl p-5 mt-6 flex items-center gap-4 card-shadow">
            {listing.seller?.image ? <img src={listing.seller.image} alt="" className="w-12 h-12 rounded-full object-cover border border-sage" /> : <span className="w-12 h-12 rounded-full bg-forest text-white flex items-center justify-center font-bold">{(listing.seller?.name || "S")[0]}</span>}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-forest flex items-center gap-1 truncate">{listing.seller?.businessName || listing.seller?.name || "Verified seller"} <BadgeCheck size={15} className="text-forest shrink-0" /></p>
              <p className="text-sm text-charcoal/60">{listing.sellerRating ? `${Number(listing.sellerRating).toFixed(1)} · seller rating` : "New seller on Bechedaw"}</p>
            </div>
            <Store className="text-sage-dark" size={20} />
          </div>

          {ownListing ? (
            <div className="mt-5 bg-sage/60 border border-sage rounded-xl p-4 text-sm text-forest font-medium flex gap-2"><ShieldCheck size={18} className="shrink-0" /> This is your listing. Sellers cannot purchase their own items.</div>
          ) : (
            <form onSubmit={buyNow} className="bg-white border border-sage rounded-2xl p-5 mt-5 card-shadow">
              <h2 className="font-display text-lg font-semibold text-forest flex items-center gap-2"><ShoppingBag size={18} /> Buy now — secure checkout</h2>
              <p className="text-xs text-charcoal/60 mt-1">Shipping details are saved with your order. You will pay via Stripe; we verify payment on our server before confirming.</p>
              <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-3 mt-4">
                <div className="col-span-1 min-[480px]:col-span-2"><label className={labelCls}>Receiver name *</label><input required value={ship.receiverName} onChange={(e) => setShip({ ...ship, receiverName: e.target.value })} className={inputCls} placeholder="Full name" /></div>
                <div><label className={labelCls}>Phone *</label><input required value={ship.phone} onChange={(e) => setShip({ ...ship, phone: e.target.value })} className={inputCls} placeholder="01XXXXXXXXX" /></div>
                <div><label className={labelCls}>City</label><input value={ship.city} onChange={(e) => setShip({ ...ship, city: e.target.value })} className={inputCls} placeholder="Dhaka" /></div>
                <div className="col-span-1 min-[480px]:col-span-2"><label className={labelCls}>Delivery address *</label><textarea required rows={2} value={ship.address} onChange={(e) => setShip({ ...ship, address: e.target.value })} className={inputCls} placeholder="House, road, area…" /></div>
                <div><label className={labelCls}>Postal code</label><input value={ship.postalCode} onChange={(e) => setShip({ ...ship, postalCode: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls}>Note (optional)</label><input value={ship.note} onChange={(e) => setShip({ ...ship, note: e.target.value })} className={inputCls} placeholder="Delivery note" /></div>
              </div>
              <div className="flex gap-3 mt-5">
                <button type="submit" disabled={busy} className={`${btnEmber} flex-1`}>{busy ? <><Loader2 className="animate-spin" size={17} /> Processing…</> : <>Buy Now · {usd(listing.price)}</>}</button>
                <button type="button" onClick={toggleWish} className={`${btnGhost} px-3.5 ${saved ? "!border-ember text-ember" : ""}`} aria-label="Save to wishlist"><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
              </div>
              <p className="text-[11px] text-charcoal/50 mt-3 flex items-center gap-1.5"><ShieldCheck size={13} /> Payment is confirmed server-side with Stripe before the seller is notified.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
