import { Navigate, Outlet } from 'react-router-dom'
import { useSellerAuth } from '@/hooks/use-seller-auth'

export default function RequireAdmin() {
  const { isAuthenticated, isAdmin } = useSellerAuth()

  if (!isAuthenticated) {
    return <Navigate to="/seller/login" replace />
  }

  if (!isAdmin) {
    // Redirect to dashboard if authenticated but not admin
    return <Navigate to="/seller/dashboard" replace />
  }

  return <Outlet />
}
