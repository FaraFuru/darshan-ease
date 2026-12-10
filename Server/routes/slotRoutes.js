import express from 'express';
import {
  getSlots,
  getRecommendedSlots,
  createSlot,
  updateSlot,
  deleteSlot,
} from '../controllers/slotController.js';
import { protect, authorize, requireActiveOrganizer } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSlots);
router.get('/recommend', getRecommendedSlots);
router.get('/mine', protect, authorize('organizer', 'admin'), (req, res, next) => {
  req.query.mine = 'true';
  return getSlots(req, res, next);
});

router.post('/', protect, authorize('organizer', 'admin'), requireActiveOrganizer, createSlot);
router.put('/:id', protect, authorize('organizer', 'admin'), requireActiveOrganizer, updateSlot);
router.delete('/:id', protect, authorize('organizer', 'admin'), requireActiveOrganizer, deleteSlot);

export default router;
