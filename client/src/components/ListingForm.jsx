import { useState } from "react";
import { useNavigate } from "react-router-dom";

const empty = {
  name: "", description: "", address: "", type: "sale", parking: false, furnished: false, offer: false,
  bedrooms: 1, bathrooms: 1, regularPrice: 50, discountPrice: 50, imageUrls: [],
};

// One form for both "create" and "update" listing
export default function ListingForm({ title, submitLabel, endpoint, initial }) {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const [formData, setFormData] = useState({ ...empty, ...initial });
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (patch) => setFormData((p) => ({ ...p, ...patch }));
  const onChange = (e) => {
    const { id, value, type, checked } = e.target;
    set({ [id]: type === "checkbox" ? checked : value });
  };

  const storeImage = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
    data.append("folder", "listings");
    const res = await fetch(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: data });
    const result = await res.json();
    if (!result.secure_url) throw new Error("upload failed");
    return result.secure_url;
  };

  const uploadImages = async () => {
    if (files.length === 0 || files.length + formData.imageUrls.length > 6) return setImageError("Choose 1 to 6 images in total");
    setUploading(true); setImageError("");
    try {
      const urls = await Promise.all(files.map(storeImage));
      set({ imageUrls: formData.imageUrls.concat(urls) });
      setFiles([]);
    } catch { setImageError("Image upload failed. Check your Cloudinary settings."); }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (formData.imageUrls.length < 1) return setError("Upload at least one image");
    if (+formData.discountPrice > +formData.regularPrice) return setError("Discount price must be lower than regular price");
    try {
      setLoading(true); setError("");
      const res = await fetch(`${API}${endpoint}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok || data.success === false) return setError(data.message || "Something went wrong");
      navigate(`/listing/${data._id}`);
    } catch (err) { setLoading(false); setError(err.message); }
  };

  const field = (id, label, props = {}) => (
    <div><label className="label" htmlFor={id}>{label}</label><input id={id} className="input" value={formData[id]} onChange={onChange} required {...props} /></div>
  );
  const check = (id, label, checked, onC) => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" id={id} checked={checked} onChange={onC} /> {label}</label>
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">{title}</h1>
      <form onSubmit={submit} className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card space-y-4 p-6">
          {field("name", "Property name", { minLength: 10, maxLength: 62, placeholder: "3 bed house in DHA Phase 5" })}
          <div><label className="label" htmlFor="description">Description</label><textarea id="description" rows={4} className="input" value={formData.description} onChange={onChange} required /></div>
          {field("address", "Address", { placeholder: "Street, area, Lahore" })}
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {check("sale", "For sale", formData.type === "sale", () => set({ type: "sale" }))}
            {check("rent", "For rent", formData.type === "rent", () => set({ type: "rent" }))}
            {check("parking", "Parking", formData.parking, onChange)}
            {check("furnished", "Furnished", formData.furnished, onChange)}
            {check("offer", "Offer", formData.offer, onChange)}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {field("bedrooms", "Bedrooms", { type: "number", min: 1, max: 10 })}
            {field("bathrooms", "Bathrooms", { type: "number", min: 1, max: 10 })}
            {field("regularPrice", formData.type === "rent" ? "Rent (PKR / month)" : "Price (PKR)", { type: "number", min: 50 })}
            {formData.offer && field("discountPrice", "Discounted price (PKR)", { type: "number", min: 50 })}
          </div>
        </div>
        <div className="card h-fit space-y-4 p-6">
          <p className="font-semibold">Photos <span className="text-sm font-normal text-muted">(first image is the cover, max 6)</span></p>
          <div className="flex gap-3">
            <input type="file" accept="image/*" multiple aria-label="Choose images" onChange={(e) => setFiles(Array.from(e.target.files))} className="input" />
            <button type="button" onClick={uploadImages} disabled={uploading} className="btn-ghost">{uploading ? "Uploading..." : "Upload"}</button>
          </div>
          {imageError && <p className="text-sm text-red-700">{imageError}</p>}
          <div className="grid grid-cols-3 gap-3">
            {formData.imageUrls.map((url, i) => (
              <div key={url} className="relative">
                <img src={url} alt="" className="aspect-square w-full rounded-lg object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => set({ imageUrls: formData.imageUrls.filter((_, k) => k !== i) })} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-xs text-red-700 shadow">✕</button>
              </div>
            ))}
          </div>
          {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <button className="btn-primary w-full" disabled={loading || uploading}>{loading ? "Saving..." : submitLabel}</button>
        </div>
      </form>
    </main>
  );
}
