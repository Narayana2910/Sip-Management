import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import './App.css'
import { AuthProvider, useAuthController } from './controllers/AuthController'
import LoginView from './views/LoginView'
import AdminShell from './views/layouts/AdminShell'
import DashboardView from './views/pages/DashboardView'
import FundsView from './views/pages/FundsView'
import InvestorsView from './views/pages/InvestorsView'
import SipsView from './views/pages/SipsView'

function ProtectedRoute() {
  const { isAuthenticated } = useAuthController()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

function PublicRoute() {
  const { isAuthenticated } = useAuthController()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginView />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AdminShell />}>
          <Route index element={<DashboardView />} />
          <Route path="dashboard" element={<Navigate to="/" replace />} />
          <Route path="funds" element={<FundsView />} />
          <Route path="investors" element={<InvestorsView />} />
          <Route path="sips" element={<SipsView />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
