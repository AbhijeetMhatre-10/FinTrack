import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { generateAIInsights, predictExpense } from '../services/aiService.js';

export const generateInsights = async (req, res) => {
  try {
    const [transactions, budget] = await Promise.all([
      Transaction.find({ userId: req.userId }).sort({ transactionDate: -1 }),
      Budget.findOne({ userId: req.userId })
    ]);
    const result = await generateAIInsights({ transactions, budget });
    return res.json({ success: true, data: result, insights: result.insights });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to generate insights' });
  }
};

export const predictSpending = async (req, res) => {
  try {
    const [transactions, budget] = await Promise.all([
      Transaction.find({ userId: req.userId }).sort({ transactionDate: -1 }),
      Budget.findOne({ userId: req.userId })
    ]);
    const prediction = await predictExpense({ transactions, budget });
    return res.json({ success: true, data: prediction, prediction });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to predict spending' });
  }
};