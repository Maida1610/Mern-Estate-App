// Upload one image to Cloudinary (unsigned preset) and return its URL
export async function uploadImage(file) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error("Photo upload is not set up yet (Cloudinary keys missing in client/.env)");
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", preset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: data });
  const result = await res.json();
  if (!result.secure_url) throw new Error("Photo upload failed");
  return result.secure_url;
}
