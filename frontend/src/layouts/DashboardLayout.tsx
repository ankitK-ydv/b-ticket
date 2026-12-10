import { useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { logout } from '../features/auth/authSlice'

type NavItem = {
  label: string
  to: string
}

const ROLE_CONFIG: Record<
  string,
  {
    portalName: string
    homePath: string
    badgeStyle: string
    dotColor: string
    links: NavItem[]
  }
> = {
  OWNER: {
    portalName: 'Fleet Owner',
    homePath: '/owner/dashboard',
    badgeStyle: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
    dotColor: 'bg-blue-400',
    links: [
      { label: 'Dashboard', to: '/owner/dashboard' },
      { label: 'Buses', to: '/owner/buses' },
      { label: 'Routes', to: '/owner/routes' },
      { label: 'Trips', to: '/owner/trips' },
      { label: 'Conductors', to: '/owner/conductors' },
      { label: 'Revenue', to: '/owner/revenue' },
    ],
  },
  PASSENGER: {
    portalName: 'Passenger',
    homePath: '/passenger/dashboard',
    badgeStyle: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    dotColor: 'bg-emerald-400',
    links: [
      { label: 'Book & Live Map', to: '/passenger/dashboard' },
    ],
  },
  CONDUCTOR: {
    portalName: 'Conductor Console',
    homePath: '/conductor/dashboard',
    badgeStyle: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    dotColor: 'bg-amber-400',
    links: [
      { label: 'Active Duty & GPS', to: '/conductor/dashboard' },
    ],
  },
  ADMIN: {
    portalName: 'Super Admin',
    homePath: '/admin/dashboard',
    badgeStyle: 'border-purple-500/30 bg-purple-500/10 text-purple-400',
    dotColor: 'bg-purple-400',
    links: [
      { label: 'System Control', to: '/admin/dashboard' },
    ],
  },
}

function DashboardLayout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const roleKey = user?.role || 'PASSENGER'
  const config = ROLE_CONFIG[roleKey] || ROLE_CONFIG.PASSENGER

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Identity + Portal Context */}
          <div className="flex items-center gap-3">
            <Link
              to={config.homePath}
              className="group flex items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 transition group-hover:scale-105">
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7h8m-8 4h8m-6 4h4M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                B-Ticket
              </span>
            </Link>

            <span className="hidden h-5 w-px bg-slate-700 sm:inline-block" />

            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium sm:inline-flex ${config.badgeStyle}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
              {config.portalName}
            </span>
          </div>

          {/* Center: Role-Specific Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex">
            {config.links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-400 shadow-sm ring-1 ring-blue-500/30'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: User Profile Pill + Logout + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border border-slate-800 bg-slate-950/60 py-1 pl-1.5 pr-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-xs font-bold text-white">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold leading-tight text-slate-100">
                  {user?.name || 'User'}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {user?.role}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-600 hover:text-white"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
              aria-label="Toggle Menu"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800 bg-slate-900 px-4 py-3 md:hidden">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-xs text-slate-400">Signed in as</span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${config.badgeStyle}`}
              >
                {config.portalName}
              </span>
            </div>
            <nav className="flex flex-col gap-1">
              {config.links.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-400'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      {/* Main Content */}
      <main className="w-full">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout