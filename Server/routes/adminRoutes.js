import express from 'express';
import {
  getAnalytics,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAuditLogs,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/analytics', protect, authorize('organizer', 'admin'), getAnalytics);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.patch('/users/:id', protect, authorize('admin'), updateUserStatus);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read-all', protect, markAllNotificationsRead);
router.patch('/notifications/:id/read', protect, markNotificationRead);

export default router;
