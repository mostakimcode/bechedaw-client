"use client";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Recycle, Mail, Phone, MapPin, Send } from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";

function XLogo({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="X"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z" /></svg>;
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = (e) => { e.preventDefault(); if (!email.includes("@")) return toast.error("Enter a valid email"); toast.success("Subscribed — welcome to the Bechedaw community"); setEmail(""); };
  return (
    <footer className="bg-[#102B32] text-sage mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start">
          <Link href="/" className="flex items-center justify-center md:justify-start gap-2"><span className="bg-white/10 rounded-lg p-2 text-white"><Recycle size={20} /></span><span className="font-display text-xl font-bold text-white">Bechedaw<span className="text-ember">.com</span></span></Link>
          <p className="mt-4 text-sm leading-relaxed text-sage/80">Give good things another life. A trusted community marketplace for buying and selling pre-owned products across Bangladesh.</p>
          <div className="flex justify-center md:justify-start gap-3 mt-5">
            {[FaFacebookF, FaInstagram, FaYoutube].map((Icon, i) => <a key={i} href="#" aria-label="Social link" className="rounded-full bg-white/10 p-2.5 hover:bg-ember text-white transition"><Icon size={16} /></a>)}
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2.5 hover:bg-ember text-white transition"><XLogo /></a>
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Quick Navigation</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/register?intent=sell" className="hover:text-white">Start Selling</Link></li>
            <li><Link href="/dashboard/user/become-seller" className="hover:text-white">Become a Seller</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
            <li className="flex flex-col md:flex-row items-center md:items-start gap-2"><MapPin size={16} className="shrink-0 mt-0.5" /> House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</li>
            <li className="flex flex-col md:flex-row items-center md:items-start gap-2"><Mail size={16} className="shrink-0" /> hello@bechedaw.com</li>
            <li className="flex flex-col md:flex-row items-center md:items-start gap-2"><Phone size={16} className="shrink-0" /> +880 1700-000000</li>
          </ul>
          <p className="mt-4 text-xs text-sage/60">Terms · Privacy · Refund policy available in-app. Payments are processed securely via Stripe.</p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Marketplace digest</h4>
          <p className="text-sm text-sage/80 mb-3">New categories, featured finds and seller stories — once a month, no spam.</p>
          <form onSubmit={subscribe} className="flex rounded-lg overflow-hidden border border-white/20 bg-white/10">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-sage/50 outline-none min-w-0" />
            <button className="bg-ember text-white px-3.5 hover:bg-ember-dark" aria-label="Subscribe"><Send size={16} /></button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-sm text-sage/70 flex flex-col md:flex-row items-center text-center md:text-left gap-2 justify-between"><span>© {new Date().getFullYear()} Bechedaw.com — Give Good Things Another Life.</span><span>All prices in USD ($).</span></div></div>
    </footer>
  );
}
