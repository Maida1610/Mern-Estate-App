import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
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
  const [booking, setBooking] = useState(null); // my active booking of this property
  const [booking_open, setBookingOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [bookError, setBookError] = useState("");
  const [busy, setBusy] = useState(false);
  const { listingId } = useParams();
  const location = useLocation();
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

  useEffect(() => {
    if (!currentUser) return setBooking(null);
    fetch(`${API}/api/booking/mine`, { credentials: "include" })
      .then((r) => r.json())
      .then((rows) => Array.isArray(rows) && setBooking(rows.find((b) => b.listingId === listingId) || null))
      .catch(console.log);
  }, [listingId, currentUser]);

  const book = async () => {
    setBusy(true); setBookError("");
    const res = await fetch(`${API}/api/booking/create`, {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ listingId, message }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok || data.success === false) return setBookError(data.message || "Could not book this property");
    setBooking(data); setBookingOpen(false);
  };

  const cancel = async () => {
    if (!confirm("Cancel your booking?")) return;
    const res = await fetch(`${API}/api/booking/${booking._id}`, { method: "DELETE", credentials: "include" });
    if (res.ok) setBooking(null);
  };

  if (loading) return <p className="p-16 text-center text-muted">Loading...</p>;
  if (error) return <p className="p-16 text-center">Listing not found. <Link to="/search" className="font-semibold text-brand">Browse listings</Link></p>;
  if (!listing) return null;

  const isOwner = currentUser && listing.userRef === currentUser._id;
  const closed = listing.status === "sold";
  const closedLabel = listing.type === "rent" ? "Rented" : "Sold";
  const facts = [
    [FaBed, `${listing.bedrooms} ${listing.bedrooms > 1 ? "beds" : "bed"}`],
    [FaBath, `${listing.bathrooms} ${listing.bathrooms > 1 ? "baths" : "bath"}`],
    [FaParking, listing.parking ? "Parking spot" : "No parking"],
    [FaChair, listing.furnished ? "Furnished" : "Unfurnished"],
  ];
  const share = () => { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const action = () => {
    if (isOwner) return <Link to={`/update-listing/${listing._id}`} className="btn-ghost w-full">Edit this listing</Link>;
    if (closed) return <p className="rounded-md bg-paper p-3 text-center text-sm font-semibold text-muted">This property is {closedLabel.toLowerCase()}</p>;
    if (!currentUser)
      return (
        <div className="space-y-2">
          <Link to="/sign-in" state={{ from: location.pathname }} className="btn-primary w-full">Sign in to book</Link>
          <p className="text-center text-xs text-muted">You can browse freely. An account is needed to book.</p>
        </div>
      );
    if (booking)
      return (
        <div className="space-y-3">
          <p className="rounded-md bg-brand-soft p-3 text-center text-sm font-semibold text-brand">You booked this property ✓</p>
          <button onClick={cancel} className="btn-danger w-full">Cancel booking</button>
        </div>
      );
    if (booking_open)
      return (
        <div className="space-y-3">
          <textarea rows="3" className="input" placeholder="Message for the owner (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
          {bookError && <p role="alert" className="text-sm text-red-700">{bookError}</p>}
          <button onClick={book} disabled={busy} className="btn-primary w-full">{busy ? "Booking..." : "Confirm booking"}</button>
          <button onClick={() => setBookingOpen(false)} className="btn-ghost w-full">Back</button>
        </div>
      );
    return <button onClick={() => setBookingOpen(true)} className="btn-primary w-full">Book this property</button>;
  };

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
        <span className={`inline-block rounded px-3 py-1 text-xs font-bold ${closed ? "bg-red-50 text-red-700" : "bg-brand-soft text-brand"}`}>
          {closed ? closedLabel : listing.type === "rent" ? "For rent" : "For sale"}
        </span>
        {action()}
        {currentUser && !isOwner && !closed && (contact ? <Contact listing={listing} /> : <button onClick={() => setContact(true)} className="btn-ghost w-full">Email the owner</button>)}
      </aside>
    </main>
  );
};
