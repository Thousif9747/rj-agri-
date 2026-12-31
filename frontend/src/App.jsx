import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { LanguageProvider } from './context/LanguageContext'
import MainLayout from './components/layout/MainLayout'
import Spinner from './components/ui/Spinner'

const AdminLayout = lazy(() => import('./components/layout/AdminLayout'))
const DeliveryLayout = lazy(() => import('./components/layout/DeliveryLayout'))
import Login from './pages/Login'
import TermsOfService from './pages/TermsOfService'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Home from './pages/customer/Home'
import Categories from './pages/customer/Categories'
import Account from './pages/customer/Account'
import BulkEnquiry from './pages/customer/BulkEnquiry'
import Support from './pages/customer/Support'
import About from './pages/customer/About'
import Contact from './pages/customer/Contact'
import ProductListing from './pages/customer/ProductListing'
import ProductDetails from './pages/customer/ProductDetails'
import Cart from './pages/customer/Cart'
import Checkout from './pages/customer/Checkout'
import Offers from './pages/customer/Offers'
import MyOrders from './pages/customer/MyOrders'
import OrderTracking from './pages/customer/OrderTracking'
import OrderPlaced from './pages/customer/OrderPlaced'
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const CategoriesManagement = lazy(() => import('./pages/admin/CategoriesManagement'))
const OrdersManagement = lazy(() => import('./pages/admin/OrdersManagement'))
const ProductsManagement = lazy(() => import('./pages/admin/ProductsManagement'))
const InventoryManagement = lazy(() => import('./pages/admin/InventoryManagement'))
const UsersManagement = lazy(() => import('./pages/admin/UsersManagement'))
const OffersManagement = lazy(() => import('./pages/admin/OffersManagement'))
const OfferFormPage = lazy(() => import('./pages/admin/OfferFormPage'))
const PaymentSettings = lazy(() => import('./pages/admin/PaymentSettings'))
const DeliveryDashboard = lazy(() => import('./pages/delivery/DeliveryDashboard'))
const DeliveryOrderDetail = lazy(() => import('./pages/delivery/DeliveryOrderDetail'))
const DeliveryHistory = lazy(() => import('./pages/delivery/DeliveryHistory'))
const DeliveryPartnerTracking = lazy(() => import('./pages/admin/DeliveryPartnerTracking'))
const ProductCreatePage = lazy(() => import('./pages/admin/ProductCreatePage'))
const ProductEditPage = lazy(() => import('./pages/admin/ProductEditPage'))
const ReturnManagement = lazy(() => import('./pages/admin/ReturnManagement'))
const AdvertisementsManagement = lazy(() => import('./pages/admin/AdvertisementsManagement'))
const BillGenerator = lazy(() => import('./pages/admin/BillGenerator'))
const AnnouncementsManagement = lazy(() => import('./pages/admin/AnnouncementsManagement'))
const FestivalThemesManagement = lazy(() => import('./pages/admin/FestivalThemesManagement'))

function isAdminPreviewMode() {
  return import.meta.env.DEV && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('admin_preview') === '1'
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (!user) {
    if (isAdminPreviewMode()) {
      return children
    }
    sessionStorage.setItem('redirect_after_login', `${location.pathname}${location.search}`)
    return <Navigate to={adminOnly || location.pathname.startsWith('/delivery') ? '/staff/login' : '/'} replace />
  }
  if (adminOnly && user.role !== 'ADM') return <Navigate to="/" replace />
  return children
}

// Delivery partners stay in their operational workspace. Administrators may
// visit the customer storefront to preview the live shopping experience.
function CustomerRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (user?.role === 'DLV') return <Navigate to="/delivery" replace />
  return children
}

function AdminLoginRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (user?.role === 'ADM') return <Navigate to="/admin" replace />
  return children
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace />
  if (user.role === 'ADM') return <Navigate to="/admin" replace />
  if (user.role === 'DLV') return <Navigate to="/delivery" replace />
  return <Navigate to="/" replace />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Spinner /></div>}>
      <Routes>
      <Route path="/staff/login" element={<AdminLoginRoute><Login /></AdminLoginRoute>} />
      <Route path="/login" element={<Navigate to="/staff/login" replace />} />
      <Route path="/signup" element={<Navigate to="/staff/login" replace />} />
      <Route element={<CustomerRoute><MainLayout /></CustomerRoute>}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/search" element={<ProductListing />} />
        <Route path="/account" element={<Account />} />
        <Route path="/bulk-enquiry" element={<BulkEnquiry />} />
        <Route path="/support" element={<Support />} />
        <Route path="/products" element={<ProductListing />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/orders/:id" element={<OrderTracking />} />
        <Route path="/order-placed/:id" element={<OrderPlaced />} />
      </Route>
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="categories" element={<CategoriesManagement />} />
        <Route path="orders" element={<OrdersManagement />} />
        <Route path="products" element={<ProductsManagement />} />
        <Route path="products/new" element={<ProductCreatePage />} />
        <Route path="products/:slug/edit" element={<ProductEditPage />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="users" element={<UsersManagement />} />
        <Route path="offers" element={<OffersManagement />} />
        <Route path="offers/new" element={<OfferFormPage />} />
        <Route path="offers/:id/edit" element={<OfferFormPage />} />
        <Route path="payment-settings" element={<PaymentSettings />} />
        <Route path="delivery-partners" element={<DeliveryPartnerTracking />} />
        <Route path="returns" element={<ReturnManagement />} />
        <Route path="advertisements" element={<AdvertisementsManagement />} />
        <Route path="announcements" element={<AnnouncementsManagement />} />
        <Route path="festival-themes" element={<FestivalThemesManagement />} />
        <Route path="bill-generator" element={<BillGenerator />} />
      </Route>
      <Route path="/delivery" element={<ProtectedRoute><DeliveryLayout /></ProtectedRoute>}>
        <Route index element={<DeliveryDashboard />} />
        <Route path="orders/:id" element={<DeliveryOrderDetail />} />
        <Route path="history" element={<DeliveryHistory />} />
      </Route>
        <Route path="/forgot-password" element={<Navigate to="/" replace />} />
        <Route path="/verify-email" element={<Navigate to="/" replace />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="*" element={<RoleRedirect />} />
      </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  )
}
