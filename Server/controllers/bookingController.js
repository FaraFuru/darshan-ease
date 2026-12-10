import crypto from 'node:crypto';
import Booking from '../models/Booking.js';
import DarshanSlot from '../models/DarshanSlot.js';
import Temple from '../models/Temple.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import logAudit from '../utils/auditHelper.js';

const generateBookingCode = () => {
  const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getFullYear();
  return `DE-${year}-${randomHex}`;
};

export const createBooking = async (req, res, next) => {
  try {
    const {
      slotId,
      ticketType = 'Normal',
      devoteeCount = 1,
      devoteeNames = [],
      donationAmount = 0,
      donationCause = 'None',
      useLoyaltyPoints = false,
      paymentMethod = 'UPI',
      specialAssistance = false,
    } = req.body;

    const qty = Math.min(10, Math.max(1, parseInt(devoteeCount, 10) || 1));
    const safeTicketType = ticketType === 'VIP' ? 'VIP' : 'Normal';
    const safeDonation = Math.max(0, Number(donationAmount) || 0);

    if (!slotId) {
      res.status(400);
      throw new Error('Please select a darshan slot');
    }

    // Duplicate active booking guard (HTTP 409)
    const duplicate = await Booking.findOne({
      user: req.user._id,
      slot: slotId,
      status: { $in: ['Confirmed', 'Checked-In'] },
    });
    if (duplicate) {
      res.status(409);
      throw new Error(
        `You already have an active booking (${duplicate.bookingCode}) for this exact darshan slot.`
      );
    }

    // Atomic seat availability lock
    const slot = await DarshanSlot.findOneAndUpdate(
      { _id: slotId, status: 'Active', availableSeats: { $gte: qty } },
      { $inc: { availableSeats: -qty } },
      { new: true }
    );

    if (!slot) {
      res.status(400);
      throw new Error('Selected darshan slot is unavailable or does not have enough seats remaining');
    }

    if (slot.availableSeats === 0) {
      slot.status = 'Full';
      await slot.save();
    }

    const temple = await Temple.findById(slot.temple);
    if (!temple) {
      // Rollback seat decrement
      await DarshanSlot.findByIdAndUpdate(slot._id, {
        $inc: { availableSeats: qty },
        $set: { status: 'Active' },
      });
      res.status(404);
      throw new Error('Temple associated with this slot was not found');
    }

    // Authoritative server-side pricing
    const unitPrice = safeTicketType === 'VIP' ? slot.vipPrice : slot.normalPrice;
    const ticketSubtotal = unitPrice * qty;

    // Loyalty discount (up to Rs 50 if user has >= 100 points and opts in)
    let discountAmount = 0;
    const currentUser = await User.findById(req.user._id);
    if (useLoyaltyPoints && currentUser && currentUser.loyaltyPoints >= 100 && ticketSubtotal > 0) {
      discountAmount = Math.min(50, Math.round(ticketSubtotal * 0.25));
      currentUser.loyaltyPoints -= 100;
    }

    // Earn 25 loyalty points per confirmed booking
    if (currentUser) {
      currentUser.loyaltyPoints += 25;
      await currentUser.save();
    }

    const totalAmount = Math.max(0, ticketSubtotal - discountAmount + safeDonation);

    // Sequential Virtual Queue Token for this slot
    const existingCount = await Booking.countDocuments({ slot: slot._id });
    const queuePrefix = safeTicketType === 'VIP' ? 'VQ' : 'Q';
    const queueToken = `${queuePrefix}-${String(101 + existingCount).padStart(3, '0')}`;

    const sanitizedNames = Array.isArray(devoteeNames)
      ? devoteeNames.map((n) => String(n).trim()).filter(Boolean)
      : typeof devoteeNames === 'string' && devoteeNames.trim()
      ? devoteeNames.split(',').map((n) => n.trim()).filter(Boolean)
      : [req.user.name];

    const booking = await Booking.create({
      bookingCode: generateBookingCode(),
      user: req.user._id,
      temple: temple._id,
      slot: slot._id,
      organizer: temple.organizer,
      ticketType: safeTicketType,
      devoteeCount: qty,
      devoteeNames: sanitizedNames.length ? sanitizedNames : [req.user.name],
      unitPrice,
      ticketSubtotal,
      donationAmount: safeDonation,
      donationCause: safeDonation > 0 ? donationCause || 'Annadanam (Free Meals)' : 'None',
      discountAmount,
      totalAmount,
      queueToken,
      queueStatus: 'Scheduled',
      status: 'Confirmed',
      paymentMethod,
      paymentStatus: 'Paid',
      specialAssistance: Boolean(specialAssistance),
      bookingDate: slot.date,
    });

    await Notification.create({
      recipient: req.user._id,
      temple: temple._id,
      type: 'Booking',
      title: `Darshan Confirmed: ${temple.name}`,
      message: `Pass ${booking.bookingCode} | Queue Token ${queueToken} for ${slot.title} (${slot.date}, ${slot.startTime}).`,
    });

    await logAudit({
      req,
      action: 'BOOKING_CREATED',
      targetType: 'Booking',
      targetId: booking._id,
      details: `${booking.bookingCode} | ${qty}x ${safeTicketType} | Total Rs.${totalAmount} (Donation Rs.${safeDonation})`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('temple', 'name city state location imageUrl openTime closeTime')
      .populate('slot', 'title poojaType date startTime endTime normalPrice vipPrice')
      .populate('user', 'name email phone');

    res.status(201).json({ success: true, booking: populated });
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('temple', 'name city state location imageUrl crowdLevel baseWaitMinutes')
      .populate('slot', 'title poojaType date startTime endTime normalPrice vipPrice')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('temple', 'name city state location imageUrl openTime closeTime dressCode')
      .populate('slot', 'title poojaType date startTime endTime normalPrice vipPrice')
      .populate('user', 'name email phone');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = String(booking.user._id) === String(req.user._id);
    const isOrg = String(booking.organizer) === String(req.user._id);
    if (!isOwner && !isOrg && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Forbidden: you do not have access to this booking');
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = String(booking.user) === String(req.user._id);
    const isOrg = String(booking.organizer) === String(req.user._id);
    if (!isOwner && !isOrg && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Forbidden: not authorized to cancel this booking');
    }

    if (booking.status === 'Cancelled') {
      res.status(400);
      throw new Error('Booking is already cancelled');
    }

    if (booking.status === 'Completed') {
      res.status(400);
      throw new Error('Completed darshan bookings cannot be cancelled');
    }

    booking.status = 'Cancelled';
    booking.queueStatus = 'Cancelled';
    booking.paymentStatus = 'Refunded';
    await booking.save();

    // Atomic seat restoration on DarshanSlot
    await DarshanSlot.findByIdAndUpdate(booking.slot, {
      $inc: { availableSeats: booking.devoteeCount },
      $set: { status: 'Active' },
    });

    await Notification.create({
      recipient: booking.user,
      temple: booking.temple,
      type: 'Booking',
      title: `Booking Cancelled (${booking.bookingCode})`,
      message: `${booking.devoteeCount} seat(s) released back to the temple pool and refund initiated.`,
    });

    await logAudit({
      req,
      action: 'BOOKING_CANCELLED',
      targetType: 'Booking',
      targetId: booking._id,
      details: `Cancelled ${booking.bookingCode}; restored ${booking.devoteeCount} seats`,
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

export const rescheduleBooking = async (req, res, next) => {
  try {
    const { newSlotId } = req.body;
    if (!newSlotId) {
      res.status(400);
      throw new Error('Please provide a target newSlotId for rescheduling');
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (String(booking.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Forbidden: you can only reschedule your own bookings');
    }

    if (booking.status !== 'Confirmed') {
      res.status(400);
      throw new Error('Only Confirmed bookings can be rescheduled');
    }

    if (String(booking.slot) === String(newSlotId)) {
      res.status(400);
      throw new Error('Selected slot is already your current darshan slot');
    }

    // Reserve seats on new slot atomically first
    const newSlot = await DarshanSlot.findOneAndUpdate(
      { _id: newSlotId, temple: booking.temple, status: 'Active', availableSeats: { $gte: booking.devoteeCount } },
      { $inc: { availableSeats: -booking.devoteeCount } },
      { new: true }
    );

    if (!newSlot) {
      res.status(400);
      throw new Error('Target slot is unavailable, belongs to a different temple, or lacks enough seats');
    }

    // Release seats on old slot
    await DarshanSlot.findByIdAndUpdate(booking.slot, {
      $inc: { availableSeats: booking.devoteeCount },
      $set: { status: 'Active' },
    });

    booking.slot = newSlot._id;
    booking.bookingDate = newSlot.date;
    booking.rescheduledCount = (booking.rescheduledCount || 0) + 1;
    await booking.save();

    await Notification.create({
      recipient: booking.user,
      temple: booking.temple,
      type: 'QueueUpdate',
      title: `Booking Rescheduled (${booking.bookingCode})`,
      message: `Moved to ${newSlot.title} on ${newSlot.date} (${newSlot.startTime} - ${newSlot.endTime}).`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('temple', 'name city state location imageUrl')
      .populate('slot', 'title poojaType date startTime endTime normalPrice vipPrice');

    res.json({ success: true, booking: populated });
  } catch (err) {
    next(err);
  }
};

export const getOrganizerBookings = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { organizer: req.user._id };
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('temple', 'name city state')
      .populate('slot', 'title poojaType date startTime endTime')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

export const updateBookingQueueStatus = async (req, res, next) => {
  try {
    const { queueStatus, status } = req.body;
    const booking = await Booking.findById(req.params.id).populate('temple', 'name');
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (req.user.role !== 'admin' && String(booking.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: only the temple organizer or admin can update queue status');
    }

    if (queueStatus) booking.queueStatus = queueStatus;
    if (status) booking.status = status;

    // Synchronize status with queue milestones
    if (queueStatus === 'Checked-In') booking.status = 'Checked-In';
    if (queueStatus === 'Completed') booking.status = 'Completed';

    await booking.save();

    await Notification.create({
      recipient: booking.user,
      temple: booking.temple?._id || booking.temple,
      type: 'QueueUpdate',
      title: `Queue Update: Token ${booking.queueToken}`,
      message: `Your darshan status at ${booking.temple?.name || 'Temple'} is now "${booking.queueStatus}".`,
    });

    await logAudit({
      req,
      action: 'QUEUE_STATUS_UPDATED',
      targetType: 'Booking',
      targetId: booking._id,
      details: `${booking.bookingCode} (${booking.queueToken}) moved to ${booking.queueStatus}`,
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

export const verifyBookingCode = async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const booking = await Booking.findOne({ bookingCode: code })
      .populate('user', 'name email phone')
      .populate('temple', 'name city state')
      .populate('slot', 'title poojaType date startTime endTime');

    if (!booking) {
      res.status(404);
      throw new Error(`No Darshan E-Pass found matching code "${code}"`);
    }

    if (req.user.role !== 'admin' && String(booking.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: this pass belongs to another temple');
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};
