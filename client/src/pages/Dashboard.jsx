import { useEffect, useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import SummaryCard from '../components/dashboard/SummaryCard'
import { getDashboardSummary } from '../services/dashboardService'
import { formatCurrency, formatDate } from '../utils/format'

const COLORS = ['#059669', '#2563eb', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2']

function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getDashboardSummary()
      .then(({ data }) => { if (active) setSummary(data.data) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load dashboard') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  if (loading) return <p className="rounded-2xl border bg-white p-8 text-slate-600">Loading dashboard...</p>
  if (error) return <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</p>

  const trend = summary?.monthlyTrend || []
  const categories = summary?.categoryBreakdown || []
  const incomeExpense = trend

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Overview</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Dashboard</h1>
        <p className="mt-2 text-slate-500">A snapshot of your income, spending, and savings.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total income" value={formatCurrency(summary?.totalIncome)} tone="green" />
        <SummaryCard label="Total expenses" value={formatCurrency(summary?.totalExpense)} tone="red" />
        <SummaryCard label="Budget remaining" value={formatCurrency(summary?.budgetRemaining)} tone="blue" />
        <SummaryCard label="Net savings" value={formatCurrency(summary?.savings)} tone="slate" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="font-semibold text-slate-900">Monthly spending trend</h2>
          <p className="mt-1 text-sm text-slate-500">Income and expenses over time</p>
          <div className="mt-4 h-72">
            {trend.length ? <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(value) => `₹${value}`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-400">Add transactions to see your spending trend.</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Spending by category</h2>
          <p className="mt-1 text-sm text-slate-500">Where your expenses go</p>
          <div className="mt-4 h-72">
            {categories.length ? <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={95} paddingAngle={3}>
                  {categories.map((entry, index) => <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-400">No expense data yet.</div>}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="font-semibold text-slate-900">Income vs expenses</h2>
          <div className="mt-4 h-72">
            {incomeExpense.length ? <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeExpense} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(value) => `₹${value}`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="Income" fill="#10b981" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Expense" fill="#f87171" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-400">Add transactions to see your cash flow.</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Recent transactions</h2>
          <div className="mt-4 space-y-3">
            {summary?.recentTransactions?.length ? summary.recentTransactions.map((transaction) => (
              <div key={transaction._id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{transaction.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{transaction.category} · {formatDate(transaction.transactionDate)}</p>
                </div>
                <p className={`shrink-0 text-sm font-semibold ${transaction.type === 'income' ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}
                </p>
              </div>
            )) : <p className="py-6 text-sm text-slate-400">No transactions yet.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
