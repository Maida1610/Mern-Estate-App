import express from "express";
import { createBooking, myBookings, receivedBookings, cancelBooking } from "../controllers/booking.controller.js";
import { verifyToken } from "../utills/verifyUser.js";

const router = express.Router();

router.post("/create", verifyToken, createBooking);
router.get("/mine", verifyToken, myBookings);
router.get("/received", verifyToken, receivedBookings);
router.delete("/:id", verifyToken, cancelBooking);

export default router;
