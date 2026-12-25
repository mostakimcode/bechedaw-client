import ListingForm from "@/components/ListingForm";
export default function CreateListing() {
  return <div><h1 className="font-display text-3xl font-semibold text-forest mb-2">Create Listing</h1><p className="text-sm text-charcoal/65 mb-6">Listings start as pending and go live once an admin approves them.</p><ListingForm /></div>;
}
