import Review from '../models/Review.js';
import Temple from '../models/Temple.js';
import logAudit from '../utils/auditHelper.js';

const recomputeTempleRating = async (templeId) => {
  const stats = await Review.aggregate([
    { $match: { temple: templeId } },
    {
      $group: {
        _id: '$temple',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Temple.findByIdAndUpdate(templeId, {
      ratingAvg: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    });
  } else {
    await Temple.findByIdAndUpdate(templeId, { ratingAvg: 4.5, reviewCount: 0 });
  }
};

export const getTempleReviews = async (req, res, next) => {
  try {
    const filter = req.query.templeId ? { temple: req.query.templeId } : {};
    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .populate('temple', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { templeId, rating, crowdExperience, comment } = req.body;
    if (!templeId || !rating || !comment) {
      res.status(400);
      throw new Error('Temple, rating, and comment are required');
    }

    const temple = await Temple.findById(templeId);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const existing = await Review.findOne({ user: req.user._id, temple: templeId });
    if (existing) {
      res.status(409);
      throw new Error('You have already submitted feedback for this temple');
    }

    const review = await Review.create({
      user: req.user._id,
      temple: temple._id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      crowdExperience: Math.min(5, Math.max(1, Number(crowdExperience) || Number(rating))),
      comment: comment.trim(),
    });

    await recomputeTempleRating(temple._id);

    const populated = await Review.findById(review._id).populate('user', 'name');
    res.status(201).json({ success: true, review: populated });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (req.user.role !== 'admin' && String(review.user) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: you cannot delete this review');
    }

    const templeId = review.temple;
    await review.deleteOne();
    await recomputeTempleRating(templeId);

    await logAudit({
      req,
      action: 'REVIEW_DELETED',
      targetType: 'Review',
      targetId: review._id,
      details: `Removed review on temple ${templeId}`,
    });

    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (err) {
    next(err);
  }
};
