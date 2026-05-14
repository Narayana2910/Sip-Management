import { NavLink, Outlet } from 'react-router-dom'
import { useAuthController } from '../../controllers/AuthController'

const navigationItems = [
  {
    to: '/',
    title: 'Dashboard',
    note: 'Overview',
  },
  {
    to: '/funds',
    title: 'Funds',
    note: 'Fund board',
  },
  {
    to: '/investors',
    title: 'Investors',
    note: 'Investor desk',
  },
  {
    to: '/sips',
    title: 'SIPs',
    note: 'SIP control',
  },
]

export default function AdminShell() {
  const { session, signOut } = useAuthController()

  return (
    <div className="app-frame">
      <div className="dashboard-shell">
        <aside className="sidebar">
          <div className="brand-lockup fade-up">
            <div className="brand-mark">ST</div>
            <strong>SIP Veritas</strong>
            <p className="sidebar-copy">Admin analytics workspace</p>
          </div>

          <div className="sidebar-section-label">Main Menu</div>
          <nav className="nav-list">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <span>{item.title}</span>
                <small>{item.note}</small>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-section-label">Session</div>
            <div className="admin-chip fade-up">
              <strong>{session?.user?.full_name}</strong>
              <div className="status-line">
                <span className="inline-dot" />
                <span>{session?.user?.email}</span>
              </div>
            </div>
            <button type="button" className="secondary-button" onClick={signOut}>
              Sign out
            </button>
          </div>
        </aside>

        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
