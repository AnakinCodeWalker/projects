import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({ role, children }) => {
  const user = useSelector((state) => state.profile.user)
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/dashboard/profile" replace />
  return children
}
export default ProtectedRoute
