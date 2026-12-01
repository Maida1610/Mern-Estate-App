import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { useSelector } from "react-redux";
import "swiper/css/bundle";
import { FaBath, FaBed, FaChair, FaMapMarkerAlt, FaParking, FaShare } from "react-icons/fa";
import Contact from "../components/Contact";
import { pkr, shownPrice, FALLBACK_IMG } from "../utils/format";

export const Listing = () => {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contact, setContact] = useState(false);
  const { listingId } = useParams();
  const { currentUser } = useSelector((state) => state.user);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await (await fetch(`${API}/api/listing/get/${listingId}`)).json();
        if (data.success === false) { setError(true); setLoading(false); return; }
        setListing(data); setError(false); setLoading(false);
      } catch { setError(true); setLoading(false); }
    })();
  }, [listingId]);

  if (loading) return <p className="p-16 text-center text-muted">Loading...</p>;
  if (error) return <p className="p-16 text-center">Listing not found. <Link to="/search" className="font-semibold text-brand">Browse listings</Link></p>;
  if (!listing) return null;

  const isOwner = currentUser && listing.userRef === currentUser._id;
  const facts = [
    [FaBed, `${listing.bedrooms} ${listing.bedrooms > 1 ? "beds" : "bed"}`],
    [FaBath, `${listing.bathrooms} ${listing.bathrooms > 1 ? "baths" : "bath"}`],
    [FaParking, listing.parking ? "Parking spot" : "No parking"],
    [FaChair, listing.furnished ? "Furnished" : "Unfurnished"],
  ];
  const share = () => { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_340px]">
      <div>
        <Swiper modules={[Navigation]} navigation className="overflow-hidden rounded-xl">
          {(listing.imageUrls.length ? listing.imageUrls : [FALLBACK_IMG]).map((url) => (
            <SwiperSlide key={url}><img src={url} alt={listing.name} className="aspect-[16/10] w-full object-cover" /></SwiperSlide>
          ))}
        </Swiper>
        <div className="mt-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{listing.name}</h1>
            <p className="mt-1 flex items-center gap-2 text-muted"><FaMapMarkerAlt className="text-brand" />{listing.address}</p>
          </div>
          <button onClick={share} className="btn-ghost shrink-0" aria-label="Copy link"><FaShare />{copied ? "Copied!" : "Share"}</button>
        </div>
        <ul className="card mt-5 grid grid-cols-2 gap-4 p-5 text-sm font-semibold sm:grid-cols-4">
          {facts.map(([Icon, text]) => <li key={text} className="flex items-center gap-2"><Icon className="text-lg text-brand" />{text}</li>)}
        </ul>
        <h2 className="mt-8 text-lg font-bold">Description</h2>
        <p className="mt-2 whitespace-pre-line leading-relaxed">{listing.description}</p>
      </div>

      <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-24">
        <div>
          <p className="text-3xl font-extrabold">{pkr(shownPrice(listing))}{listing.type === "rent" && <span className="text-sm font-normal text-muted"> / month</span>}</p>
          {listing.offer && <p className="mt-1 text-sm text-muted"><span className="line-through">{pkr(listing.regularPrice)}</span> <span className="font-semibold text-brand">Save {pkr(listing.regularPrice - listing.discountPrice)}</span></p>}
        </div>
        <span className="inline-block rounded bg-brand-soft px-3 py-1 text-xs font-bold text-brand">{listing.type === "rent" ? "For rent" : "For sale"}</span>
        {isOwner ? (
          <Link to={`/update-listing/${listing._id}`} className="btn-ghost w-full">Edit this listing</Link>
        ) : currentUser ? (
          contact ? <Contact listing={listing} /> : <button onClick={() => setContact(true)} className="btn-primary w-full">Contact owner</button>
        ) : (
          <Link to="/sign-in" className="btn-primary w-full">Sign in to contact owner</Link>
        )}
      </aside>
    </main>
  );
};
