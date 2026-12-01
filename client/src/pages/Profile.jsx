import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  updateUserStart, updateUserSuccess, updateUserFailure,
  deleteUserFailure, deleteUserStart, deleteUserSuccess, signOutUserStart,
} from "../redux/user/userSlice.js";
import { pkr, shownPrice, FALLBACK_IMG } from "../utils/format";

export const Profile = () => {
  const dispatch = useDispatch();
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const fileRef = useRef(null);
  const [image, setImage] = useState(currentUser?.avatar || "");
  const [username, setUsername] = useState(currentUser?.username || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [password, setPassword] = useState("");
  const [uploadMsg, setUploadMsg] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [listingsError, setListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const API = import.meta.env.VITE_API_URL;
  const json = { "Content-Type": "application/json" };

  useEffect(() => { loadListings(); }, []);

  const handleFileUpload = async (file) => {
    if (!file) return;
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !preset) return setUploadMsg("Cloudinary settings are missing in .env");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", preset);
    try {
      const res = await axios.post(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, fd, {
        onUploadProgress: (p) => setUploadMsg(`Uploading ${Math.round((p.loaded * 100) / p.total)}%`),
      });
      setImage(res.data.secure_url);
      setUploadMsg("Photo uploaded. Press Save changes.");
    } catch { setUploadMsg("Image upload failed"); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdateSuccess(false);
    dispatch(updateUserStart());
    try {
      const res = await fetch(`${API}/api/user/update/${currentUser._id}`, {
        method: "POST", headers: json, credentials: "include",
        body: JSON.stringify({ username, email, password: password || undefined, avatar: image }),
      });
      const data = await res.json();
      if (data.success === false) return dispatch(updateUserFailure(data.message));
      dispatch(updateUserSuccess(data));
      setPassword("");
      setUpdateSuccess(true);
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

  async function loadListings() {
    try {
      setListingsError(false);
      const res = await fetch(`${API}/api/user/listings/${currentUser._id}`, { credentials: "include" });
      const data = await res.json();
      if (data.success === false) return setListingsError(true);
      setUserListings(data);
    } catch { setListingsError(true); }
  }

  const handleListingDelete = async (id) => {
    if (!confirm("Delete this listing?")) return;
    const res = await fetch(`${API}/api/listing/delete/${id}`, { method: "DELETE", credentials: "include" });
    const data = await res.json();
    if (data.success === false) return;
    setUserListings((prev) => prev.filter((l) => l._id !== id));
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[360px_1fr]">
      <section className="card h-fit p-6">
        <h1 className="text-xl font-bold">My profile</h1>
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <input type="file" ref={fileRef} hidden accept="image/*" onChange={(e) => handleFileUpload(e.target.files[0])} />
          <button type="button" onClick={() => fileRef.current.click()} className="self-center" aria-label="Change profile photo">
            <img className="h-24 w-24 rounded-full border border-line object-cover" src={image} alt="Profile" />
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
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">My listings</h2>
          <Link to="/create-listing" className="btn-primary">Post property</Link>
        </div>
        {listingsError && <p className="text-sm text-red-700">Could not load your listings.</p>}
        {!listingsError && userListings.length === 0 && <p className="card p-8 text-center text-muted">You have not posted any property yet.</p>}
        <div className="space-y-3">
          {userListings.map((l) => (
            <div key={l._id} className="card flex items-center gap-4 p-3">
              <Link to={`/listing/${l._id}`}><img className="h-16 w-24 rounded-md object-cover" src={l.imageUrls[0] || FALLBACK_IMG} alt={l.name} /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/listing/${l._id}`} className="block truncate font-semibold hover:underline">{l.name}</Link>
                <p className="text-sm text-muted">{pkr(shownPrice(l))}{l.type === "rent" && " / month"} · {l.type === "rent" ? "For rent" : "For sale"}</p>
              </div>
              <Link to={`/update-listing/${l._id}`} className="btn-ghost">Edit</Link>
              <button onClick={() => handleListingDelete(l._id)} className="btn-danger">Delete</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
