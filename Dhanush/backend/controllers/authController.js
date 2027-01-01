const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Resident = require('../models/Resident');

const ALLOWED_ROLES = ['resident', 'warden', 'maintenance_staff'];

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  rollNumber: user.rollNumber,
  role: user.role,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, rollNumber, role } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: 'A valid email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (!rollNumber || typeof rollNumber !== 'string' || !rollNumber.trim()) {
      return res.status(400).json({ message: 'Roll number or Staff ID is required' });
    }
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: 'Role must be one of: resident, warden, maintenance_staff',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanRoll = rollNumber.trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    if (role === 'resident') {
      const existingResident = await Resident.findOne({
        $or: [{ rollNumber: cleanRoll }, { email: normalizedEmail }],
      });
      if (existingResident && existingResident.user) {
        return res.status(409).json({ message: 'Roll number or email already registered' });
      }
    }

    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password,
      rollNumber: cleanRoll,
      role,
    });

    if (role === 'resident') {
      const unlinkedResident = await Resident.findOne({
        $or: [{ rollNumber: cleanRoll }, { email: normalizedEmail }],
      });

      if (unlinkedResident) {
        unlinkedResident.user = user._id;
        unlinkedResident.name = cleanName;
        unlinkedResident.email = normalizedEmail;
        await unlinkedResident.save();
      } else {
        await Resident.create({
          user: user._id,
          name: cleanName,
          email: normalizedEmail,
          rollNumber: cleanRoll,
        });
      }
    }

    const token = generateToken(user);
    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ message: 'Password is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
