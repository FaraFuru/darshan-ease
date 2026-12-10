import TempleEvent from '../models/TempleEvent.js';
import Temple from '../models/Temple.js';
import Notification from '../models/Notification.js';
import logAudit from '../utils/auditHelper.js';

export const getEvents = async (req, res, next) => {
  try {
    const filter = req.query.templeId ? { temple: req.query.templeId } : {};
    const events = await TempleEvent.find(filter)
      .populate('temple', 'name city state imageUrl')
      .sort({ eventDate: 1 })
      .lean();
    res.json({ success: true, count: events.length, events });
  } catch (err) {
    next(err);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const {
      templeId,
      title,
      eventDate,
      startTime,
      endTime,
      expectedCrowdMultiplier,
      description,
      status,
    } = req.body;

    if (!templeId || !title || !eventDate || !description) {
      res.status(400);
      throw new Error('Temple, title, eventDate, and description are required');
    }

    const temple = await Temple.findById(templeId);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    if (req.user.role !== 'admin' && String(temple.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: only the temple organizer or admin can schedule temple events');
    }

    const event = await TempleEvent.create({
      temple: temple._id,
      title: title.trim(),
      eventDate,
      startTime: startTime || '05:00 AM',
      endTime: endTime || '10:00 PM',
      expectedCrowdMultiplier: Number(expectedCrowdMultiplier) || 1.5,
      description: description.trim(),
      status: status || 'Upcoming',
      createdBy: req.user._id,
    });

    await Notification.create({
      recipient: null,
      temple: temple._id,
      type: 'Festival',
      title: `Festival Event: ${event.title} at ${temple.name}`,
      message: `Scheduled for ${event.eventDate} (${event.startTime} - ${event.endTime}). Pre-book slots early to avoid crowd surge.`,
    });

    await logAudit({
      req,
      action: 'EVENT_CREATED',
      targetType: 'TempleEvent',
      targetId: event._id,
      details: `Scheduled "${event.title}" at ${temple.name} on ${event.eventDate}`,
    });

    res.status(201).json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const event = await TempleEvent.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Temple event not found');
    }

    const fields = ['title', 'eventDate', 'startTime', 'endTime', 'expectedCrowdMultiplier', 'description', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        event[f] = f === 'expectedCrowdMultiplier' ? Number(req.body[f]) : req.body[f];
      }
    });

    const updated = await event.save();
    res.json({ success: true, event: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const event = await TempleEvent.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Temple event not found');
    }

    await event.deleteOne();

    await logAudit({
      req,
      action: 'EVENT_DELETED',
      targetType: 'TempleEvent',
      targetId: event._id,
      details: `Deleted festival event "${event.title}"`,
    });

    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};
