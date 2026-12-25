"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { OrdersTable } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
export default function SellerPurchases() {
  const [data, setData] = useState(null);
  useEffect(() => { apiFetch("/api/orders/mine?limit=40", { auth: true }).then(setData).catch(() => setData({ orders: [] })); }, []);
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-2">My Purchases</h1><p className="text-sm text-charcoal/65 mb-6">Things you have bought from other Bechedaw sellers.</p>{!data ? <Spinner label="Loading purchases…" /> : <OrdersTable orders={data.orders} />}</div>;
}
