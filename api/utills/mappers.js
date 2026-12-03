// Database columns are snake_case; the React client uses the same camelCase fields and _id as before.
export const toUser = (u) => ({
  _id: u.id,
  username: u.username,
  email: u.email,
  avatar: u.avatar,
  createdAt: u.created_at,
});

export const toListing = (l) => ({
  _id: l.id,
  name: l.name,
  description: l.description,
  address: l.address,
  regularPrice: Number(l.regular_price),
  discountPrice: Number(l.discount_price),
  bathrooms: l.bathrooms,
  bedrooms: l.bedrooms,
  furnished: l.furnished,
  parking: l.parking,
  type: l.type,
  offer: l.offer,
  status: l.status || "available",
  imageUrls: l.image_urls || [],
  userRef: l.user_ref,
  createdAt: l.created_at,
  updatedAt: l.updated_at,
});

export const fromListing = (b) => ({
  name: b.name,
  description: b.description,
  address: b.address,
  regular_price: Number(b.regularPrice),
  discount_price: Number(b.discountPrice),
  bathrooms: Number(b.bathrooms),
  bedrooms: Number(b.bedrooms),
  furnished: Boolean(b.furnished),
  parking: Boolean(b.parking),
  type: b.type,
  offer: Boolean(b.offer),
  image_urls: b.imageUrls,
});

export const listingError = (b) => {
  if (!b.name || !b.description || !b.address) return "Name, description and address are required";
  if (!["sale", "rent"].includes(b.type)) return "Type must be sale or rent";
  if (!Array.isArray(b.imageUrls) || b.imageUrls.length < 1 || b.imageUrls.length > 6) return "Add 1 to 6 images";
  if (Number(b.discountPrice) > Number(b.regularPrice)) return "Discount price must be lower than regular price";
  return null;
};

export const toBooking = (b) => ({
  _id: b.id,
  listingId: b.listing_id,
  userId: b.user_id,
  message: b.message,
  status: b.status,
  createdAt: b.created_at,
  listing: b.listings ? (b.listings.regular_price !== undefined ? toListing(b.listings) : { _id: b.listings.id, name: b.listings.name }) : undefined,
  user: b.users ? { username: b.users.username, email: b.users.email, avatar: b.users.avatar } : undefined,
});
