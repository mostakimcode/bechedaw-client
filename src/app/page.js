"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, BadgeCheck, CreditCard, Search, Handshake, Truck, Sparkles, Star, Store, ChevronRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { sellerEntryPath } from "@/lib/dashboard";
import { useMe } from "@/components/Dashboard";
import { getCategoryImage } from "@/lib/categoryImages";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui";

const fadeUp = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.45 } };

export default function Home() {
  const { session, user, loading: accountLoading, isPending: authPending } = useMe();
  const [featured, setFeatured] = useState(null);
  const [listingSource, setListingSource] = useState("featured");
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const sellerEntryHref = session ? sellerEntryPath(user) : "/register?intent=sell";
  const sellerEntryLoading = authPending || (session && accountLoading);
  const handleSellerEntry = (event) => {
    if (sellerEntryLoading) event.preventDefault();
  };

  useEffect(() => {
    apiFetch("/api/listings/featured?limit=8")
      .catch(() => ({ listings: [] }))
      .then(async (data) => {
        if (data.listings?.length) return data.listings;
        setListingSource("popular");
        const popular = await apiFetch("/api/listings?limit=8&sort=popular");
        return popular.listings || [];
      })
      .then(setFeatured)
      .catch(() => setFeatured([]));
    apiFetch("/api/categories").then(setCategories).catch(() => setCategories([]));
    apiFetch("/api/reviews?limit=6").then((d) => setReviews(d.reviews || [])).catch(() => setReviews([]));
    apiFetch("/api/users/me/wishlist", { auth: true }).then((items) => setWishlist(items.map((i) => String(i._id)))).catch(() => {});
  }, []);

  const steps = [
    { icon: Search, title: "Discover", text: "Browse moderated, approved listings from sellers across Bangladesh — search by budget, condition and city." },
    { icon: Handshake, title: "Buy with confidence", text: "Pay securely through Stripe Checkout. The seller is notified instantly and your order is tracked in your dashboard." },
    { icon: Truck, title: "Receive & review", text: "Confirm delivery when your item arrives, then review the seller so the community stays trustworthy." },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#102B32] text-white overflow-hidden" data-enter>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-[1.08fr_.92fr] gap-12 items-center">
          <motion.div {...fadeUp} className="text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/[.07] border border-white/15 px-3.5 py-1.5 text-xs font-bold text-[#A9DDD4]"><Sparkles size={13} className="text-ember" /> Community marketplace · Bangladesh</p>
            <h1 className="font-display text-[clamp(2.7rem,6vw,5rem)] leading-[0.98] font-semibold mt-6 max-w-[13ch] mx-auto lg:mx-0">Give good things <span className="text-ember">another life.</span></h1>
            <p className="mt-5 text-sage/90 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">Bechedaw connects neighbours buying and selling pre-owned phones, furniture, fashion and more — through verified sellers, moderated listings and secure payments.</p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link href="/browse" className="inline-flex items-center gap-2 rounded-lg bg-ember text-white font-semibold px-6 py-3 hover:bg-ember-dark transition">Explore Listings <ArrowRight size={17} /></Link>
              <Link href={sellerEntryHref} onClick={handleSellerEntry} className="inline-flex items-center gap-2 rounded-lg border border-white/40 text-white font-semibold px-6 py-3 hover:bg-white/10 transition"><Store size={17} /> Start Selling</Link>
            </div>
            <div className="mt-10 flex flex-wrap justify-center lg:justify-start gap-6 text-sm">
              {[["Verified sellers", BadgeCheck], ["Moderated listings", ShieldCheck], ["Secure Stripe payments", CreditCard]].map(([t, Icon]) => (
                <span key={t} className="flex items-center gap-2 text-sage"><Icon size={16} className="text-ember" />{t}</span>
              ))}
            </div>
          </motion.div>
          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.12 }} className="relative hidden lg:block">
            <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl rotate-1">
              <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1100&q=80" alt="Person buying from a local seller" className="w-full h-[380px] object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-5 bg-white text-charcoal rounded-xl shadow-xl px-5 py-4 flex items-center gap-3 -rotate-1">
              <span className="bg-sage rounded-full p-2.5 text-forest"><ShieldCheck size={20} /></span>
              <span><span className="block font-bold text-forest text-sm">Every listing moderated</span><span className="block text-xs text-charcoal/60">Approved before it goes live</span></span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div><p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">{listingSource === "featured" ? "Hand-picked" : "Popular now"}</p><h2 className="font-display text-3xl font-semibold text-forest mt-1">{listingSource === "featured" ? "Featured listings" : "Popular listings"}</h2></div>
          <Link href="/browse?sort=popular" className="hidden sm:inline-flex items-center gap-1 font-semibold text-forest hover:text-ember text-sm">View all <ChevronRight size={16} /></Link>
        </div>
        {featured === null ? <CardGridSkeleton /> : featured.length === 0 ? (
          <EmptyState title="No published listings yet" message="Listings appear here after moderation approval. If you just submitted one, check its status in your seller dashboard." action={<Link href={sellerEntryHref} onClick={handleSellerEntry} className="mt-5 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Start Selling</Link>} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((l) => <ListingCard key={l._id} listing={l} wishlist={wishlist} refreshWishlist={() => apiFetch("/api/users/me/wishlist", { auth: true }).then((x) => setWishlist(x.map((i) => String(i._id)))).catch(() => {})} />)}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-white border-y border-sage">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">Popular categories</p>
          <h2 className="font-display text-3xl font-semibold text-forest mt-1 mb-8">Shop by category</h2>
          {categories.length === 0 ? <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}</div> : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((c) => (
                <Link key={c._id} href={`/categories/${c._id}`} className="group rounded-xl border border-sage overflow-hidden bg-ivory hover:border-forest transition">
                  <div className="relative h-32 bg-sage/60 overflow-hidden">
                    <Image
                      src={getCategoryImage(c)}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                      unoptimized
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                  </div>
                  <div className="p-3"><p className="font-semibold text-forest text-sm">{c.name}</p><p className="text-xs text-charcoal/60">{c.listingCount} active listing{c.listingCount === 1 ? "" : "s"}</p></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember text-center">How Bechedaw works</p>
        <h2 className="font-display text-3xl font-semibold text-forest mt-1 mb-10 text-center">Three simple steps</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <motion.div key={s.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.1 }} className="bg-white rounded-xl border border-sage p-6 card-shadow">
              <span className="inline-flex bg-forest text-white rounded-lg p-3"><s.icon size={22} /></span>
              <h3 className="font-display text-xl font-semibold text-forest mt-4">{i + 1}. {s.title}</h3>
              <p className="text-sm text-charcoal/70 mt-2 leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {[
            { icon: BadgeCheck, title: "Verified sellers", text: "Sellers apply with business details and an NID document. Only admin-approved sellers can publish listings." },
            { icon: ShieldCheck, title: "Moderated listings", text: "Every new listing starts as pending. Our team reviews photos, prices and descriptions before anything goes live." },
            { icon: CreditCard, title: "Secure payments", text: "Checkout runs on Stripe. We verify payment server-side before marking any order paid — never trust the browser." },
          ].map((f) => (
            <div key={f.title} className="flex gap-4 bg-sage/50 rounded-xl border border-sage p-5">
              <span className="bg-white rounded-full p-2.5 h-fit text-forest"><f.icon size={20} /></span>
              <span><span className="block font-bold text-forest">{f.title}</span><span className="block text-sm text-charcoal/70 mt-1 leading-relaxed">{f.text}</span></span>
            </div>
          ))}
        </div>
      </section>

      {/* AI assistant band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-forest rounded-2xl px-6 sm:px-10 py-10 grid md:grid-cols-[1fr_auto] items-center gap-6 text-white">
          <div>
            <p className="flex items-center gap-2 text-ember font-bold text-xs tracking-[0.18em] uppercase"><Sparkles size={14} /> Bechedaw Assistant</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-2">Shopping help that only recommends real listings</h2>
            <p className="text-sage/85 mt-2 max-w-xl text-sm sm:text-base">Ask for “a used sofa under $150 in Chattogram” and the assistant searches live, approved inventory — it never invents products.</p>
          </div>
          <a href="#assistant" onClick={(e) => { e.preventDefault(); document.querySelector("button[aria-label='Open Bechedaw Assistant']")?.click(); }} className="inline-flex items-center gap-2 rounded-lg bg-ember font-semibold px-6 py-3 hover:bg-ember-dark">Try the assistant <ArrowRight size={16} /></a>
        </div>
      </section>

      {/* Reviews — only real data */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">Community reviews</p>
        <h2 className="font-display text-3xl font-semibold text-forest mt-1 mb-8">What buyers say</h2>
        {reviews.length === 0 ? (
          <p className="text-charcoal/70 bg-white border border-sage rounded-xl p-6 text-sm">Reviews appear here once buyers receive their orders and share feedback. Completed purchases earn a verified review.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {reviews.map((r) => (
              <figure key={r._id} className="bg-white rounded-xl border border-sage p-6 card-shadow">
                <div className="flex gap-0.5 text-ember">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
                <blockquote className="mt-3 text-sm leading-relaxed text-charcoal/80">“{r.comment}”</blockquote>
                <figcaption className="mt-4 text-sm"><span className="font-bold text-forest">{r.reviewer?.name || "Verified buyer"}</span><span className="block text-xs text-charcoal/55">on {r.listing?.title || "a Bechedaw order"}</span></figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="mt-14 bg-ember rounded-2xl px-6 sm:px-10 py-10 text-center text-white">
          <h2 className="font-display text-3xl font-semibold">Have something good to sell?</h2>
          <p className="mt-2 text-white/85 max-w-lg mx-auto text-sm sm:text-base">Register as a seller, get verified once, and reach buyers across Bangladesh — no listing fee to get started.</p>
          <Link href={sellerEntryHref} onClick={handleSellerEntry} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white text-forest font-bold px-6 py-3 hover:bg-ivory">Become a Seller <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
