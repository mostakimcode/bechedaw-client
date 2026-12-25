import Link from "next/link";
import { ShieldCheck, BadgeCheck, CreditCard, Recycle, Users, Leaf } from "lucide-react";

export const metadata = { title: "About Us" };
const values = [
  { icon: ShieldCheck, title: "Trust first", text: "Listings are moderated before they go live and sellers are verified with a business application and NID document." },
  { icon: CreditCard, title: "Payments you can rely on", text: "Checkout is handled by Stripe and verified on our server. Orders, payments and refunds are tracked transparently in your dashboard." },
  { icon: Users, title: "Community, not just commerce", text: "Reviews after delivery, in-app notifications at every step, and an assistant that only recommends real, live listings." },
  { icon: Leaf, title: "Less waste, more life", text: "Every pre-owned phone, chair or bicycle rehomed is one less usable thing in a landfill. Good things deserve another life." },
];
export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">About Bechedaw.com</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-forest mt-2 max-w-3xl leading-tight">A neighbourhood marketplace with serious standards.</h1>
      <p className="mt-5 text-charcoal/75 text-lg leading-relaxed max-w-3xl">Bechedaw.com — from <em>becheda</em>, meaning “sold” — helps people across Bangladesh buy and sell pre-owned products safely. Whether it is a phone that still has years left, furniture from a move, or a bicycle outgrown by its rider, we give good things another life.</p>
      <div className="grid lg:grid-cols-2 gap-10 mt-12 items-center">
        <img src="https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1200&q=80" alt="Community members exchanging pre-owned goods" className="rounded-2xl h-[320px] w-full object-cover border border-sage" />
        <div>
          <h2 className="font-display text-2xl font-semibold text-forest flex items-center gap-2"><Recycle className="text-ember" /> Why pre-owned, why now</h2>
          <p className="mt-3 text-charcoal/70 leading-relaxed">Bangladesh has a deep culture of reuse — and a growing need for trustworthy places to do it. Bechedaw adds seller verification, listing moderation, secure payments and delivery-stage order tracking on top of that culture, so buying second-hand feels as safe as buying new.</p>
          <p className="mt-3 text-charcoal/70 leading-relaxed">Sellers get a real dashboard with sales analytics. Buyers get order timelines, receipts and a simple way to review. Admins keep the marketplace clean.</p>
          <Link href="/browse" className="mt-6 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm hover:bg-forest-deep">Explore the marketplace</Link>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14">
        {values.map((v) => <div key={v.title} className="bg-white border border-sage rounded-xl p-6 card-shadow"><span className="inline-flex bg-sage rounded-lg p-2.5 text-forest"><v.icon size={20} /></span><h3 className="font-display text-lg font-semibold text-forest mt-3">{v.title}</h3><p className="text-sm text-charcoal/70 mt-1.5 leading-relaxed">{v.text}</p></div>)}
      </div>
      <div className="mt-12 bg-sage/60 border border-sage rounded-2xl p-8 flex flex-wrap items-center gap-4 justify-between">
        <p className="font-display text-xl text-forest flex items-center gap-2"><BadgeCheck className="text-ember" /> Selling something good? Get verified once and list it in minutes.</p>
        <Link href="/register?intent=sell" className="rounded-lg bg-ember text-white font-semibold px-5 py-2.5 text-sm hover:bg-ember-dark">Become a seller</Link>
      </div>
    </div>
  );
}
