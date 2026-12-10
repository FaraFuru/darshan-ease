import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  rescheduleBooking,
  getOrganizerBookings,
  updateBookingQueueStatus,
  verifyBookingCode,
} from '../controllers/bookingController.js';
import { protect, authorize, requireActiveOrganizer } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/organizer', protect, authorize('organizer', 'admin'), getOrganizerBookings);
router.get('/verify/:code', protect, authorize('organizer', 'admin'), requireActiveOrganizer, verifyBookingCode);
router.get('/:id', protect, getBookingById);
router.patch('/:id/cancel', protect, cancelBooking);
router.patch('/:id/reschedule', protect, rescheduleBooking);
router.patch(
  '/:id/queue',
  protect,
  authorize('organizer', 'admin'),
  requireActiveOrganizer,
  updateBookingQueueStatus
);

export default router;
