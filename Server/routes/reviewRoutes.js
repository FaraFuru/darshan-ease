import express from 'express';
import { getTempleReviews, createReview, deleteReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getTempleReviews);
router.post('/', protect, createReview);
router.delete('/:id', protect, deleteReview);

export default router;
