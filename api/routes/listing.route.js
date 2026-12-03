import express from 'express';
import { createListing, deleteListing, updateListing, getListing, getListings, setListingStatus } from '../controllers/listing.controller.js';
import { verifyToken } from '../utills/verifyUser.js';

const router = express.Router();

router.post('/create', verifyToken, createListing);
router.delete('/delete/:id', verifyToken, deleteListing);
router.post('/update/:id', verifyToken, updateListing);
router.post('/status/:id', verifyToken, setListingStatus);
router.get('/get/:id', getListing);
router.get('/get', getListings);

export default router;