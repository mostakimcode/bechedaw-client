"use client";
import { useState } from "react";
import { useMe, ProfileForm } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
export default function ProfilePage() {
  const { user } = useMe();
  const [saved, setSaved] = useState(null);
  if (!user && !saved) return <Spinner />;
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-6">Profile Settings</h1><ProfileForm user={saved || user} onSaved={setSaved} /></div>;
}
