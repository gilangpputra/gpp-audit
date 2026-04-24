import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import PesantrenListPage from './pages/PesantrenListPage'
import PesantrenDetailPage from './pages/PesantrenDetailPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const session = useAuthStore(s => s.session)
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/pesantren" replace />} />
        <Route path="/pesantren" element={<PesantrenListPage />} />
        <Route path="/pesantren/:id" element={<PesantrenDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/pesantren" replace />} />
    </Routes>
  )
}
