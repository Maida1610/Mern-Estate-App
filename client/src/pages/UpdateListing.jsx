import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ListingForm from "../components/ListingForm";

export const UpdateListing = () => {
  const { listingId } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState("");
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetch(`${API}/api/listing/get/${listingId}`)
      .then((r) => r.json())
      .then((d) => (d.success === false ? setError(d.message) : setListing(d)))
      .catch((e) => setError(e.message));
  }, [listingId]);

  if (error) return <p className="p-16 text-center text-red-700">{error}</p>;
  if (!listing) return <p className="p-16 text-center text-muted">Loading...</p>;
  return <ListingForm title="Edit listing" submitLabel="Save changes" endpoint={`/api/listing/update/${listingId}`} initial={listing} />;
};
