"use client";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Heart, MapPin, Star, BadgeCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { usd, CONDITION_LABELS } from "@/lib/format";

export default function ListingCard({ listing, wishlist = [], refreshWishlist }) {
  const { data: session } = useSession();
  const [override, setOverride] = useState(null);
  const saved = override ?? wishlist.includes(String(listing._id));
  const img = listing.images?.[0];

  async function toggleWish(e) {
    e.preventDefault();
    if (!session) { toast.error("Please log in to save items"); return; }
    try {
      if (saved) { await apiFetch(`/api/users/me/wishlist/${listing._id}`, { auth: true, method: "DELETE" }); toast.success("Removed from wishlist"); }
      else { await apiFetch(`/api/users/me/wishlist/${listing._id}`, { auth: true, method: "POST" }); toast.success("Saved to wishlist"); }
      setOverride(!saved);
      refreshWishlist?.();
    } catch (err) { toast.error(err.message); }
  }

  return (
    <Link href={`/listings/${listing._id}`} className="group bg-white rounded-2xl border border-[#DFE7E2] overflow-hidden card-shadow transition-transform duration-200 hover:-translate-y-1 flex flex-col h-full">
      <div className="relative aspect-[4/3] overflow-hidden bg-sage/50 shrink-0">
        {img ? <img src={img} alt={listing.title} width="640" height="480" className="h-full w-full object-cover group-hover:scale-[1.035] transition-transform duration-300" loading="lazy" />
          : <div className="h-full w-full flex items-center justify-center text-sage-dark font-display">No photo</div>}
        <button onClick={toggleWish} aria-label="Toggle wishlist" className={`absolute top-3 right-3 rounded-full p-2 shadow transition ${saved ? "bg-ember text-white" : "bg-white/95 text-forest hover:text-ember"}`}>
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
        <span className="absolute top-3 left-3 bg-white/92 text-forest text-[11px] font-bold rounded-full px-2.5 py-1 backdrop-blur">{CONDITION_LABELS[listing.condition] || listing.condition}</span>
        {listing.isFeatured && <span className="absolute bottom-3 left-3 bg-ember text-[#172A2A] text-[11px] font-bold rounded-full px-2.5 py-1">Featured</span>}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <h3 className="font-semibold text-charcoal leading-snug line-clamp-2 group-hover:text-forest min-h-[2.6rem]">{listing.title}</h3>
        <p className="font-display text-xl font-bold text-forest">{usd(listing.price)}</p>
        <p className="text-xs text-charcoal/60 flex items-center gap-1"><MapPin size={12} /> {listing.location} · {listing.category?.name || "General"}</p>
        <div className="mt-auto pt-2 flex items-center justify-between border-t border-sage/70 mt-2">
          <span className="text-xs font-medium text-charcoal/70 flex items-center gap-1 truncate">
            {listing.seller?.name || "Seller"} <BadgeCheck size={13} className="text-forest shrink-0" />
          </span>
          {listing.seller?.rating > 0 && <span className="text-xs font-semibold text-ember flex items-center gap-0.5"><Star size={12} fill="currentColor" />{Number(listing.seller.rating).toFixed(1)}</span>}
        </div>
        <span className="mt-2 text-center rounded-lg bg-ivory border border-sage text-forest text-sm font-semibold py-2 group-hover:bg-forest group-hover:text-white transition">View Details</span>
      </div>
    </Link>
  );
}
