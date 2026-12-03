import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "../supabase.js";
import { errorHandler } from "../utills/error.js";
import { toUser } from "../utills/mappers.js";

const isProd = process.env.NODE_ENV === "production" || !!process.env.VERCEL;
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax", // "none" lets a client on another domain send the cookie
};

const sendUser = (res, user, status = 200) => {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res
    .cookie("access_token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 })
    .status(status)
    .json(toUser(user));
};

const findByEmail = (email) =>
  supabase.from("users").select("*").eq("email", String(email).toLowerCase()).maybeSingle();

export const signup = async (req, res, next) => {
  const { username, email, password, avatar } = req.body;
  if (!username || !email || !password) return next(errorHandler(400, "All fields are required"));
  const { error } = await supabase.from("users").insert({
    username: username.trim(),
    email: email.toLowerCase(),
    password: bcryptjs.hashSync(password, 10),
    ...(avatar ? { avatar } : {}),
  });
  if (error) {
    if (error.code === "23505") return next(errorHandler(409, "Username or email is already taken"));
    return next(error);
  }
  res.status(201).json("User created Successfully");
};

export const signin = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(errorHandler(400, "Email and password are required"));
  const { data: user, error } = await findByEmail(email);
  if (error) return next(error);
  if (!user) return next(errorHandler(404, "User not Found"));
  if (!bcryptjs.compareSync(password, user.password)) return next(errorHandler(401, "Wrong Credentials"));
  sendUser(res, user);
};

export const google = async (req, res, next) => {
  const { name, email, photo } = req.body;
  if (!email) return next(errorHandler(400, "Email is required"));
  const { data: existing, error } = await findByEmail(email);
  if (error) return next(error);
  if (existing) return sendUser(res, existing);

  const generatedPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
  const { data: created, error: createError } = await supabase
    .from("users")
    .insert({
      username: (name || "user").split(" ").join("").toLowerCase() + Math.random().toString(36).slice(-3),
      email: email.toLowerCase(),
      password: bcryptjs.hashSync(generatedPassword, 10),
      ...(photo ? { avatar: photo } : {}),
    })
    .select()
    .single();
  if (createError) return next(createError);
  sendUser(res, created);
};

export const signOut = async (req, res) => {
  res.clearCookie("access_token", cookieOptions);
  res.status(200).json("User has been logged Out");
};
