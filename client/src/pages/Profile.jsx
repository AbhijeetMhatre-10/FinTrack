import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateProfileThunk } from '../redux/slices/authSlice'
import { changePassword, getAccountStats } from '../services/authService'
import { formatCurrency } from '../utils/format'

const fieldClass = 'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'

function Profile() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [stats, setStats] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    setProfile({ name: user?.name || '', email: user?.email || '' })
  }, [user])

  useEffect(() => {
    let active = true
    getAccountStats()
      .then(({ data }) => { if (active) setStats(data.data) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load account statistics') })
    return () => { active = false }
  }, [])

  const saveProfile = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setSavingProfile(true)
    try {
      await dispatch(updateProfileThunk(profile)).unwrap()
      setMessage('Profile updated successfully.')
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSavingProfile(false)
    }
  }
  const savePassword = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setSavingPassword(true)
    try {
      const { data } = await changePassword(passwords)
      setMessage(data.message || 'Password changed successfully.')
      setPasswords({ currentPassword: '', newPassword: '' })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Account settings</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Profile</h1>
        <p className="mt-2 text-slate-500">Manage your personal information and security.</p>
      </div>
      {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="font-semibold text-slate-900">User details</h2>
          <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Name
              <input required maxLength="80" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className={`${fieldClass} mt-1.5`} />
            </label>
            <label className="text-sm font-medium text-slate-700">Email
              <input required type="email" autoComplete="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className={`${fieldClass} mt-1.5`} />
            </label>
            <div className="sm:col-span-2"><button type="submit" disabled={savingProfile} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{savingProfile ? 'Saving...' : 'Save profile'}</button></div>
          </form>

          <div className="my-7 border-t border-slate-100" />
          <h2 className="font-semibold text-slate-900">Change password</h2>
          <form onSubmit={savePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Current password
              <input required type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} className={`${fieldClass} mt-1.5`} />
            </label>
            <label className="text-sm font-medium text-slate-700">New password
              <input required type="password" minLength="6" autoComplete="new-password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} className={`${fieldClass} mt-1.5`} />
            </label>
            <div className="sm:col-span-2"><button type="submit" disabled={savingPassword} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">{savingPassword ? 'Changing...' : 'Change password'}</button></div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Account statistics</h2>
          <div className="mt-5 space-y-4">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Transactions</p><p className="mt-1 text-2xl font-bold text-slate-900">{stats?.transactionCount ?? '—'}</p></div>
            <div className="flex items-center justify-between gap-3"><span className="text-sm text-slate-500">Income</span><strong className="text-sm text-emerald-700">{formatCurrency(stats?.totalIncome)}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="text-sm text-slate-500">Expenses</span><strong className="text-sm text-rose-600">{formatCurrency(stats?.totalExpense)}</strong></div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4"><span className="text-sm text-slate-500">Savings</span><strong className="text-sm text-slate-900">{formatCurrency(stats?.savings)}</strong></div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Profile
