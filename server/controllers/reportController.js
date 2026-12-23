import PDFDocument from 'pdfkit'
import Transaction from '../models/Transaction.js'
import Budget from '../models/Budget.js'
import { summarizeTransactions } from '../services/financeAnalyzer.js'

const formatCurrency = value => {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export const getMonthlyReport = async (req, res) => {
  try {
    const now = new Date();
    const year = Number.parseInt(req.query.year, 10) || now.getFullYear();
    const month = Number.parseInt(req.query.month, 10) || now.getMonth() + 1;
    if (month < 1 || month > 12 || year < 2000 || year > 2100) {
      return res.status(400).json({ success: false, message: 'Provide a valid month and year' });
    }
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const [transactions, budget] = await Promise.all([
      Transaction.find({ userId: req.userId, transactionDate: { $gte: start, $lt: end } }).sort({ transactionDate: -1 }),
      Budget.findOne({ userId: req.userId })
    ]);
    const summary = summarizeTransactions(transactions, budget);
    const report = {
      period: { month, year },
      totalIncome: summary.totalIncome,
      totalExpense: summary.totalExpense,
      savings: summary.savings,
      budgetRemaining: summary.budgetRemaining,
      categoryBreakdown: summary.categoryBreakdown,
      monthlyTrend: summary.monthlyTrend,
      transactions
    };
    if (req.query.format === 'pdf') {
      const doc = new PDFDocument({ margin: 48, size: 'A4' });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="finance-report-${year}-${String(month).padStart(2, '0')}.pdf"`);
      doc.pipe(res);
      doc.fontSize(22).text('FinTrack Monthly Report');
      doc.moveDown(0.5).fontSize(12).text(`${new Date(year, month - 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })}`);
      doc.moveDown().fontSize(14).text('Summary');
      doc.fontSize(11)
        .text(`Income: ${formatCurrency(report.totalIncome)}`)
        .text(`Expenses: ${formatCurrency(report.totalExpense)}`)
        .text(`Savings: ${formatCurrency(report.savings)}`)
        .text(`Budget remaining: ${formatCurrency(report.budgetRemaining)}`);
      doc.moveDown().fontSize(14).text('Spending by category');
      doc.fontSize(11);
      if (report.categoryBreakdown.length) {
        report.categoryBreakdown.forEach(item => doc.text(`${item.category}: ${formatCurrency(item.amount)}`));
      } else {
        doc.text('No expenses recorded this month.');
      }
      doc.moveDown().fontSize(14).text('Transactions');
      doc.fontSize(10);
      if (transactions.length) {
        transactions.slice(0, 40).forEach(item => {
          if (doc.y > 740) doc.addPage();
          doc.text(`${new Date(item.transactionDate).toLocaleDateString('en-IN')}  ${item.title} (${item.category})  ${item.type === 'income' ? '+' : '-'}${formatCurrency(item.amount)}`);
        });
      } else {
        doc.text('No transactions recorded this month.');
      }
      doc.end();
      return;
    }
    return res.json({ success: true, data: report });
  } catch (error) {
    if (res.headersSent) return res.end();
    return res.status(500).json({ success: false, message: error.message || 'Unable to generate report' });
  }
}