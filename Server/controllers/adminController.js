import User from '../models/User.js';
import Temple from '../models/Temple.js';
import DarshanSlot from '../models/DarshanSlot.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import TempleEvent from '../models/TempleEvent.js';
import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';
import logAudit from '../utils/auditHelper.js';

export const getAnalytics = async (req, res, next) => {
  try {
    const isOrganizer = req.user.role === 'organizer';
    const orgFilter = isOrganizer ? { organizer: req.user._id } : {};

    const [
      totalUsers,
      totalOrganizers,
      totalTemples,
      totalSlots,
      totalEvents,
      totalReviews,
      bookingSummaryAgg,
      bookingsByTempleAgg,
      dailyTrendAgg,
      ticketMixAgg,
      crowdDistAgg,
      donationCausesAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'organizer' }),
      Temple.countDocuments(orgFilter),
      DarshanSlot.countDocuments(orgFilter),
      TempleEvent.countDocuments({}),
      Review.countDocuments({}),
      Booking.aggregate([
        { $match: orgFilter },
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            activeBookings: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, 1, 0] },
            },
            cancelledBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] },
            },
            totalDevotees: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$devoteeCount', 0] },
            },
            ticketRevenue: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$ticketSubtotal', 0] },
            },
            totalDonations: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$donationAmount', 0] },
            },
            grossRevenue: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$totalAmount', 0] },
            },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { ...orgFilter, status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: '$temple',
            bookings: { $sum: 1 },
            devotees: { $sum: '$devoteeCount' },
            ticketRevenue: { $sum: '$ticketSubtotal' },
            donations: { $sum: '$donationAmount' },
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
        {
          $lookup: {
            from: 'temples',
            localField: '_id',
            foreignField: '_id',
            as: 'templeInfo',
          },
        },
        { $unwind: '$templeInfo' },
        {
          $project: {
            templeName: '$templeInfo.name',
            city: '$templeInfo.city',
            crowdLevel: '$templeInfo.crowdLevel',
            bookings: 1,
            devotees: 1,
            ticketRevenue: 1,
            donations: 1,
            totalRevenue: 1,
          },
        },
        { $sort: { bookings: -1 } },
      ]),
      Booking.aggregate([
        { $match: { ...orgFilter, status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: '$bookingDate',
            bookings: { $sum: 1 },
            devotees: { $sum: '$devoteeCount' },
            revenue: { $sum: '$totalAmount' },
            donations: { $sum: '$donationAmount' },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            date: '$_id',
            bookings: 1,
            devotees: 1,
            revenue: 1,
            donations: 1,
            _id: 0,
          },
        },
      ]),
      Booking.aggregate([
        { $match: { ...orgFilter, status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: '$ticketType',
            count: { $sum: 1 },
            revenue: { $sum: '$ticketSubtotal' },
          },
        },
        { $project: { name: '$_id', value: '$count', revenue: 1, _id: 0 } },
      ]),
      Temple.aggregate([
        { $match: orgFilter },
        { $group: { _id: '$crowdLevel', count: { $sum: 1 } } },
        { $project: { level: '$_id', count: 1, _id: 0 } },
      ]),
      Booking.aggregate([
        { $match: { ...orgFilter, status: { $ne: 'Cancelled' }, donationAmount: { $gt: 0 } } },
        {
          $group: {
            _id: '$donationCause',
            amount: { $sum: '$donationAmount' },
            contributors: { $sum: 1 },
          },
        },
        { $project: { cause: '$_id', amount: 1, contributors: 1, _id: 0 } },
        { $sort: { amount: -1 } },
      ]),
    ]);

    const summary = bookingSummaryAgg[0] || {
      totalBookings: 0,
      activeBookings: 0,
      cancelledBookings: 0,
      totalDevotees: 0,
      ticketRevenue: 0,
      totalDonations: 0,
      grossRevenue: 0,
    };

    res.json({
      success: true,
      scope: isOrganizer ? 'organizer' : 'platform',
      summary: {
        totalUsers,
        totalOrganizers,
        totalTemples,
        totalSlots,
        totalEvents,
        totalReviews,
        ...summary,
      },
      bookingsByTemple: bookingsByTempleAgg,
      dailyTrend: dailyTrendAgg,
      ticketMix: ticketMixAgg,
      crowdDistribution: crowdDistAgg,
      donationCauses: donationCausesAgg,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && req.query.role !== 'all') filter.role = req.query.role;
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { status, role } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (String(user._id) === String(req.user._id) && status === 'suspended') {
      res.status(400);
      throw new Error('Administrators cannot suspend their own active account');
    }

    if (status && ['active', 'pending', 'suspended'].includes(status)) {
      user.status = status;
    }
    if (role && ['user', 'organizer', 'admin'].includes(role)) {
      user.role = role;
    }

    await user.save();

    await logAudit({
      req,
      action: 'USER_STATUS_UPDATED',
      targetType: 'User',
      targetId: user._id,
      details: `Updated ${user.email} -> role: ${user.role}, status: ${user.status}`,
    });

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (String(user._id) === String(req.user._id)) {
      res.status(400);
      throw new Error('You cannot delete your own administrator account');
    }

    await user.deleteOne();

    await logAudit({
      req,
      action: 'USER_DELETED',
      targetType: 'User',
      targetId: user._id,
      details: `Deleted account ${user.email} (${user.role})`,
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(80).lean();
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    next(err);
  }
};

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [{ recipient: req.user._id }, { recipient: null }],
    })
      .populate('temple', 'name city')
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();

    res.json({ success: true, count: notifications.length, notifications });
  } catch (err) {
    next(err);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      res.status(404);
      throw new Error('Notification not found');
    }
    notification.isRead = true;
    await notification.save();
    res.json({ success: true, notification });
  } catch (err) {
    next(err);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { $or: [{ recipient: req.user._id }, { recipient: null }], isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};
