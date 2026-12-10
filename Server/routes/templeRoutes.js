import express from 'express';
import {
  getTemples,
  getTempleById,
  getTempleSmartInsights,
  getMyTemples,
  createTemple,
  updateTemple,
  broadcastTempleAlert,
  deleteTemple,
} from '../controllers/templeController.js';
import { protect, authorize, requireActiveOrganizer } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getTemples);
router.get('/mine', protect, authorize('organizer', 'admin'), getMyTemples);
router.get('/:id/smart-insights', getTempleSmartInsights);
router.get('/:id', getTempleById);

router.post(
  '/',
  protect,
  authorize('organizer', 'admin'),
  requireActiveOrganizer,
  upload.single('image'),
  createTemple
);
router.put(
  '/:id',
  protect,
  authorize('organizer', 'admin'),
  requireActiveOrganizer,
  upload.single('image'),
  updateTemple
);
router.post(
  '/:id/alert',
  protect,
  authorize('organizer', 'admin'),
  requireActiveOrganizer,
  broadcastTempleAlert
);
router.delete('/:id', protect, authorize('admin'), deleteTemple);

export default router;
