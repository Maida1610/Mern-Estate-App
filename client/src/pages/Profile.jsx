import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  updateUserStart, updateUserSuccess, updateUserFailure,
  deleteUserFailure, deleteUserStart, deleteUserSuccess, signOutUserStart,
} from "../redux/user/userSlice.js";
import { pkr, shownPrice, FALLBACK_IMG, avatarOf } from "../utils/format";
import { uploadImage } from "../utils/upload";
import Avatar from "../components/Avatar";

export const Profile = () => {
  const dispatch = useDispatch();
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const fileRef = useRef(null);
  const [image, setImage] = useState(avatarOf(currentUser));
  const [username, setUsername] = useState(currentUser?.username || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [password, setPassword] = useState("");
  const [uploadMsg, setUploadMsg] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [tab, setTab] = useState("bookings");
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [received, setReceived] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const API = import.meta.env.VITE_API_URL;
  const json = { "Content-Type": "application/json" };
  const get = (path) => fetch(`${API}${path}`, { credentials: "include" }).then((r) => r.json());

  const loadAll = async () => {
    try {
      const [l, b, r] = await Promise.all([get(`/api/user/listings/${currentUser._id}`), get("/api/booking/mine"), get("/api/booking/received")]);
      // Login cookie missing or expired: sign out locally so the user can sign in again
      if ([l, b].some((x) => x?.success === false && [401, 403].includes(x.statusCode))) return void dispatch(deleteUserSuccess());
      if (!Array.isArray(l) || !Array.isArray(b)) return setLoadError(true);
      setListings(l); setBookings(b); setReceived(Array.isArray(r) ? r : []); setLoadError(false);
    } catch { setLoadError(true); }
  };
  useEffect(() => { loadAll(); }, []);

  const handleFileUpload = async (file) => {
    if (!file) return;
    try {
      setUploadMsg("Uploading...");
      setImage(await uploadImage(file));
      setUploadMsg("Photo uploaded. Press Save changes.");
    } catch (e) { setUploadMsg(e.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdateSuccess(false);
    dispatch(updateUserStart());
    try {
      const res = await fetch(`${API}/api/user/update/${currentUser._id}`, {
        method: "POST", headers: json, credentials: "include",
        body: JSON.stringify({ username, email, password: password || undefined, avatar: image === avatarOf({}) ? undefined : image }),
      });
      const data = await res.json();
      if (data.success === false) return dispatch(updateUserFailure(data.message));
      dispatch(updateUserSuccess(data));
      setPassword(""); setUpdateSuccess(true);
    } catch (err) { dispatch(updateUserFailure(err.message)); }
  };

  const handleDeleteUser = async () => {
    if (!confirm("Delete your account and all your listings? This cannot be undone.")) return;
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`${API}/api/user/delete/${currentUser._id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (data.success === false) return dispatch(deleteUserFailure(data.message));
      dispatch(deleteUserSuccess(data));
    } catch (err) { dispatch(deleteUserFailure(err.message)); }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      await fetch(`${API}/api/auth/signout`, { credentials: "include" });
      dispatch(deleteUserSuccess());
    } catch (err) { dispatch(deleteUserFailure(err.message)); }
  };

  const deleteListing = async (id) => {
    if (!confirm("Delete this listing?")) return;
    const res = await fetch(`${API}/api/listing/delete/${id}`, { method: "DELETE", credentials: "include" });
    if (res.ok) loadAll();
  };
  const setStatus = async (id, status) => {
    const res = await fetch(`${API}/api/listing/status/${id}`, { method: "POST", headers: json, credentials: "include", body: JSON.stringify({ status }) });
    if (res.ok) loadAll();
  };
  const cancelBooking = async (id) => {
    if (!confirm("Cancel this booking?")) return;
    const res = await fetch(`${API}/api/booking/${id}`, { method: "DELETE", credentials: "include" });
    if (res.ok) loadAll();
  };

  const active = listings.filter((l) => l.status !== "sold");
  const sold = listings.filter((l) => l.status === "sold");
  const tabs = [["bookings", "Booked by me", bookings.length], ["listings", "My listings", active.length], ["sold", "Sold / Rented", sold.length]];

  const Row = ({ l, children, note }) => (
    <div className="card flex flex-wrap items-center gap-4 p-3">
      <Link to={`/listing/${l._id}`}><img className="h-16 w-24 rounded-md object-cover" src={l.imageUrls?.[0] || FALLBACK_IMG} alt={l.name} /></Link>
      <div className="min-w-0 flex-1">
        <Link to={`/listing/${l._id}`} className="block truncate font-semibold hover:underline">{l.name}</Link>
        <p className="text-sm text-muted">{pkr(shownPrice(l))}{l.type === "rent" && " / month"} · {l.type === "rent" ? "For rent" : "For sale"}</p>
        {note}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
  const empty = (text) => <p className="card p-8 text-center text-muted">{text}</p>;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[360px_1fr]">
      <section className="card h-fit p-6">
        <h1 className="text-xl font-bold">My profile</h1>
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <input type="file" ref={fileRef} hidden accept="image/*" onChange={(e) => handleFileUpload(e.target.files[0])} />
          <button type="button" onClick={() => fileRef.current.click()} className="self-center" aria-label="Change profile photo">
            <Avatar src={image} className="h-24 w-24" />
          </button>
          <p className="text-center text-xs text-muted">{uploadMsg || "Click the photo to change it"}</p>
          <div><label className="label" htmlFor="username">Username</label><input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="label" htmlFor="password">New password</label><input id="password" type="password" placeholder="Leave empty to keep the current one" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button disabled={loading} className="btn-primary">{loading ? "Saving..." : "Save changes"}</button>
          {updateSuccess && <p className="text-center text-sm text-brand">Profile updated.</p>}
          {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        </form>
        <div className="mt-6 flex justify-between border-t border-line pt-4 text-sm">
          <button onClick={handleSignOut} className="font-semibold text-muted hover:text-ink">Sign out</button>
          <button onClick={handleDeleteUser} className="font-semibold text-red-700 hover:underline">Delete account</button>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1 rounded-lg bg-white p-1 ring-1 ring-line" role="tablist">
            {tabs.map(([id, label, n]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`rounded-md px-4 py-2 text-sm font-semibold ${tab === id ? "bg-brand text-white" : "text-muted hover:text-ink"}`}>{label} ({n})</button>
            ))}
          </div>
          <Link to="/create-listing" className="btn-primary">Post property</Link>
        </div>
        {loadError && <p className="mb-3 text-sm text-red-700">Could not load your data. Is the API running?</p>}

        <div className="space-y-3">
          {tab === "bookings" && (bookings.length === 0 ? empty("You have not booked any property yet. Open a listing and press Book.") :
            bookings.map((b) => b.listing && (
              <Row key={b._id} l={b.listing} note={<p className="text-xs text-muted">Booked on {new Date(b.createdAt).toLocaleDateString("en-GB")}{b.listing.status === "sold" && " · no longer available"}</p>}>
                <Link to={`/listing/${b.listing._id}`} className="btn-ghost">View</Link>
                <button onClick={() => cancelBooking(b._id)} className="btn-danger">Cancel</button>
              </Row>)))}

          {tab === "listings" && (active.length === 0 ? empty("You have not posted any property yet.") :
            active.map((l) => {
              const people = received.filter((r) => r.listingId === l._id);
              return (
                <Row key={l._id} l={l} note={people.length > 0 && (
                  <p className="mt-1 text-xs text-brand"><b>{people.length} booking{people.length > 1 ? "s" : ""}:</b> {people.map((p) => `${p.user?.username} (${p.user?.email})`).join(", ")}</p>)}>
                  <Link to={`/update-listing/${l._id}`} className="btn-ghost">Edit</Link>
                  <button onClick={() => setStatus(l._id, "sold")} className="btn-ghost">{l.type === "rent" ? "Mark rented" : "Mark sold"}</button>
                  <button onClick={() => deleteListing(l._id)} className="btn-danger">Delete</button>
                </Row>);
            }))}

          {tab === "sold" && (sold.length === 0 ? empty("Nothing sold or rented yet.") :
            sold.map((l) => (
              <Row key={l._id} l={l} note={<p className="text-xs font-semibold text-red-700">{l.type === "rent" ? "Rented" : "Sold"}</p>}>
                <button onClick={() => setStatus(l._id, "available")} className="btn-ghost">Make available again</button>
              </Row>)))}
        </div>
      </section>
    </div>
  );
};
