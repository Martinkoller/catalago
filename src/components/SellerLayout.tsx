import { Navigate, Outlet } from 'react-router-dom'
import { useSellerAuth } from '@/hooks/use-seller-auth'

export default function SellerLayout() {
  const { isAuthenticated } = useSellerAuth()

  if (!isAuthenticated) {
    return <Navigate to="/seller/login" replace />
  }

  return <Outlet />
}
