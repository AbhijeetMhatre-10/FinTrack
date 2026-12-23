import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { summarizeTransactions } from '../services/financeAnalyzer.js';

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email
});

export const signup = async (req, res) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;
    if (!name || !email || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Provide a valid email address' });
    }
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    if (await User.exists({ email })) return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    const user = await User.create({ name, email, password });
    return res.status(201).json({ success: true, message: 'Account created successfully', token: generateToken(user._id), user: sanitizeUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: error.message || 'Unable to create account' });
  }
};

export const login = async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;
    if (!email || typeof password !== 'string') return res.status(400).json({ success: false, message: 'Email and password are required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    return res.json({ success: true, message: 'Logged in successfully', token: generateToken(user._id), user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to log in' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to load account' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!name || !email) return res.status(400).json({ success: false, message: 'Name and email are required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Provide a valid email address' });
    }
    if (await User.exists({ email, _id: { $ne: req.userId } })) {
      return res.status(400).json({ success: false, message: 'That email is already in use' });
    }
    const user = await User.findByIdAndUpdate(req.userId, { name, email, updatedAt: new Date() }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const safeUser = sanitizeUser(user);
    return res.json({ success: true, message: 'Profile updated successfully', user: safeUser, data: safeUser });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'That email is already in use' });
    if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: error.message || 'Unable to update profile' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Provide your current password and a new password of at least 6 characters' });
    }
    const user = await User.findById(req.userId).select('+password');
    if (!user || !(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    return res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to change password' });
  }
};

export const getAccountStats = async (req, res) => {
  try {
    const [transactions, budget] = await Promise.all([
      Transaction.find({ userId: req.userId }),
      Budget.findOne({ userId: req.userId })
    ]);
    const summary = summarizeTransactions(transactions, budget);
    return res.json({ success: true, data: {
      transactionCount: transactions.length,
      totalIncome: summary.totalIncome,
      totalExpense: summary.totalExpense,
      savings: summary.savings,
      budgetRemaining: summary.budgetRemaining
    } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to load account statistics' });
  }
};