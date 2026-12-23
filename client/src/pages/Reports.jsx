import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { downloadMonthlyReport, getMonthlyReport } from '../services/reportService'
import { formatCurrency, formatDate } from '../utils/format'
import SummaryCard from '../components/dashboard/SummaryCard'

const monthNames = Array.from({ length: 12 }, (_, index) => new Date(2000, index).toLocaleString('en', { month: 'long' }))

function Reports() {
  const today = new Date()
  const [period, setPeriod] = useState({ month: String(today.getMonth() + 1), year: String(today.getFullYear()) })
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const params = useMemo(() => ({ month: Number(period.month), year: Number(period.year) }), [period])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getMonthlyReport(params)
      .then(({ data }) => { if (active) setReport(data.data) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load report') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [params])

  const exportPdf = async () => {
    setError('')
    setExporting(true)
    try {
      const response = await downloadMonthlyReport(params)
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `finance-report-${period.year}-${period.month.padStart(2, '0')}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to export report')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Your numbers</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Reports</h1>
          <p className="mt-2 text-slate-500">Explore a monthly breakdown and export a PDF summary.</p>
        </div>
        <button onClick={exportPdf} disabled={exporting || loading} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50">{exporting ? 'Preparing PDF...' : '↓ Export PDF'}</button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">Month
            <select value={period.month} onChange={(event) => setPeriod({ ...period, month: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100">
              {monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">Year
            <input type="number" min="2000" max="2100" value={period.year} onChange={(event) => setPeriod({ ...period, year: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
          </label>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {loading ? <p className="rounded-2xl border bg-white p-8 text-slate-600">Loading report...</p> : report && <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Income" value={formatCurrency(report.totalIncome)} tone="green" />
          <SummaryCard label="Expenses" value={formatCurrency(report.totalExpense)} tone="red" />
          <SummaryCard label="Savings" value={formatCurrency(report.savings)} tone="blue" />
          <SummaryCard label="Budget remaining" value={formatCurrency(report.budgetRemaining)} tone="slate" />
        </div>
        <div className="grid gap-6 xl:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <h2 className="font-semibold text-slate-900">Category analytics</h2>
            <p className="mt-1 text-sm text-slate-500">{monthNames[Number(period.month) - 1]} {period.year}</p>
            <div className="mt-4 h-72">
              {report.categoryBreakdown.length ? <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.categoryBreakdown} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={55} />
                  <YAxis tickFormatter={(value) => `₹${value}`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar dataKey="amount" fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-400">No expenses recorded this month.</div>}
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Transactions</h2>
            <div className="mt-4 max-h-80 space-y-3 overflow-auto">
              {report.transactions.length ? report.transactions.map((transaction) => (
                <div key={transaction._id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{transaction.title}</p><p className="mt-1 text-xs text-slate-500">{transaction.category} · {formatDate(transaction.transactionDate)}</p></div>
                  <span className={`shrink-0 text-sm font-semibold ${transaction.type === 'income' ? 'text-emerald-700' : 'text-slate-800'}`}>{transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}</span>
                </div>
              )) : <p className="py-6 text-sm text-slate-400">No transactions for this period.</p>}
            </div>
          </section>
        </div>
      </div>}
    </div>
  )
}

export default Reports
