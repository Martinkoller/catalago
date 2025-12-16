/* Main App Component - Routes Configuration */

import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Layout from './components/Layout'
import Index from './pages/Index'
import ProductDetail from './pages/ProductDetail'
import Contact from './pages/Contact'
import About from './pages/About'
import Favorites from './pages/Favorites'
import Cart from './pages/Cart'
import NotFound from './pages/NotFound'
import { SellerProvider } from '@/contexts/SellerContext'
import { CartProvider } from '@/hooks/use-cart'
import SellerLogin from '@/pages/seller/SellerLogin'
import ForgotPassword from '@/pages/seller/ForgotPassword'
import ResetPassword from '@/pages/seller/ResetPassword'
import SellerDashboard from '@/pages/seller/SellerDashboard'
import CreateOrder from '@/pages/seller/CreateOrder'
import RegisterClient from '@/pages/seller/RegisterClient'
import OrderHistory from '@/pages/seller/OrderHistory'
import OrderDetail from '@/pages/seller/OrderDetail'
import CatalogSettings from '@/pages/admin/CatalogSettings'
import CategoryManagement from '@/pages/admin/CategoryManagement'
import ProductManagement from '@/pages/admin/ProductManagement'
import ProductForm from '@/pages/admin/ProductForm'
import SellerManagement from '@/pages/admin/SellerManagement'
import AccessAudit from '@/pages/admin/AccessAudit'
import CompanySettingsPage from '@/pages/admin/CompanySettings'
import ApiSettings from '@/pages/admin/ApiSettings'
import BannerManagement from '@/pages/admin/BannerManagement'
import SellerLayout from '@/components/SellerLayout'
import RequireAdmin from '@/components/RequireAdmin'
import { useCompanySettings } from '@/hooks/use-company-settings'

function ThemeApplicator() {
  const { settings } = useCompanySettings()

  useEffect(() => {
    // Remove all theme classes
    document.body.classList.remove(
      'theme-blue',
      'theme-green',
      'theme-purple',
      'theme-orange',
      'theme-rose',
    )
    // Add selected theme
    if (settings.theme) {
      document.body.classList.add(settings.theme)
    }
  }, [settings.theme])

  return null
}

const App = () => (
  <BrowserRouter
    future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
  >
    <ThemeApplicator />
    <TooltipProvider>
      <CartProvider>
        <SellerProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/cart" element={<Cart />} />

              {/* Public/Internal Login */}
              <Route path="/seller/login" element={<SellerLogin />} />
              <Route
                path="/seller/forgot-password"
                element={<ForgotPassword />}
              />
              <Route
                path="/seller/reset-password"
                element={<ResetPassword />}
              />

              {/* Authenticated Internal Routes */}
              <Route element={<SellerLayout />}>
                {/* Common Routes (Seller & Admin) */}
                <Route path="/seller/dashboard" element={<SellerDashboard />} />
                <Route path="/seller/create-order" element={<CreateOrder />} />
                <Route
                  path="/seller/register-client"
                  element={<RegisterClient />}
                />
                <Route path="/seller/orders" element={<OrderHistory />} />
                <Route path="/seller/orders/:id" element={<OrderDetail />} />

                {/* Admin Only Routes */}
                <Route element={<RequireAdmin />}>
                  {/* Product, Category & Banner Management */}
                  <Route
                    path="/admin/products"
                    element={<ProductManagement />}
                  />
                  <Route path="/admin/products/new" element={<ProductForm />} />
                  <Route path="/admin/products/:id" element={<ProductForm />} />
                  <Route
                    path="/admin/categories"
                    element={<CategoryManagement />}
                  />
                  <Route path="/admin/banners" element={<BannerManagement />} />

                  {/* Settings & User Management */}
                  <Route
                    path="/admin/catalog-settings"
                    element={<CatalogSettings />}
                  />
                  <Route
                    path="/admin/company-settings"
                    element={<CompanySettingsPage />}
                  />
                  <Route path="/admin/sellers" element={<SellerManagement />} />
                  {/* User Management (Alias to Sellers for now, but explicit route per spec) */}
                  <Route
                    path="/admin/user-management"
                    element={<SellerManagement />}
                  />
                  <Route path="/admin/access-audit" element={<AccessAudit />} />
                  <Route path="/admin/api-settings" element={<ApiSettings />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SellerProvider>
      </CartProvider>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
