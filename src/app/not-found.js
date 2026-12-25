import Link from "next/link";
import { Recycle } from "lucide-react";
export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <Recycle className="mx-auto text-sage-dark" size={52} />
      <h1 className="font-display text-5xl font-semibold text-forest mt-5">404</h1>
      <p className="mt-3 text-charcoal/70">This page has already found another life. Try browsing the marketplace instead.</p>
      <Link href="/browse" className="mt-7 inline-flex rounded-lg bg-ember text-white font-semibold px-6 py-3 text-sm hover:bg-ember-dark">Browse listings</Link>
    </div>
  );
}
