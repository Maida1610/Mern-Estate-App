import { supabase } from "../supabase.js";
import { errorHandler } from "../utills/error.js";
import { toBooking } from "../utills/mappers.js";

// A signed-in user books a property
export const createBooking = async (req, res, next) => {
  const { listingId, message } = req.body;
  if (!listingId) return next(errorHandler(400, "listingId is required"));
  const { data: listing, error: findError } = await supabase.from("listings").select("id, user_ref, status").eq("id", listingId).maybeSingle();
  if (findError) return next(findError);
  if (!listing) return next(errorHandler(404, "Listing not Found"));
  if (listing.user_ref === req.user.id) return next(errorHandler(400, "You cannot book your own property"));
  if (listing.status === "sold") return next(errorHandler(400, "This property is no longer available"));

  const { data, error } = await supabase
    .from("bookings")
    .insert({ listing_id: listingId, user_id: req.user.id, message: message ? String(message).slice(0, 500) : null })
    .select().single();
  if (error) {
    if (error.code === "23505") return next(errorHandler(409, "You have already booked this property"));
    return next(error);
  }
  res.status(201).json(toBooking(data));
};

// Properties I booked
export const myBookings = async (req, res, next) => {
  const { data, error } = await supabase
    .from("bookings").select("*, listings(*)")
    .eq("user_id", req.user.id).eq("status", "active").order("created_at", { ascending: false });
  if (error) return next(error);
  res.status(200).json(data.map(toBooking));
};

// People who booked my properties
export const receivedBookings = async (req, res, next) => {
  const { data: mine, error: e1 } = await supabase.from("listings").select("id").eq("user_ref", req.user.id);
  if (e1) return next(e1);
  if (!mine.length) return res.status(200).json([]);
  const { data, error } = await supabase
    .from("bookings").select("*, listings(id, name), users(username, email, avatar)")
    .in("listing_id", mine.map((l) => l.id)).eq("status", "active").order("created_at", { ascending: false });
  if (error) return next(error);
  res.status(200).json(data.map(toBooking));
};

export const cancelBooking = async (req, res, next) => {
  const { data: booking, error: e1 } = await supabase.from("bookings").select("*").eq("id", req.params.id).maybeSingle();
  if (e1) return next(e1);
  if (!booking) return next(errorHandler(404, "Booking not found"));
  if (booking.user_id !== req.user.id) return next(errorHandler(401, "You can only cancel your own booking"));
  const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", req.params.id);
  if (error) return next(error);
  res.status(200).json("Booking cancelled");
};
