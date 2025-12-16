/* Header Component */

import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Search,
  Menu,
  ShoppingBag,
  Heart,
  ShoppingCart,
  PlusCircle,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useFavorites } from '@/hooks/use-favorites'
import { useSellerAuth } from '@/hooks/use-seller-auth'
import { useCompanySettings } from '@/hooks/use-company-settings'
import { useCart } from '@/hooks/use-cart'

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { favorites } = useFavorites()
  const { isAuthenticated, logout } = useSellerAuth()
  const { settings } = useCompanySettings()
  const { totalItems } = useCart()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery)}`)
      setIsMobileMenuOpen(false)
    }
  }

  // Clear search when navigating away, but keep if on index
  useEffect(() => {
    if (location.pathname !== '/') {
      setSearchQuery('')
    } else {
      const params = new URLSearchParams(location.search)
      const q = params.get('q')
      if (q) setSearchQuery(q)
    }
  }, [location])

  const navLinks = [
    { name: 'Início', path: '/' },
    { name: 'Sobre Nós', path: '/about' },
    { name: 'Contato', path: '/contact' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMobileMenuOpen(false)
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300 border-b border-transparent',
        isScrolled
          ? 'bg-white/80 backdrop-blur-md shadow-sm border-border'
          : 'bg-white border-b-border/40',
      )}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          {settings.logo ? (
            <img
              src={settings.logo}
              alt={settings.name}
              className="h-8 md:h-10 object-contain group-hover:scale-105 transition-transform"
            />
          ) : (
            <>
              <div className="bg-primary text-white p-1.5 rounded-md group-hover:scale-105 transition-transform">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground hidden sm:block">
                {settings.name.split(' ')[0]}
                <span className="text-primary">
                  {settings.name.split(' ').slice(1).join(' ')}
                </span>
              </span>
              <span className="font-bold text-xl tracking-tight text-foreground sm:hidden">
                {settings.name.split(' ')[0]}
              </span>
            </>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary relative group py-1',
                location.pathname === link.path
                  ? 'text-primary'
                  : 'text-muted-foreground',
              )}
            >
              {link.name}
              <span
                className={cn(
                  'absolute bottom-0 left-0 h-0.5 bg-primary transition-all duration-300 ease-out',
                  location.pathname === link.path
                    ? 'w-full'
                    : 'w-0 group-hover:w-full',
                )}
              />
            </Link>
          ))}
          {/* Seller Link */}
          {isAuthenticated ? (
            <>
              <Link
                to="/seller/create-order"
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary relative group py-1 flex items-center gap-1',
                  location.pathname === '/seller/create-order'
                    ? 'text-primary'
                    : 'text-muted-foreground',
                )}
              >
                <PlusCircle className="h-4 w-4" />
                Novo Pedido
              </Link>
              <Link
                to="/seller/dashboard"
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary relative group py-1',
                  location.pathname.startsWith('/seller') &&
                    location.pathname !== '/seller/create-order'
                    ? 'text-primary'
                    : 'text-muted-foreground',
                )}
              >
                Painel Interno
              </Link>
            </>
          ) : (
            <Link
              to="/seller/login"
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary relative group py-1',
                location.pathname === '/seller/login'
                  ? 'text-primary'
                  : 'text-muted-foreground',
              )}
            >
              Acesso Interno
            </Link>
          )}
        </nav>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-sm mx-4">
          <form onSubmit={handleSearch} className="relative w-full">
            <Input
              type="text"
              placeholder="Buscar produtos..."
              className="w-full pr-10 bg-secondary/10 border-transparent focus:bg-white focus:border-primary transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              className="absolute right-0 top-0 h-full text-muted-foreground hover:text-primary"
            >
              <Search className="h-4 w-4" />
            </Button>
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="hidden md:flex text-muted-foreground hover:text-destructive"
            >
              Sair
            </Button>
          )}

          <Link to="/favorites">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-primary hover:bg-primary/5"
            >
              <Heart
                className={cn(
                  'h-5 w-5',
                  favorites.length > 0 && 'fill-destructive stroke-destructive',
                )}
              />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
              )}
            </Button>
          </Link>

          {!isAuthenticated && (
            <Link to="/cart">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-primary hover:bg-primary/5"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-[10px] text-primary-foreground font-bold flex items-center justify-center rounded-full">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Button>
            </Link>
          )}

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader className="text-left mb-6">
                  <SheetTitle className="flex items-center gap-2">
                    {settings.logo ? (
                      <img
                        src={settings.logo}
                        alt={settings.name}
                        className="h-8 object-contain"
                      />
                    ) : (
                      <>
                        <div className="bg-primary text-white p-1.5 rounded-md">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                        {settings.name}
                      </>
                    )}
                  </SheetTitle>
                  <SheetDescription>Explore nossos produtos.</SheetDescription>
                </SheetHeader>

                <div className="flex flex-col gap-6">
                  <form onSubmit={handleSearch} className="relative w-full">
                    <Input
                      type="text"
                      placeholder="Buscar produtos..."
                      className="w-full pr-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      variant="ghost"
                      className="absolute right-0 top-0 h-full"
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </form>

                  <nav className="flex flex-col gap-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted',
                          location.pathname === link.path
                            ? 'text-primary bg-primary/10'
                            : 'text-foreground',
                        )}
                      >
                        {link.name}
                      </Link>
                    ))}

                    {!isAuthenticated && (
                      <Link
                        to="/cart"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted flex items-center gap-2"
                      >
                        Meu Carrinho
                        {totalItems > 0 && (
                          <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                            {totalItems}
                          </span>
                        )}
                      </Link>
                    )}

                    <div className="border-t border-border my-2" />

                    {isAuthenticated ? (
                      <>
                        <Link
                          to="/seller/create-order"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted flex items-center gap-2',
                            location.pathname === '/seller/create-order'
                              ? 'text-primary bg-primary/10'
                              : 'text-foreground',
                          )}
                        >
                          <PlusCircle className="h-4 w-4" />
                          Novo Pedido
                        </Link>
                        <Link
                          to="/seller/dashboard"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted',
                            location.pathname.startsWith('/seller') &&
                              location.pathname !== '/seller/create-order'
                              ? 'text-primary bg-primary/10'
                              : 'text-foreground',
                          )}
                        >
                          Painel Interno
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted text-left text-destructive"
                        >
                          Sair
                        </button>
                      </>
                    ) : (
                      <Link
                        to="/seller/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted',
                          location.pathname === '/seller/login'
                            ? 'text-primary bg-primary/10'
                            : 'text-foreground',
                        )}
                      >
                        Acesso Interno
                      </Link>
                    )}

                    <Link
                      to="/favorites"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-lg font-medium p-2 rounded-md transition-colors hover:bg-muted flex items-center gap-2"
                    >
                      Meus Favoritos
                      {favorites.length > 0 && (
                        <span className="bg-destructive text-white text-xs px-2 py-0.5 rounded-full">
                          {favorites.length}
                        </span>
                      )}
                    </Link>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
