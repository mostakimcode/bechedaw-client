"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { OrdersTable } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
export default function SellerSales() {
  const [data, setData] = useState(null);
  useEffect(() => { apiFetch("/api/orders/sales?limit=40", { auth: true }).then(setData).catch(() => setData({ orders: [] })); }, []);
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-2">My Sales</h1><p className="text-sm text-charcoal/65 mb-6">Orders on your listings. Mark confirmed orders as shipped when dispatched.</p>{!data ? <Spinner label="Loading sales…" /> : <OrdersTable orders={data.orders} mode="seller" />}</div>;
}
