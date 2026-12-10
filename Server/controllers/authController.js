import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import logAudit from '../utils/auditHelper.js';

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please provide name, email, and password');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists');
    }

    // Security: never allow self-registration as admin
    const safeRole = role === 'organizer' ? 'organizer' : 'user';
    const initialStatus = safeRole === 'organizer' ? 'pending' : 'active';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone?.trim() || '+91 98765 43210',
      address: address?.trim() || 'India',
      role: safeRole,
      status: initialStatus,
      loyaltyPoints: 100,
    });

    await logAudit({
      req: { user },
      action: 'USER_REGISTERED',
      targetType: 'User',
      targetId: user._id,
      details: `Registered ${user.role} account (${user.email}) with status ${user.status}`,
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status,
        loyaltyPoints: user.loyaltyPoints,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (user.status === 'suspended') {
      res.status(403);
      throw new Error('Account suspended. Please contact DarshanEase Administration.');
    }

    res.json({
      success: true,
      token: generateToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status,
        loyaltyPoints: user.loyaltyPoints,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const logoutUser = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, address, password } = req.body;
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (address !== undefined) user.address = String(address).trim();
    if (password) {
      if (password.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
      }
      user.password = password;
    }

    const updated = await user.save();

    res.json({
      success: true,
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: updated.address,
        role: updated.role,
        status: updated.status,
        loyaltyPoints: updated.loyaltyPoints,
      },
    });
  } catch (err) {
    next(err);
  }
};
