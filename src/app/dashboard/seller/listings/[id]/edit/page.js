"use client";
import { use, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import ListingForm from "@/components/ListingForm";
import { Spinner } from "@/components/ui";
export default function EditListing({ params }) {
  const { id } = use(params);
  const [listing, setListing] = useState(null);
  useEffect(() => { apiFetch(`/api/listings/${id}`, { auth: true }).then(setListing).catch((e) => toast.error(e.message)); }, [id]);
  if (!listing) return <Spinner label="Loading listing…" />;
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-6">Edit Listing</h1><ListingForm initial={listing} /></div>;
}
