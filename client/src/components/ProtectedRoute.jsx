import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../store/AuthContext.jsx'

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to={'/login?redirect=' + encodeURIComponent(location.pathname)} replace />
  if (roles?.length && !roles.includes(user.role)) return <Navigate to="/account" replace />
  return children
}

export default ProtectedRoute