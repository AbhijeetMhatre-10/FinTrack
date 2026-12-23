import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTransactions, removeTransactionById, saveTransaction } from '../redux/slices/transactionSlice'
import { categories, formatCurrency, formatDate, paymentMethods } from '../utils/format'

const emptyForm = {
  type: 'expense', title: '', amount: '', category: 'Food', paymentMethod: 'upi',
  description: '', transactionDate: new Date().toISOString().slice(0, 10)
}
const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'

function Transactions() {
  const dispatch = useDispatch()
  const { transactions, pagination, loading, error } = useSelector((state) => state.transactions)
  const [filters, setFilters] = useState({ search: '', type: '', category: '', sort: 'latest', page: 1 })
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const query = useMemo(() => ({ ...filters, limit: 10 }), [filters])

  useEffect(() => {
    dispatch(fetchTransactions(query))
  }, [dispatch, query])

  const updateFilter = (field, value) => setFilters((current) => ({ ...current, [field]: value, page: 1 }))
  const openCreate = () => {
    setEditingId(null)
    setForm({ ...emptyForm, transactionDate: new Date().toISOString().slice(0, 10) })
    setMessage('')
    setShowForm(true)
  }
  const openEdit = (item) => {
    setEditingId(item._id)
    setForm({
      type: item.type, title: item.title, amount: String(item.amount), category: item.category,
      paymentMethod: item.paymentMethod || 'other', description: item.description || '',
      transactionDate: new Date(item.transactionDate).toISOString().slice(0, 10)
    })
    setMessage('')
    setShowForm(true)
  }
  const submitForm = async (event) => {
    event.preventDefault()
    setMessage('')
    try {
      await dispatch(saveTransaction({
        id: editingId,
        data: { ...form, amount: Number(form.amount) }
      })).unwrap()
      setShowForm(false)
      setMessage(editingId ? 'Transaction updated.' : 'Transaction added.')
      dispatch(fetchTransactions(query))
    } catch {
      // The rejected thunk message is rendered from the Redux error state.
    }
  }
  const deleteItem = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return
    setMessage('')
    try {
      await dispatch(removeTransactionById(item._id)).unwrap()
      setMessage('Transaction deleted.')
      dispatch(fetchTransactions(query))
    } catch {
      // The rejected thunk message is rendered from the Redux error state.
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Your activity</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Transactions</h1>
          <p className="mt-2 text-slate-500">Review and manage money coming in and going out.</p>
        </div>
        <button onClick={openCreate} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800">+ Add transaction</button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="sm:col-span-2 xl:col-span-1">
            <span className="sr-only">Search transactions</span>
            <input value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Search transactions..." className={inputClass} />
          </label>
          <select aria-label="Filter by type" value={filters.type} onChange={(event) => updateFilter('type', event.target.value)} className={inputClass}>
            <option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option>
          </select>
          <select aria-label="Filter by category" value={filters.category} onChange={(event) => updateFilter('category', event.target.value)} className={inputClass}>
            <option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select aria-label="Sort transactions" value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)} className={inputClass}>
            <option value="latest">Latest first</option><option value="oldest">Oldest first</option>
            <option value="amount_desc">Amount: high to low</option><option value="amount_asc">Amount: low to high</option>
          </select>
          <button onClick={() => setFilters({ search: '', type: '', category: '', sort: 'latest', page: 1 })} className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Reset filters</button>
        </div>
      </section>

      {(error || message) && <div role={error ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${error ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{error || message}</div>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3 font-semibold">Title</th><th className="px-5 py-3 font-semibold">Type</th><th className="px-5 py-3 font-semibold">Category</th><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Payment</th><th className="px-5 py-3 text-right font-semibold">Amount</th><th className="px-5 py-3 text-right font-semibold">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? <tr><td colSpan="7" className="px-5 py-10 text-center text-slate-500">Loading transactions...</td></tr>
                : transactions.length ? transactions.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4"><p className="font-medium text-slate-900">{item.title}</p>{item.description && <p className="mt-1 max-w-xs truncate text-xs text-slate-500">{item.description}</p>}</td>
                    <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{item.type}</span></td>
                    <td className="px-5 py-4 text-slate-600">{item.category}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(item.transactionDate)}</td>
                    <td className="px-5 py-4 capitalize text-slate-600">{(item.paymentMethod || '').replace('_', ' ')}</td>
                    <td className={`px-5 py-4 text-right font-semibold ${item.type === 'income' ? 'text-emerald-700' : 'text-slate-900'}`}>{item.type === 'income' ? '+' : '−'}{formatCurrency(item.amount)}</td>
                    <td className="px-5 py-4 text-right"><div className="inline-flex gap-2"><button onClick={() => openEdit(item)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">Edit</button><button onClick={() => deleteItem(item)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">Delete</button></div></td>
                  </tr>
                )) : <tr><td colSpan="7" className="px-5 py-10 text-center text-slate-500">No transactions found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
          <p className="text-slate-500">Page {pagination.page} of {pagination.pages} · {pagination.total} transactions</p>
          <div className="flex gap-2">
            <button disabled={pagination.page <= 1 || loading} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
            <button disabled={pagination.page >= pagination.pages || loading} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>

      {showForm && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false) }} className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
        <section role="dialog" aria-modal="true" aria-labelledby="transaction-form-title" className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
          <div className="mb-5 flex items-start justify-between">
            <div><h2 id="transaction-form-title" className="text-xl font-bold text-slate-950">{editingId ? 'Edit transaction' : 'Add transaction'}</h2><p className="mt-1 text-sm text-slate-500">Enter the details below.</p></div>
            <button aria-label="Close dialog" onClick={() => setShowForm(false)} className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button>
          </div>
          <form onSubmit={submitForm} className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Type
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value, category: event.target.value === 'income' ? 'Salary' : 'Food' })} className={`${inputClass} mt-1.5`}>
                <option value="expense">Expense</option><option value="income">Income</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">Title
              <input required maxLength="100" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={`${inputClass} mt-1.5`} />
            </label>
            <label className="text-sm font-medium text-slate-700">Amount
              <input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} className={`${inputClass} mt-1.5`} />
            </label>
            <label className="text-sm font-medium text-slate-700">Category
              <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className={`${inputClass} mt-1.5`}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
            </label>
            <label className="text-sm font-medium text-slate-700">Payment method
              <select value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value })} className={`${inputClass} mt-1.5`}>{paymentMethods.map((method) => <option key={method} value={method}>{method.replace('_', ' ')}</option>)}</select>
            </label>
            <label className="text-sm font-medium text-slate-700">Date
              <input required type="date" value={form.transactionDate} onChange={(event) => setForm({ ...form, transactionDate: event.target.value })} className={`${inputClass} mt-1.5`} />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">Description
              <textarea rows="3" maxLength="500" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={`${inputClass} mt-1.5 resize-y`} />
            </label>
            <div className="flex justify-end gap-3 pt-1 sm:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={loading} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading ? 'Saving...' : 'Save transaction'}</button>
            </div>
          </form>
        </section>
      </div>}
    </div>
  )
}

export default Transactions
