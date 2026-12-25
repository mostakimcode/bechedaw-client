"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { OrdersTable } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
export default function MyOrders() {
  const [data, setData] = useState(null);
  useEffect(() => { apiFetch("/api/orders/mine?limit=30", { auth: true }).then(setData).catch(() => setData({ orders: [] })); }, []);
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">My Orders</h1>
      {!data ? <Spinner label="Loading orders…" /> : <OrdersTable orders={data.orders} />}
    </div>
  );
}
