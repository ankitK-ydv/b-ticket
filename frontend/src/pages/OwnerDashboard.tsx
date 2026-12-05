import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'
import LiveBusMap, { type LiveTripPin } from '../components/LiveBusMap'

interface OwnerStats {
  buses: number
  routes: number
  trips: number
}

function OwnerDashboard() {
  const [stats, setStats] = useState<OwnerStats>({
    buses: 0,
    routes: 0,
    trips: 0,
  })

  const [liveTrips, setLiveTrips] = useState<LiveTripPin[]>([])
  const [focusedTripId, setFocusedTripId] = useState<number | null>(null)

  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchLiveFleet = useCallback(async () => {
    try {
      const res = await api.get<LiveTripPin[]>('/trips/owner/live')
      setLiveTrips(res.data)
    } catch (err) {
      console.error('Owner live fleet error:', err)
    }
  }, [])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [busResponse, routeResponse, tripResponse] = await Promise.all([
          api.get('/bus/my'),
          api.get('/routes/my'),
          api.get('/trips/my'),
        ])

        setStats({
          buses: busResponse.data.length,
          routes: routeResponse.data.length,
          trips: tripResponse.data.length,
        })
      } catch (err) {
        console.error('Dashboard error:', err)
        setError('Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    void fetchDashboardData()
    void fetchLiveFleet()

    const interval = setInterval(() => {
      void fetchLiveFleet()
    }, 5000)

    return () => clearInterval(interval)
  }, [fetchLiveFleet])

  const statCards = [
    { title: 'Total Buses', value: stats.buses },
    { title: 'Total Routes', value: stats.routes },
    { title: 'Total Trips', value: stats.trips },
  ]

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-600 p-8 text-white shadow-lg">
          <p className="text-sm text-blue-100">B-Ticket Management</p>

          <h1 className="mt-2 text-3xl font-bold">Owner Dashboard</h1>

          <p className="mt-2 text-blue-100">
            Manage your buses, routes, daily operations, and track live fleet locations.
          </p>
        </div>

        {error && <p className="mt-5 text-red-600">{error}</p>}

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-slate-500">{card.title}</p>

              <p className="mt-2 text-3xl font-bold text-blue-600">
                {loading ? '...' : card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Live Fleet Map Section */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                <h2 className="text-xl font-bold text-slate-900">
                  Live Fleet Location
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Real-time GPS tracking from assigned conductors (auto-refreshes every 5s).
              </p>
            </div>

            <span className="rounded-full bg-green-50 px-3.5 py-1.5 text-sm font-semibold text-green-700">
              {liveTrips.length} Active {liveTrips.length === 1 ? 'Bus' : 'Buses'}
            </span>
          </div>

          <LiveBusMap
            trips={liveTrips}
            selectedTripId={focusedTripId}
            heightClass="h-96"
          />

          {liveTrips.length === 0 ? (
            <p className="mt-4 text-center text-sm text-slate-500">
              No buses are currently broadcasting live GPS. Once a conductor starts a trip, the bus pin will appear here.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {liveTrips.map((trip) => (
                <button
                  key={trip.tripId}
                  type="button"
                  onClick={() => setFocusedTripId(trip.tripId)}
                  className={`rounded-xl border p-4 text-left transition ${
                    focusedTripId === trip.tripId
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {trip.bus?.busNumber ?? `Trip #${trip.tripId}`}
                    </span>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                      LIVE
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {trip.route?.name} ({trip.routeDirection?.name})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Conductor: {trip.conductor?.name ?? 'N/A'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Bus Management */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Bus Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Add, update and manage your buses.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/owner/buses')}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Manage Buses
              </button>

              <button
                onClick={() => navigate('/owner/buses?action=add')}
                className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                + Add Bus
              </button>
            </div>
          </div>

          {/* Route Management */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Route Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Create and manage your bus routes.
            </p>
            <button
              onClick={() => navigate('/owner/routes')}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Manage Routes
            </button>
          </div>

          {/* Trip Management */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Trip Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Schedule and manage daily trips.
            </p>

            <button
              onClick={() => navigate('/owner/trips')}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Manage Trips
            </button>
          </div>

          {/* Conductor Management */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Conductor Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Add and manage your conductors.
            </p>
            <button
              onClick={() => navigate('/owner/conductors')}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Manage Conductors
            </button>
          </div>

          {/* Revenue Reports */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Revenue Reports
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Track bookings and revenue.
            </p>
            <button
              onClick={() => navigate('/owner/revenue')}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OwnerDashboard