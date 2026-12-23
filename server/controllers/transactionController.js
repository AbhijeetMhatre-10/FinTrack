import Transaction from '../models/Transaction.js';

export const createTransaction = async (req, res) => {
  try {
    const { type, title, amount, category, paymentMethod, description, transactionDate } = req.body || {};
    if (!['income', 'expense'].includes(type) || typeof title !== 'string' || !title.trim() || typeof category !== 'string' || !category.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Provide a valid type, title, positive amount, and category' });
    }
    const transaction = await Transaction.create({
      userId: req.userId, type, title: title.trim(), amount: Number(amount), category: category.trim(),
      paymentMethod, description, transactionDate: transactionDate || new Date()
    });
    return res.status(201).json({ success: true, message: 'Transaction created successfully', data: transaction });
  } catch (error) {
    if (error.name === 'CastError' || error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Unable to create transaction' });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const { category, type, search } = req.query;
    const query = { userId: req.userId };
    if (category && category !== 'all') query.category = category;
    if (['income', 'expense'].includes(type)) query.type = type;
    if (search?.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = ['title', 'category', 'description'].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
    }
    const sortMap = {
      latest: { transactionDate: -1, createdAt: -1 },
      oldest: { transactionDate: 1, createdAt: 1 },
      amount_desc: { amount: -1 },
      amount_asc: { amount: 1 }
    };
    const sort = sortMap[req.query.sort] || sortMap.latest;
    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort(sort).skip((page - 1) * limit).limit(limit),
      Transaction.countDocuments(query)
    ]);
    return res.json({ success: true, data: transactions, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to load transactions' });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const allowed = ['type', 'title', 'amount', 'category', 'paymentMethod', 'description', 'transactionDate'];
    const update = {};
    const body = req.body || {};
    for (const field of allowed) {
      if (body[field] === undefined) continue;
      if (['title', 'category', 'description'].includes(field)) update[field] = String(body[field]).trim();
      else if (field === 'amount') {
        if (!Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0) {
          return res.status(400).json({ success: false, message: 'Amount must be greater than zero' });
        }
        update.amount = Number(body.amount);
      } else update[field] = body[field];
    }
    if (update.type && !['income', 'expense'].includes(update.type)) {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }
    if (!Object.keys(update).length) return res.status(400).json({ success: false, message: 'No transaction fields provided' });
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId }, update, { new: true, runValidators: true }
    );
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found' });
    return res.json({ success: true, message: 'Transaction updated successfully', data: transaction });
  } catch (error) {
    if (error.name === 'CastError' || error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Unable to update transaction' });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found' });
    return res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ success: false, message: 'Transaction not found' });
    return res.status(500).json({ success: false, message: error.message || 'Unable to delete transaction' });
  }
};