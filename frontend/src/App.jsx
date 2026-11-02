import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import StorefrontLayout from './layout/StorefrontLayout.jsx'
import RequireAuth from './layout/RequireAuth.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductListPage from './pages/ProductListPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import OrderListPage from './pages/OrderListPage.jsx'
import OrderDetailPage from './pages/OrderDetailPage.jsx'
import FavouritesPage from './pages/FavouritesPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import BlogPage from './pages/BlogPage.jsx'
import StaticInfoPage from './pages/StaticInfoPage.jsx'
import StaffOrderDetailPage from './pages/staff/StaffOrderDetailPage.jsx'
import StaffOrderListPage from './pages/staff/StaffOrderListPage.jsx'
import PracticePage from './pages/PracticePage.jsx'

function NotFoundPage() {
  return (
    <section className="not-found">
      <p className="not-found-kicker">OOPS!</p>
      <h1>Page not found</h1>
      <p className="muted">That address is not on the NOVA shop.</p>
      <p><Link to="/" className="button-link">Back to Home</Link></p>
    </section>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/checkout"
              element={(
                <RequireAuth>
                  <CheckoutPage />
                </RequireAuth>
              )}
            />
            <Route
              path="/orders"
              element={(
                <RequireAuth>
                  <OrderListPage />
                </RequireAuth>
              )}
            />
            <Route
              path="/orders/:orderNo"
              element={(
                <RequireAuth>
                  <OrderDetailPage />
                </RequireAuth>
              )}
            />
            <Route
              path="/favourites"
              element={(
                <RequireAuth>
                  <FavouritesPage />
                </RequireAuth>
              )}
            />
            <Route
              path="/dashboard"
              element={(
                <RequireAuth>
                  <DashboardPage />
                </RequireAuth>
              )}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/faqs" element={<StaticInfoPage kind="faqs" />} />
            <Route path="/payment-info" element={<StaticInfoPage kind="payment" />} />
            <Route path="/shipping-info" element={<StaticInfoPage kind="shipping" />} />
            <Route path="/return-info" element={<StaticInfoPage kind="returns" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/staff/orders" element={<StaffOrderListPage />} />
          <Route path="/staff/orders/:orderNo" element={<StaffOrderDetailPage />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}
