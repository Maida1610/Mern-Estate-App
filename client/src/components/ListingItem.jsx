import { Link } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";
import { pkr, shownPrice, FALLBACK_IMG } from "../utils/format";

export default function ListingItem({ listing }) {
  return (
    <Link to={`/listing/${listing._id}`} className="card group block overflow-hidden transition hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-soft">
        <img
          src={listing.imageUrls?.[0] || FALLBACK_IMG}
          alt={listing.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${listing.status === "sold" ? "opacity-60 grayscale" : ""}`}
        />
        <span className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-xs font-semibold">
          {listing.status === "sold" ? (listing.type === "rent" ? "Rented" : "Sold") : listing.type === "rent" ? "For rent" : "For sale"}
        </span>
        {listing.offer && <span className="absolute right-3 top-3 rounded bg-accent px-2 py-0.5 text-xs font-bold">Offer</span>}
      </div>
      <div className="p-4">
        <p className="text-lg font-bold">
          {pkr(shownPrice(listing))}
          {listing.type === "rent" && <span className="text-xs font-normal text-muted"> / month</span>}
          {listing.offer && <span className="ml-2 text-xs font-normal text-muted line-through">{pkr(listing.regularPrice)}</span>}
        </p>
        <p className="mt-0.5 truncate font-medium">{listing.name}</p>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MdLocationOn className="shrink-0 text-brand" /><span className="truncate">{listing.address}</span>
        </p>
        <p className="mt-3 flex gap-4 border-t border-line pt-3 text-xs font-semibold text-muted">
          <span>{listing.bedrooms} {listing.bedrooms > 1 ? "beds" : "bed"}</span>
          <span>{listing.bathrooms} {listing.bathrooms > 1 ? "baths" : "bath"}</span>
        </p>
      </div>
    </Link>
  );
}
