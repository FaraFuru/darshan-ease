import Temple from '../models/Temple.js';
import DarshanSlot from '../models/DarshanSlot.js';
import TempleEvent from '../models/TempleEvent.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import { computeTempleSmartInsights } from '../utils/crowdEngine.js';
import logAudit from '../utils/auditHelper.js';

export const getTemples = async (req, res, next) => {
  try {
    const { search, state, deity, crowdLevel, sort } = req.query;
    const filter = {};

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { city: regex },
        { state: regex },
        { deity: regex },
        { location: regex },
      ];
    }
    if (state && state !== 'All') filter.state = state;
    if (deity && deity !== 'All') filter.deity = new RegExp(deity, 'i');
    if (crowdLevel && crowdLevel !== 'All') filter.crowdLevel = crowdLevel;

    let sortSpec = { ratingAvg: -1, createdAt: -1 };
    if (sort === 'wait_asc') sortSpec = { baseWaitMinutes: 1 };
    if (sort === 'name_asc') sortSpec = { name: 1 };

    const temples = await Temple.find(filter)
      .populate('organizer', 'name email phone')
      .sort(sortSpec)
      .lean();

    // Attach active slot summary counts for real-time availability badges
    const templeIds = temples.map((t) => t._id);
    const slotStats = await DarshanSlot.aggregate([
      { $match: { temple: { $in: templeIds }, status: 'Active' } },
      {
        $group: {
          _id: '$temple',
          activeSlotsCount: { $sum: 1 },
          totalAvailableSeats: { $sum: '$availableSeats' },
          minPrice: { $min: '$normalPrice' },
        },
      },
    ]);

    const statMap = new Map(slotStats.map((s) => [String(s._id), s]));
    const enriched = temples.map((t) => {
      const st = statMap.get(String(t._id));
      return {
        ...t,
        activeSlotsCount: st?.activeSlotsCount || 0,
        totalAvailableSeats: st?.totalAvailableSeats || 0,
        startingPrice: st?.minPrice ?? 0,
      };
    });

    res.json({ success: true, count: enriched.length, temples: enriched });
  } catch (err) {
    next(err);
  }
};

export const getTempleById = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id).populate('organizer', 'name email phone');
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const [slots, events, reviews] = await Promise.all([
      DarshanSlot.find({ temple: temple._id }).sort({ date: 1, startTime: 1 }).lean(),
      TempleEvent.find({ temple: temple._id }).sort({ eventDate: 1 }).lean(),
      Review.find({ temple: temple._id })
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

    const smartInsights = computeTempleSmartInsights({ temple, slots, events });

    res.json({
      success: true,
      temple,
      slots,
      events,
      reviews,
      smartInsights,
    });
  } catch (err) {
    next(err);
  }
};

export const getTempleSmartInsights = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id).lean();
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const [slots, events] = await Promise.all([
      DarshanSlot.find({ temple: temple._id }).lean(),
      TempleEvent.find({ temple: temple._id }).lean(),
    ]);

    const insights = computeTempleSmartInsights({ temple, slots, events });
    res.json({ success: true, insights });
  } catch (err) {
    next(err);
  }
};

export const getMyTemples = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { organizer: req.user._id };
    const temples = await Temple.find(filter).populate('organizer', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, count: temples.length, temples });
  } catch (err) {
    next(err);
  }
};

