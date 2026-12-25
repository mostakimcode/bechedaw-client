"use client";
import { useState } from "react";
import { useMe, ProfileForm } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
export default function SellerProfile() {
  const { user } = useMe();
  const [saved, setSaved] = useState(null);
  if (!user && !saved) return <Spinner />;
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-1">Seller Profile</h1><p className="text-sm text-charcoal/60 mb-6">Business details are shown to buyers on your listings.</p><ProfileForm user={saved || user} onSaved={setSaved} sellerFields /></div>;
}
