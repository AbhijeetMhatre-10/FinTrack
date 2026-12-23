import Budget from '../models/Budget.js';

export const setBudget = async (req, res) => {
  try {
    const { monthlyBudget, categoryBudgets = [] } = req.body || {};
    if (monthlyBudget === undefined || monthlyBudget === null || monthlyBudget === '' || !Number.isFinite(Number(monthlyBudget)) || Number(monthlyBudget) < 0) {
      return res.status(400).json({ success: false, message: 'Monthly budget must be a non-negative number' });
    }
    if (!Array.isArray(categoryBudgets)) return res.status(400).json({ success: false, message: 'Category budgets must be a list' });
    const budget = await Budget.findOneAndUpdate(
      { userId: req.userId },
      { monthlyBudget: Number(monthlyBudget), categoryBudgets, updatedAt: new Date() },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.json({ success: true, message: 'Budget saved successfully', data: budget });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: error.message || 'Unable to save budget' });
  }
};

export const getBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({ userId: req.userId });
    return res.json({ success: true, data: budget || { monthlyBudget: 0, categoryBudgets: [] } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to load budget' });
  }
};

export const updateBudget = async (req, res) => {
  try {
    const { monthlyBudget, categoryBudgets } = req.body || {};
    if (monthlyBudget === undefined || monthlyBudget === null || monthlyBudget === '' || !Number.isFinite(Number(monthlyBudget)) || Number(monthlyBudget) < 0) {
      return res.status(400).json({ success: false, message: 'Monthly budget must be a non-negative number' });
    }
    if (!Array.isArray(categoryBudgets)) return res.status(400).json({ success: false, message: 'Category budgets must be a list' });
    const budget = await Budget.findOneAndUpdate(
      { userId: req.userId },
      { monthlyBudget: Number(monthlyBudget), categoryBudgets, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    return res.json({ success: true, message: 'Budget updated successfully', data: budget });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: error.message || 'Unable to update budget' });
  }
};