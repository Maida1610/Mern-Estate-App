import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ListingItem from "../components/ListingItem";

const initial = { searchTerm: "", type: "all", parking: false, furnished: false, offer: false, sort: "createdAt", order: "desc" };

export const Search = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setForm({
      searchTerm: p.get("searchTerm") || "",
      type: p.get("type") || "all",
      parking: p.get("parking") === "true",
      furnished: p.get("furnished") === "true",
      offer: p.get("offer") === "true",
      sort: p.get("sort") || "createdAt",
      order: p.get("order") || "desc",
    });
    (async () => {
      setLoading(true);
      const res = await fetch(`${API}/api/listing/get?${p.toString()}`);
      const data = await res.json();
      const rows = Array.isArray(data) ? data : [];
      setShowMore(rows.length > 8);
      setListings(rows);
      setLoading(false);
    })();
  }, [location.search]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const submit = (e) => {
    e.preventDefault();
    navigate(`/search?${new URLSearchParams(form).toString()}`);
  };
  const more = async () => {
    const p = new URLSearchParams(location.search);
    p.set("startIndex", listings.length);
    const data = await (await fetch(`${API}/api/listing/get?${p.toString()}`)).json();
    if (data.length < 9) setShowMore(false);
    setListings([...listings, ...data]);
  };

  const check = (id, label) => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[id]} onChange={(e) => set({ [id]: e.target.checked })} /> {label}</label>
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[270px_1fr]">
      <form onSubmit={submit} className="card h-fit space-y-5 p-5">
        <h1 className="font-bold">Filters</h1>
        <div><label className="label" htmlFor="searchTerm">Keyword</label><input id="searchTerm" className="input" placeholder="Name of the property" value={form.searchTerm} onChange={(e) => set({ searchTerm: e.target.value })} /></div>
        <div><label className="label" htmlFor="type">Rent or sale</label>
          <select id="type" className="input" value={form.type} onChange={(e) => set({ type: e.target.value })}>
            <option value="all">Rent and sale</option><option value="rent">Rent</option><option value="sale">Sale</option></select></div>
        <div className="space-y-2"><p className="label">Extras</p>{check("offer", "Offers only")}{check("parking", "Parking")}{check("furnished", "Furnished")}</div>
        <div><label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" className="input" value={`${form.sort}_${form.order}`} onChange={(e) => { const [sort, order] = e.target.value.split("_"); set({ sort, order }); }}>
            <option value="createdAt_desc">Latest</option><option value="createdAt_asc">Oldest</option>
            <option value="regularPrice_asc">Price: low to high</option><option value="regularPrice_desc">Price: high to low</option></select></div>
        <button className="btn-primary w-full">Apply filters</button>
        <button type="button" className="btn-ghost w-full" onClick={() => navigate("/search")}>Clear</button>
      </form>
      <section>
        <h2 className="mb-4 text-xl font-bold">{loading ? "Searching..." : `${listings.length}${showMore ? "+" : ""} properties found`}</h2>
        {!loading && listings.length === 0 && <p className="card p-8 text-center text-muted">No listing found. Try different filters.</p>}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {!loading && listings.map((l) => <ListingItem key={l._id} listing={l} />)}
        </div>
        {showMore && <button onClick={more} className="btn-ghost mx-auto mt-8 flex">Show more</button>}
      </section>
    </div>
  );
};
