"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
function Inner() {
  const orderId = useSearchParams().get("orderId");
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <XCircle className="mx-auto text-ember" size={56} />
      <h1 className="font-display text-3xl font-semibold text-forest mt-5">Checkout cancelled</h1>
      <p className="mt-3 text-charcoal/70">No payment was taken. Your order {orderId ? <><strong>{orderId}</strong> </> : null} is still saved as unpaid — you can complete it later from your orders, or the listing remains available for others.</p>
      <div className="mt-7 flex gap-3 justify-center">
        <Link href="/dashboard/user/orders" className="rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">My orders</Link>
        <Link href="/browse" className="rounded-lg border border-sage-dark/40 bg-white font-semibold px-5 py-2.5 text-sm text-forest">Back to browse</Link>
      </div>
    </div>
  );
}
export default function PaymentCancelled() { return <Suspense><Inner /></Suspense>; }