export const createTemple = async (req, res, next) => {
  try {
    const {
      name,
      deity,
      location,
      city,
      state,
      description,
      openTime,
      closeTime,
      imageUrl,
      facilities,
      dressCode,
      crowdLevel,
      baseWaitMinutes,
      organizerId,
    } = req.body;

    if (!name || !deity || !location || !city || !state || !description) {
      res.status(400);
      throw new Error('Name, deity, location, city, state, and description are required');
    }

    const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;
    const finalImage =
      uploadedImage ||
      imageUrl ||
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80';

    const parsedFacilities = Array.isArray(facilities)
      ? facilities
      : typeof facilities === 'string' && facilities.trim()
      ? facilities.split(',').map((f) => f.trim()).filter(Boolean)
      : ['Prasadam Counter', 'Wheelchair Access', 'Cloakroom', 'Drinking Water'];

    const temple = await Temple.create({
      name: name.trim(),
      deity: deity.trim(),
      location: location.trim(),
      city: city.trim(),
      state: state.trim(),
      description: description.trim(),
      openTime: openTime || '06:00 AM',
      closeTime: closeTime || '09:00 PM',
      imageUrl: finalImage,
      organizer: req.user.role === 'admin' && organizerId ? organizerId : req.user._id,
      facilities: parsedFacilities,
      dressCode: dressCode || 'Traditional or modest attire recommended',
      crowdLevel: crowdLevel || 'Moderate',
      baseWaitMinutes: Number(baseWaitMinutes) || 25,
    });

    await logAudit({
      req,
      action: 'TEMPLE_CREATED',
      targetType: 'Temple',
      targetId: temple._id,
      details: `Created temple "${temple.name}" (${temple.city}, ${temple.state})`,
    });

    res.status(201).json({ success: true, temple });
  } catch (err) {
    next(err);
  }
};

export const updateTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    if (req.user.role !== 'admin' && String(temple.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: you can only modify your own assigned temple');
    }

    const updatableFields = [
      'name',
      'deity',
      'location',
      'city',
      'state',
      'description',
      'openTime',
      'closeTime',
      'imageUrl',
      'dressCode',
      'crowdLevel',
      'baseWaitMinutes',
      'activeAlert',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        temple[field] = field === 'baseWaitMinutes' ? Number(req.body[field]) : req.body[field];
      }
    });

    if (req.body.facilities !== undefined) {
      temple.facilities = Array.isArray(req.body.facilities)
        ? req.body.facilities
        : String(req.body.facilities)
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean);
    }

    if (req.file) {
      temple.imageUrl = `/uploads/${req.file.filename}`;
    }

    const updated = await temple.save();

    await logAudit({
      req,
      action: 'TEMPLE_UPDATED',
      targetType: 'Temple',
      targetId: updated._id,
      details: `Updated temple "${updated.name}" (Crowd: ${updated.crowdLevel})`,
    });

    res.json({ success: true, temple: updated });
  } catch (err) {
    next(err);
  }
};

export const broadcastTempleAlert = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    if (req.user.role !== 'admin' && String(temple.organizer) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: only the temple organizer or admin can broadcast alerts');
    }

    const { title, message, crowdLevel, baseWaitMinutes } = req.body;
    if (!title || !message) {
      res.status(400);
      throw new Error('Alert title and message are required');
    }

    if (crowdLevel) temple.crowdLevel = crowdLevel;
    if (baseWaitMinutes) temple.baseWaitMinutes = Number(baseWaitMinutes);
    temple.activeAlert = `${title}: ${message}`;
    await temple.save();

    const notification = await Notification.create({
      recipient: null, // broadcast to all devotees
      temple: temple._id,
      type: 'CrowdAlert',
      title: `[${temple.name}] ${title}`,
      message,
    });

    await logAudit({
      req,
      action: 'CROWD_ALERT_BROADCAST',
      targetType: 'Temple',
      targetId: temple._id,
      details: `Broadcasted alert "${title}" (Crowd: ${temple.crowdLevel})`,
    });

    res.status(201).json({ success: true, notification, temple });
  } catch (err) {
    next(err);
  }
};

export const deleteTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    await DarshanSlot.deleteMany({ temple: temple._id });
    await TempleEvent.deleteMany({ temple: temple._id });
    await temple.deleteOne();

    await logAudit({
      req,
      action: 'TEMPLE_DELETED',
      targetType: 'Temple',
      targetId: temple._id,
      details: `Deleted temple "${temple.name}" and its associated slots`,
    });

    res.json({ success: true, message: 'Temple deleted successfully' });
  } catch (err) {
    next(err);
  }
};
