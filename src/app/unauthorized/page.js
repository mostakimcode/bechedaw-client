import Link from "next/link";
import { ShieldAlert } from "lucide-react";
export const metadata = { title: "Unauthorized" };
export default function UnauthorizedPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <ShieldAlert className="mx-auto text-ember" size={52} />
      <h1 className="font-display text-3xl font-semibold text-forest mt-5">You don&apos;t have access here</h1>
      <p className="mt-3 text-charcoal/70">This area is limited to a different role. If you think this is a mistake, log in with the correct account or contact support.</p>
      <div className="mt-7 flex gap-3 justify-center">
        <Link href="/login" className="rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Login</Link>
        <Link href="/" className="rounded-lg border border-sage-dark/40 font-semibold px-5 py-2.5 text-sm text-forest bg-white">Go home</Link>
      </div>
    </div>
  );
}
