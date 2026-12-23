import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInsights, fetchPrediction } from '../redux/slices/insightSlice'
import { formatCurrency } from '../utils/format'

function Insights() {
  const dispatch = useDispatch()
  const { insights, predictions, provider, loading, error } = useSelector((state) => state.insights)
  const refresh = useCallback(() => {
    dispatch(fetchInsights())
    dispatch(fetchPrediction())
  }, [dispatch])

  useEffect(() => { refresh() }, [refresh])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Smarter decisions</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Insights</h1>
          <p className="mt-2 text-slate-500">Practical observations based on your financial activity.</p>
        </div>
        <button onClick={refresh} disabled={loading} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">{loading ? 'Refreshing...' : '↻ Refresh insights'}</button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><h2 className="font-semibold text-slate-900">Recommendations</h2><p className="mt-1 text-sm text-slate-500">Suggestions grounded in your transactions.</p></div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">{provider || 'heuristic'}</span>
          </div>
          {loading ? <p className="py-8 text-center text-sm text-slate-500">Generating insights...</p>
            : insights.length ? <ul className="space-y-3">{insights.map((insight, index) => (
              <li key={`${index}-${insight}`} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-800">{index + 1}</span>
                <p className="pt-1 text-sm leading-6 text-slate-700">{insight}</p>
              </li>
            ))}</ul> : <p className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">Add transactions to generate insights.</p>}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div><h2 className="font-semibold text-slate-900">Spending prediction</h2><p className="mt-1 text-sm text-slate-500">Estimated expense based on your history.</p></div>
          <div className="mt-7 space-y-6">
            <div><p className="text-sm text-slate-500">Predicted expense</p><p className="mt-1 text-3xl font-bold text-slate-950">{formatCurrency(predictions.predictedExpense)}</p></div>
            <div>
              <div className="mb-2 flex justify-between text-sm"><span className="text-slate-500">Confidence</span><span className="font-semibold text-slate-700">{predictions.confidence || 0}%</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, predictions.confidence || 0)}%` }} /></div>
            </div>
            {predictions.budgetRisk && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Predicted spending is above your monthly budget.</p>}
            {!predictions.confidence && <p className="text-xs leading-5 text-slate-500">More transaction history helps improve this estimate.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Insights
