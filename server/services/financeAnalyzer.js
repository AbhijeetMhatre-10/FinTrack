const currency = value => {
  return `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export const getMonthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return { start, end };
}

export const summarizeTransactions = (transactions = [], budget = null) => {
  const income = transactions.filter(item => item.type === 'income');
  const expenses = transactions.filter(item => item.type === 'expense');
  const totalIncome = income.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const monthlyBudget = Number(budget?.monthlyBudget || 0);
  const byCategory = expenses.reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + Number(item.amount || 0);
    return result;
  }, {});
  const byMonth = transactions.reduce((result, item) => {
    const date = new Date(item.transactionDate);
    if (Number.isNaN(date.getTime())) return result;
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    result[month] ||= { month, Income: 0, Expense: 0 };
    result[month][item.type === 'income' ? 'Income' : 'Expense'] += Number(item.amount || 0);
    return result;
  }, {});
  return {
    totalIncome,
    totalExpense,
    savings: totalIncome - totalExpense,
    budgetRemaining: monthlyBudget > 0 ? monthlyBudget - totalExpense : totalIncome - totalExpense,
    monthlyBudget,
    categoryBreakdown: Object.entries(byCategory)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount),
    monthlyTrend: Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month))
  };
}

export const analyzeFinance = ({ transactions = [], budget = null }) => {
  const summary = summarizeTransactions(transactions, budget);
  const expenses = transactions.filter(item => item.type === 'expense');
  const insights = [];
  const recommendations = [];
  if (!transactions.length) {
    return { ...summary, insights, recommendations, predictedExpense: 0, confidence: 0 };
  }
  if (summary.categoryBreakdown[0]) {
    const top = summary.categoryBreakdown[0];
    insights.push(`${top.category} is your highest spending category at ${currency(top.amount)}.`);
  }
  if (summary.monthlyBudget > 0) {
    const used = summary.totalExpense / summary.monthlyBudget;
    if (used > 1) insights.push(`You have exceeded your monthly budget by ${currency(summary.totalExpense - summary.monthlyBudget)}.`);
    else if (used >= 0.8) insights.push(`You have used ${Math.round(used * 100)}% of your monthly budget.`);
    else insights.push(`${currency(summary.budgetRemaining)} remains in your monthly budget.`);
  }
  for (const categoryBudget of budget?.categoryBudgets || []) {
    const spent = summary.categoryBreakdown.find(item => item.category === categoryBudget.category)?.amount || 0;
    if (categoryBudget.limit > 0 && spent > categoryBudget.limit) {
      insights.push(`${categoryBudget.category} is over its category budget by ${currency(spent - categoryBudget.limit)}.`);
    }
  }
  if (summary.savings < 0) insights.push(`Your expenses exceed your income by ${currency(Math.abs(summary.savings))}.`);
  else insights.push(`You saved ${currency(summary.savings)} across the recorded transactions.`);
  const top = summary.categoryBreakdown[0];
  if (top) recommendations.push(`Try reducing ${top.category} spending by 10% to save about ${currency(top.amount * 0.1)}.`);
  if (summary.monthlyBudget <= 0) recommendations.push('Set a monthly budget to track your spending against a target.');
  const monthlyTotals = Object.values(expenses.reduce((result, item) => {
    const date = new Date(item.transactionDate);
    if (Number.isNaN(date.getTime())) return result;
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    result[key] = (result[key] || 0) + Number(item.amount || 0);
    return result;
  }, {}));
  const predictedExpense = monthlyTotals.length
    ? monthlyTotals.reduce((sum, value) => sum + value, 0) / monthlyTotals.length
    : summary.totalExpense;
  const confidence = Math.max(55, Math.min(95, 55 + monthlyTotals.length * 8));
  return { ...summary, insights, recommendations, predictedExpense, confidence };
}