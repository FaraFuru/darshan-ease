import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    return next(new Error('Not authorized — missing bearer token'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      return next(new Error('Not authorized — user account no longer exists'));
    }

    if (user.status === 'suspended') {
      res.status(403);
      return next(new Error('Your account has been suspended. Contact DarshanEase Administration.'));
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    next(new Error('Not authorized — invalid or expired token'));
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403);
    return next(
      new Error(`Forbidden: role '${req.user?.role || 'guest'}' is not allowed to access this resource`)
    );
  }
  next();
};

export const requireActiveOrganizer = (req, res, next) => {
  if (req.user?.role === 'organizer' && req.user?.status !== 'active') {
    res.status(403);
    return next(
      new Error('Organizer account is pending administrator approval. Management actions are locked until approved.')
    );
  }
  next();
};
