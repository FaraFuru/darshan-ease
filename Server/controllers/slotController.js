import DarshanSlot from '../models/DarshanSlot.js';
import Temple from '../models/Temple.js';
import TempleEvent from '../models/TempleEvent.js';
import { computeTempleSmartInsights } from '../utils/crowdEngine.js';
import logAudit from '../utils/auditHelper.js';

export const getSlots = async (req, res, next) => {
  try {
    const { templeId, date, poojaType, seniorFriendly, mine } = req.query;
    const filter = {};

    if (templeId) filter.temple = templeId;
    if (date) filter.date = date;
    if (poojaType && poojaType !== 'All') filter.poojaType = poojaType;
    if (seniorFriendly === 'true') filter.seniorFriendly = true;
    if (mine === 'true' && req.user && req.user.role === 'organizer') {
      filter.organizer = req.user._id;
    }

    const slots = await DarshanSlot.find(filter)
      .populate('temple', 'name city state imageUrl crowdLevel baseWaitMinutes')
      .sort({ date: 1, startTime: 1 })
      .lean();

    res.json({ success: true, count: slots.length, slots });
  } catch (err) {
    next(err);
  }
};

export const getRecommendedSlots = async (req, res, next) => {
  try {
    const [temples, slots, events] = await Promise.all([
      Temple.find({}).lean(),
      DarshanSlot.find({ status: 'Active', availableSeats: { $gt: 0 } }).lean(),
      TempleEvent.find({}).lean(),
    ]);

    const recommendations = [];
    for (const temple of temples) {
      const tSlots = slots.filter((s) => String(s.temple) === String(temple._id));
      const tEvents = events.filter((e) => String(e.temple) === String(temple._id));
      const insights = computeTempleSmartInsights({ temple, slots: tSlots, events: tEvents });
      if (insights.recommendedSlots.length > 0) {
        const top = insights.recommendedSlots[0];
        recommendations.push({
          ...top,
          templeId: temple._id,
          templeName: temple.name,
          city: temple.city,
          state: temple.state,
          imageUrl: temple.imageUrl,
          templeCrowdLevel: insights.crowdLevel,
          crowdDensityIndex: insights.crowdDensityIndex,
        });
      }
    }

    recommendations.sort((a, b) => b.peacefulScore - a.peacefulScore);
    res.json({ success: true, count: recommendations.length, recommendations });
  } catch (err) {
    next(err);
  }
};

export const createSlot = async (req, res, next) => {
  try {
    const {
      templeId,
      title,
      poojaType,
      date,
      startTime,
      endTime,
      totalSeats,
      normalPrice,
      vipPrice,
      isSpecialSlot,
      seniorFriendly,
      description,
    } = req.body;

    if (!templeId || !title || !date || !startTime || !endTime) {
      res.status(400);
      throw new Error('Temple, title, date, startTime, and endTime are required');
    }

    const temple = await Temple.findById(templeId);
    if (!temple) {
      res.status(404);
      throw new Error('Selected temple does not exist');
    }

    if (req.user.role !== 'admin' && String(temple.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: you can only create darshan slots for your own temple');
    }

    const capacity = Math.max(1, Number(totalSeats) || 100);
    const slot = await DarshanSlot.create({
      temple: temple._id,
      organizer: temple.organizer,
      title: title.trim(),
      poojaType: poojaType || 'General',
      date,
      startTime,
      endTime,
      totalSeats: capacity,
      availableSeats: capacity,
      normalPrice: Math.max(0, Number(normalPrice) || 0),
      vipPrice: Math.max(0, Number(vipPrice) || 0),
      isSpecialSlot: Boolean(isSpecialSlot),
      seniorFriendly: seniorFriendly !== undefined ? Boolean(seniorFriendly) : true,
      description: description?.trim() || 'Guided temple darshan slot with QR queue pass.',
      status: 'Active',
    });

    await logAudit({
      req,
      action: 'SLOT_CREATED',
      targetType: 'DarshanSlot',
      targetId: slot._id,
      details: `Created slot "${slot.title}" for ${temple.name} on ${slot.date} (${capacity} seats)`,
    });

    res.status(201).json({ success: true, slot });
  } catch (err) {
    next(err);
  }
};

export const updateSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id);
    if (!slot) {
      res.status(404);
      throw new Error('Darshan slot not found');
    }

    if (req.user.role !== 'admin' && String(slot.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: you can only edit darshan slots for your own temple');
    }

    const fields = [
      'title',
      'poojaType',
      'date',
      'startTime',
      'endTime',
      'normalPrice',
      'vipPrice',
      'isSpecialSlot',
      'seniorFriendly',
      'description',
      'status',
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        slot[f] = ['normalPrice', 'vipPrice'].includes(f) ? Math.max(0, Number(req.body[f])) : req.body[f];
      }
    });

    if (req.body.totalSeats !== undefined) {
      const newTotal = Math.max(1, Number(req.body.totalSeats));
      const bookedSoFar = Math.max(0, slot.totalSeats - slot.availableSeats);
      slot.totalSeats = newTotal;
      slot.availableSeats = Math.max(0, newTotal - bookedSoFar);
      if (slot.availableSeats === 0 && slot.status === 'Active') slot.status = 'Full';
      if (slot.availableSeats > 0 && slot.status === 'Full') slot.status = 'Active';
    }

    const updated = await slot.save();

    await logAudit({
      req,
      action: 'SLOT_UPDATED',
      targetType: 'DarshanSlot',
      targetId: updated._id,
      details: `Updated slot "${updated.title}" (${updated.availableSeats}/${updated.totalSeats} seats, status: ${updated.status})`,
    });

    res.json({ success: true, slot: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id);
    if (!slot) {
      res.status(404);
      throw new Error('Darshan slot not found');
    }

    if (req.user.role !== 'admin' && String(slot.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: you can only delete darshan slots for your own temple');
    }

    await slot.deleteOne();

    await logAudit({
      req,
      action: 'SLOT_DELETED',
      targetType: 'DarshanSlot',
      targetId: slot._id,
      details: `Deleted slot "${slot.title}" (${slot.date})`,
    });

    res.json({ success: true, message: 'Darshan slot removed successfully' });
  } catch (err) {
    next(err);
  }
};
