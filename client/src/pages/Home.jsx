import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css/bundle";
import ListingItem from "../components/ListingItem";

function Section({ title, sub, to, items }) {
  if (!items.length) return null;
  return (
    <section className="mt-12">
      <div className="mb-5 flex items-end justify-between">
        <div><h2 className="text-2xl font-bold">{title}</h2><p className="text-sm text-muted">{sub}</p></div>
        <Link to={to} className="text-sm font-semibold text-brand hover:underline">Show more</Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((l) => <ListingItem key={l._id} listing={l} />)}
      </div>
    </section>
  );
}

export const Home = () => {
  const [offers, setOffers] = useState([]);
  const [rent, setRent] = useState([]);
  const [sale, setSale] = useState([]);
  const [failed, setFailed] = useState(false);
  const [term, setTerm] = useState("");
  const [type, setType] = useState("all");
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const get = (q) => fetch(`${API}/api/listing/get?${q}&limit=4`).then((r) => r.json()).then((d) => (Array.isArray(d) ? d : null));
    Promise.all([get("offer=true"), get("type=rent"), get("type=sale")])
      .then(([o, r, s]) => {
        setFailed(!o || !r || !s); // null means the API answered with an error
        setOffers(o || []); setRent(r || []); setSale(s || []);
      })
      .catch(() => setFailed(true));
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(`/search?searchTerm=${encodeURIComponent(term)}&type=${type}`);
  };

  return (
    <div>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">Find a home in Lahore that fits your budget</h1>
          <p className="mt-4 max-w-xl text-white/85">Search homes, apartments and plots for rent or sale, and contact the owner directly.</p>
          <form onSubmit={search} className="mt-8 grid max-w-3xl gap-2 rounded-xl bg-white p-2 text-ink sm:grid-cols-[1fr_160px_auto]">
            <input className="input border-0" placeholder="Search by name" aria-label="Search" value={term} onChange={(e) => setTerm(e.target.value)} />
            <select className="input border-0" aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">Rent or sale</option><option value="rent">Rent</option><option value="sale">Sale</option>
            </select>
            <button className="btn-accent px-8">Search</button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {offers.length > 0 && (
          <Swiper modules={[Navigation]} navigation className="mt-10 overflow-hidden rounded-xl">
            {offers.map((l) => (
              <SwiperSlide key={l._id}>
                <Link to={`/listing/${l._id}`} className="relative block h-[320px] md:h-[420px]">
                  <img src={l.imageUrls?.[0]} alt={l.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
                    <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold text-ink">Offer</span>
                    <p className="mt-2 text-xl font-bold">{l.name}</p>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
        <Section title="Recent offers" sub="Listings with a special price" to="/search?offer=true" items={offers} />
        <Section title="Homes for rent" sub="Newest rentals" to="/search?type=rent" items={rent} />
        <Section title="Homes for sale" sub="Newest properties on sale" to="/search?type=sale" items={sale} />
        {failed && (
          <p role="alert" className="card mt-12 p-8 text-center text-red-700">
            Could not load listings. Check that the API is running and your Supabase keys are correct.
          </p>
        )}
        {!failed && !offers.length && !rent.length && !sale.length && (
          <p className="card mt-12 p-8 text-center text-muted">No listings yet. <Link to="/create-listing" className="font-semibold text-brand">Post the first property</Link>.</p>
        )}
      </div>
    </div>
  );
};
