import { createContext, useState, useEffect, ReactNode } from 'react'

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'seller'
}

interface SellerContextType {
  isAuthenticated: boolean
  login: (email: string) => Promise<boolean>
  logout: () => void
  user: User | null
  isAdmin: boolean
}

export const SellerContext = createContext<SellerContextType | undefined>(
  undefined,
)

export function SellerProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('seller_user')
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
        setIsAuthenticated(true)
      } catch (e) {
        localStorage.removeItem('seller_user')
      }
    }
  }, [])

  const login = async (email: string) => {
    return new Promise<boolean>((resolve, reject) => {
      setTimeout(() => {
        // Find user in sellers list to get real role
        const storedSellers = localStorage.getItem('sellers')
        let foundUser: User | null = null

        if (storedSellers) {
          try {
            const sellers = JSON.parse(storedSellers)
            const match = sellers.find(
              (s: any) => s.email === email && s.active,
            )
            if (match) {
              foundUser = {
                id: match.id,
                name: match.name,
                email: match.email,
                role: match.role,
              }
            }
          } catch (e) {
            console.error('Error parsing sellers', e)
          }
        }

        // Fallback for demo if no sellers in LS (should not happen if app initialized correctly)
        // or for testing specific emails if needed.
        if (!foundUser) {
          // For resilience in this demo environment:
          if (email === 'admin@admin') {
            foundUser = {
              id: 'admin-fallback',
              name: 'Administrador',
              email,
              role: 'admin',
            }
          } else {
            // Default to seller for other emails if not found in list (Mock behavior)
            foundUser = {
              id: 'temp-id',
              name: 'Vendedor Temporário',
              email,
              role: 'seller',
            }
          }
        }

        localStorage.setItem('seller_user', JSON.stringify(foundUser))
        setUser(foundUser)
        setIsAuthenticated(true)
        resolve(true)
      }, 500)
    })
  }

  const logout = () => {
    localStorage.removeItem('seller_user')
    setUser(null)
    setIsAuthenticated(false)
  }

  const isAdmin = user?.role === 'admin'

  return (
    <SellerContext.Provider
      value={{ isAuthenticated, login, logout, user, isAdmin }}
    >
      {children}
    </SellerContext.Provider>
  )
}
