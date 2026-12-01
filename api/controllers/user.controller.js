import bcryptjs from "bcryptjs";
import { supabase } from "../supabase.js";
import { errorHandler } from "../utills/error.js";
import { toUser, toListing } from "../utills/mappers.js";

export const test = (req, res) => res.json({ message: "API is working" });

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) return next(errorHandler(401, "You can only update your Account"));
  const { username, email, password, avatar } = req.body;
  const changes = {};
  if (username) changes.username = username.trim();
  if (email) changes.email = email.toLowerCase();
  if (password) changes.password = bcryptjs.hashSync(password, 10);
  if (avatar) changes.avatar = avatar;
  const { data, error } = await supabase.from("users").update(changes).eq("id", req.params.id).select().single();
  if (error) {
    if (error.code === "23505") return next(errorHandler(409, "Username or email is already taken"));
    return next(error);
  }
  res.status(200).json(toUser(data));
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) return next(errorHandler(401, "You can only delete your own Account"));
  const { error } = await supabase.from("users").delete().eq("id", req.params.id); // listings are removed by ON DELETE CASCADE
  if (error) return next(error);
  res.clearCookie("access_token");
  res.status(200).json("User has been deleted");
};

export const getUserListings = async (req, res, next) => {
  if (req.user.id !== req.params.id) return next(errorHandler(401, "You can only view your own Listing"));
  const { data, error } = await supabase
    .from("listings").select("*").eq("user_ref", req.params.id).order("created_at", { ascending: false });
  if (error) return next(error);
  res.status(200).json(data.map(toListing));
};

export const getUser = async (req, res, next) => {
  const { data, error } = await supabase.from("users").select("*").eq("id", req.params.id).maybeSingle();
  if (error) return next(error);
  if (!data) return next(errorHandler(404, "User not found!"));
  res.status(200).json(toUser(data));
};
