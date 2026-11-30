import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'

interface AdminOverview {
  totalOwners: number
  totalConductors: number
  totalPassengers: number
  totalBuses: number
  totalRoutes: number
  totalTrips: number
  totalTicketsSold: number
  totalRevenue: number
}

interface OwnerRecord {
  id: number
  name: string
  email: string
  phone: string
  isActive: boolean
  totalBuses: number
  totalConductors: number
}

interface PlatformUser {
  id: number
  name: string
  email: string
  phone: string
  role: string
}

function AdminDashboard() {
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [owners, setOwners] = useState<OwnerRecord[]>([])
  const [allUsers, setAllUsers] = useState<PlatformUser[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Add Owner Form State
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [formMessage, setFormMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [roleFilter, setRoleFilter] = useState<string>('ALL')

  const fetchAdminData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [overviewRes, ownersRes, usersRes] = await Promise.all([
        api.get<AdminOverview>('/auth/admin/overview'),
        api.get<OwnerRecord[]>('/auth/owners'),
        api.get<PlatformUser[]>('/auth/users'),
      ])

      setOverview(overviewRes.data)
      setOwners(ownersRes.data)
      setAllUsers(usersRes.data)
    } catch (err: any) {
      console.error('Admin dashboard fetch error:', err)
      setError(
        err?.response?.data?.message ||
          'Unable to load admin dashboard data.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchAdminData()
  }, [fetchAdminData])

  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormMessage(null)

    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setFormMessage({
        type: 'error',
        text: 'All fields are required.',
      })
      return
    }

    try {
      setCreating(true)
      await api.post('/auth/owner', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })

      setFormMessage({
        type: 'success',
        text: `Bus Owner "${name.trim()}" created successfully!`,
      })

      setName('')
      setEmail('')
      setPhone('')
      setPassword('')

      await fetchAdminData()
    } catch (err: any) {
      const msg = err?.response?.data?.message
      setFormMessage({
        type: 'error',
        text: Array.isArray(msg)
          ? msg.join(', ')
          : msg || 'Failed to create bus owner.',
      })
    } finally {
      setCreating(false)
    }
  }

  const handleToggleOwnerStatus = async (owner: OwnerRecord) => {
    try {
      setTogglingId(owner.id)
      await api.patch(`/auth/owners/${owner.id}/status`, {
        isActive: !owner.isActive,
      })
      await fetchAdminData()
    } catch (err: any) {
      const msg = err?.response?.data?.message
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Status update failed.')
    } finally {
      setTogglingId(null)
    }
  }

  const filteredUsers =
    roleFilter === 'ALL'
      ? allUsers
      : allUsers.filter((u) => u.role === roleFilter)

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-800 p-8 text-white shadow-lg">
          <div>
            <p className="text-sm font-medium text-blue-200">
              B-Ticket Master Control
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-blue-100">
              Onboard bus owners, manage platform access, and monitor system-wide operations.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Platform KPIs */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Platform Revenue</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {loading ? '...' : `₹${overview?.totalRevenue ?? 0}`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {overview?.totalTicketsSold ?? 0} paid tickets issued
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Registered Owners</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {loading ? '...' : overview?.totalOwners ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {overview?.totalBuses ?? 0} active fleet buses
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Conductors & Passengers</p>
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {loading
                ? '...'
                : `${overview?.totalConductors ?? 0} / ${overview?.totalPassengers ?? 0}`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Conductors / Passengers
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Routes & Trips</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {loading
                ? '...'
                : `${overview?.totalRoutes ?? 0} / ${overview?.totalTrips ?? 0}`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Routes / Scheduled Trips
            </p>
          </div>
        </div>

        {/* Create Bus Owner Form */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Onboard New Bus Owner
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a new Bus Owner account so they can register buses, routes, fares, and conductors.
          </p>

          {formMessage && (
            <div
              className={`mt-4 rounded-xl p-3.5 text-sm font-medium ${
                formMessage.type === 'success'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {formMessage.text}
            </div>
          )}

          <form
            onSubmit={handleCreateOwner}
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Gurpreet Singh"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. gurpreet@travels.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Initial Password
              </label>
              <input
                type="password"
                placeholder="Set login password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {creating ? 'Creating Owner...' : 'Create Bus Owner'}
              </button>
            </div>
          </form>
        </section>

        {/* Bus Owners Management Table */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Bus Owners Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Activate or suspend bus owner accounts across the platform.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {owners.length} Owners
            </span>
          </div>

          {loading ? (
            <p className="py-6 text-center text-slate-500">
              Loading owners...
            </p>
          ) : owners.length === 0 ? (
            <p className="py-6 text-center text-slate-500">
              No bus owners registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="px-3 py-3">Owner</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3">Buses</th>
                    <th className="px-3 py-3">Conductors</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {owners.map((owner) => (
                    <tr key={owner.id} className="border-b last:border-0">
                      <td className="px-3 py-4 font-semibold text-slate-900">
                        {owner.name}
                      </td>
                      <td className="px-3 py-4">
                        <div className="text-slate-700">{owner.email}</div>
                        <div className="text-xs text-slate-500">
                          {owner.phone}
                        </div>
                      </td>
                      <td className="px-3 py-4 font-medium text-slate-700">
                        {owner.totalBuses}
                      </td>
                      <td className="px-3 py-4 font-medium text-slate-700">
                        {owner.totalConductors}
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            owner.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {owner.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          type="button"
                          disabled={togglingId === owner.id}
                          onClick={() => handleToggleOwnerStatus(owner)}
                          className={`text-sm font-semibold transition disabled:opacity-50 ${
                            owner.isActive
                              ? 'text-red-600 hover:text-red-800'
                              : 'text-green-600 hover:text-green-800'
                          }`}
                        >
                          {togglingId === owner.id
                            ? 'Updating...'
                            : owner.isActive
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* All Platform Users Directory */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Platform Users Directory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View all registered accounts by role.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['ALL', 'ADMIN', 'OWNER', 'CONDUCTOR', 'PASSENGER'] as const).map(
                (role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      roleFilter === role
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {role}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="px-3 py-3">ID</th>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Role</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="px-3 py-3 font-medium text-slate-500">
                      #{u.id}
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">
                      {u.name}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{u.email}</td>
                    <td className="px-3 py-3 text-slate-600">{u.phone}</td>
                    <td className="px-3 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard