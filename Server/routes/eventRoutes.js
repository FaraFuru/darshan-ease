import express from 'express';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js';
import { protect, authorize, requireActiveOrganizer } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getEvents);
router.post('/', protect, authorize('organizer', 'admin'), requireActiveOrganizer, createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), requireActiveOrganizer, updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);

export default router;
