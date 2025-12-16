import { useContext } from 'react'
import { SellerContext } from '@/contexts/SellerContext'

export function useSellerAuth() {
  const context = useContext(SellerContext)
  if (context === undefined) {
    throw new Error('useSellerAuth must be used within a SellerProvider')
  }
  return context
}
