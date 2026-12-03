import { supabase } from "../supabase.js";
import { errorHandler } from "../utills/error.js";
import { toListing, fromListing, listingError } from "../utills/mappers.js";

const findOwned = async (id, userId, action, next) => {
  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
  if (error) { next(error); return null; }
  if (!data) { next(errorHandler(404, "Listing not Found")); return null; }
  if (data.user_ref !== userId) { next(errorHandler(401, `You can only ${action} your own Listing`)); return null; }
  return data;
};

export const createListing = async (req, res, next) => {
  const problem = listingError(req.body);
  if (problem) return next(errorHandler(400, problem));
  const { data, error } = await supabase
    .from("listings")
    .insert({ ...fromListing(req.body), user_ref: req.user.id }) // owner always comes from the login token
    .select().single();
  if (error) return next(error);
  res.status(201).json(toListing(data));
};

export const deleteListing = async (req, res, next) => {
  if (!(await findOwned(req.params.id, req.user.id, "delete", next))) return;
  const { error } = await supabase.from("listings").delete().eq("id", req.params.id);
  if (error) return next(error);
  res.status(200).json("Listing has been Deleted");
};

export const updateListing = async (req, res, next) => {
  if (!(await findOwned(req.params.id, req.user.id, "update", next))) return;
  const problem = listingError(req.body);
  if (problem) return next(errorHandler(400, problem));
  const { data, error } = await supabase
    .from("listings").update(fromListing(req.body)).eq("id", req.params.id).select().single();
  if (error) return next(error);
  res.status(200).json(toListing(data));
};

export const setListingStatus = async (req, res, next) => {
  if (!(await findOwned(req.params.id, req.user.id, "update", next))) return;
  const status = req.body.status;
  if (!["available", "sold"].includes(status)) return next(errorHandler(400, "Status must be available or sold"));
  const { data, error } = await supabase.from("listings").update({ status }).eq("id", req.params.id).select().single();
  if (error) return next(error);
  res.status(200).json(toListing(data));
};

export const getListing = async (req, res, next) => {
  const { data, error } = await supabase.from("listings").select("*").eq("id", req.params.id).maybeSingle();
  if (error) return next(error);
  if (!data) return next(errorHandler(404, "Listing not Found"));
  res.status(200).json(toListing(data));
};

const SORTS = { createdAt: "created_at", created_at: "created_at", regularPrice: "regular_price", regular_price: "regular_price" };

export const getListings = async (req, res, next) => {
  const limit = Math.min(parseInt(req.query.limit) || 9, 50);
  const start = parseInt(req.query.startIndex) || 0;
  const { offer, furnished, parking, type } = req.query;
  const term = String(req.query.searchTerm || "").replace(/[%_,()]/g, " ").trim();

  let q = supabase.from("listings").select("*");
  if (term) q = q.ilike("name", `%${term}%`);
  if (offer === "true") q = q.eq("offer", true);
  if (furnished === "true") q = q.eq("furnished", true);
  if (parking === "true") q = q.eq("parking", true);
  if (type === "sale" || type === "rent") q = q.eq("type", type);
  q = q.order(SORTS[req.query.sort] || "created_at", { ascending: req.query.order === "asc" })
       .range(start, start + limit - 1);

  const { data, error } = await q;
  if (error) return next(error);
  res.status(200).json(data.map(toListing));
};
