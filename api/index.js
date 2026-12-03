import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import listingRouter from "./routes/listing.route.js";
import bookingRouter from "./routes/booking.route.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://mern-estate-app-puce.vercel.app",
      "https://mern-estate-app-jv7n.vercel.app",
      ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : []),
    ],
    credentials: true,
  }),
);

app.get("/", (req, res) => res.send("API is running..."));
app.use("/api/user", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/listing", listingRouter);
app.use("/api/booking", bookingRouter);

// Every error ends up here and the client always receives JSON
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode === 500) console.error(err);
  res.status(statusCode).json({
    success: false,
    statusCode,
    message: statusCode === 500 ? "Something went wrong on the server" : err.message,
  });
});

// Vercel runs the exported app; locally we start our own server.
if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

export default app;
