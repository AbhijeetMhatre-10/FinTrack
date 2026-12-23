import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBudget, saveBudget } from '../redux/slices/budgetSlice'
import { getDashboardSummary } from '../services/dashboardService'
import { categories, formatCurrency } from '../utils/format'

const fieldClass = 'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'

function Budget() {
  const dispatch = useDispatch()
  const budget = useSelector((state) => state.budget)
  const [monthlyBudget, setMonthlyBudget] = useState('0')
  const [categoryBudgets, setCategoryBudgets] = useState([])
  const [summary, setSummary] = useState(null)
  const [summaryError, setSummaryError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    dispatch(fetchBudget())
    getDashboardSummary()
      .then(({ data }) => setSummary(data.data))
      .catch((error) => setSummaryError(error.response?.data?.message || 'Unable to load spending summary'))
  }, [dispatch])

  useEffect(() => {
    setMonthlyBudget(String(budget.monthlyBudget || 0))
    setCategoryBudgets(budget.categories || [])
  }, [budget.monthlyBudget, budget.categories])

  const addCategory = () => {
    const available = categories.find((category) => !categoryBudgets.some((item) => item.category === category))
    if (available) setCategoryBudgets((items) => [...items, { category: available, limit: 0 }])
  }
  const updateCategory = (index, field, value) => {
    setCategoryBudgets((items) => items.map((item, itemIndex) => itemIndex === index
      ? { ...item, [field]: field === 'limit' ? value : value }
      : item))
  }
  const removeCategory = (index) => setCategoryBudgets((items) => items.filter((_, itemIndex) => itemIndex !== index))
  const save = async (event) => {
    event.preventDefault()
    setMessage('')
    try {
      await dispatch(saveBudget({
        monthlyBudget: Number(monthlyBudget),
        categoryBudgets: categoryBudgets.map((item) => ({ category: item.category, limit: Number(item.limit) || 0 }))
      })).unwrap()
      setMessage('Your budget has been saved.')
    } catch {
      // The rejected thunk message is rendered from the Redux error state.
    }
  }

  const totalExpense = summary?.totalExpense || 0
  const remaining = Number(monthlyBudget || 0) - totalExpense
  const usedPercent = Number(monthlyBudget) > 0 ? Math.min((totalExpense / Number(monthlyBudget)) * 100, 100) : 0
  const spendingByCategory = summary?.categoryBreakdown || []

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Plan ahead</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Budget</h1>
        <p className="mt-2 text-slate-500">Set your monthly spending target and category limits.</p>
      </div>
      {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      {budget.error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{budget.error}</p>}
      {summaryError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{summaryError}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <form onSubmit={save} className="space-y-6">
            <div>
              <label htmlFor="monthlyBudget" className="mb-2 block text-sm font-semibold text-slate-800">Monthly budget (₹)</label>
              <input id="monthlyBudget" type="number" min="0" step="0.01" required value={monthlyBudget} onChange={(event) => setMonthlyBudget(event.target.value)} className={`${fieldClass} max-w-sm`} />
              <p className="mt-2 text-xs text-slate-500">Set to 0 if you only want category budgets.</p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div><h2 className="font-semibold text-slate-900">Category budgets</h2><p className="mt-1 text-sm text-slate-500">Optional limits for individual spending categories.</p></div>
              <button type="button" onClick={addCategory} disabled={categoryBudgets.length >= categories.length} className="shrink-0 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">+ Add category</button>
            </div>

            <div className="space-y-3">
              {categoryBudgets.map((item, index) => {
                const spent = spendingByCategory.find((entry) => entry.category === item.category)?.amount || 0
                const limit = Number(item.limit) || 0
                const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
                return <div key={`${item.category}-${index}`} className="rounded-xl border border-slate-200 p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <label className="text-sm font-medium text-slate-700">Category
                      <select value={item.category} onChange={(event) => updateCategory(index, 'category', event.target.value)} className={`${fieldClass} mt-1.5`}>
                        {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium text-slate-700">Limit (₹)
                      <input type="number" min="0" step="0.01" value={item.limit} onChange={(event) => updateCategory(index, 'limit', event.target.value)} className={`${fieldClass} mt-1.5`} />
                    </label>
                    <button type="button" onClick={() => removeCategory(index)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50">Remove</button>
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-slate-500"><span>Spent {formatCurrency(spent)}</span><span>{limit > 0 ? `${Math.round((spent / limit) * 100)}% of limit` : 'No limit set'}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${percent >= 100 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${percent}%` }} /></div>
                </div>
              })}
              {!categoryBudgets.length && <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">No category limits yet. Add one to get started.</p>}
            </div>

            <button type="submit" disabled={budget.loading} className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60">{budget.loading ? 'Saving...' : 'Save budget'}</button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Monthly progress</h2>
          <p className="mt-1 text-sm text-slate-500">Your recorded spending compared with your target.</p>
          <div className="mt-6 space-y-5">
            <div><p className="text-sm text-slate-500">Spent</p><p className="mt-1 text-2xl font-bold text-slate-950">{formatCurrency(totalExpense)}</p></div>
            <div><p className="text-sm text-slate-500">Remaining</p><p className={`mt-1 text-2xl font-bold ${remaining < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>{formatCurrency(remaining)}</p></div>
            <div>
              <div className="mb-2 flex justify-between text-sm"><span className="text-slate-500">Budget used</span><span className="font-semibold text-slate-700">{Math.round(usedPercent)}%</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${usedPercent >= 100 ? 'bg-rose-500' : 'bg-sky-500'}`} style={{ width: `${usedPercent}%` }} /></div>
              {!Number(monthlyBudget) && <p className="mt-2 text-xs text-slate-500">Add a monthly budget to track progress.</p>}
            </div>
            {remaining < 0 && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">You are over your monthly budget by {formatCurrency(Math.abs(remaining))}.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Budget
