import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { CatalogProvider } from './context/CatalogContext'
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/admin/AdminLayout'
import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import RoomPage from './pages/RoomPage'
import ProductPage from './pages/ProductPage'
import InspirationPage from './pages/InspirationPage'
import ConsultationPage from './pages/ConsultationPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AccountPage from './pages/AccountPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminRoomsPage from './pages/admin/AdminRoomsPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminConsultationsPage from './pages/admin/AdminConsultationsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <CatalogProvider>
            <Routes>
              <Route element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="shop" element={<ShopPage />} />
                <Route path="rooms/:slug" element={<RoomPage />} />
                <Route path="products/:slug" element={<ProductPage />} />
                <Route path="product/:slug" element={<ProductPage />} />
                <Route path="inspiration" element={<InspirationPage />} />
                <Route path="consultation" element={<ConsultationPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="profile" element={<AccountPage />} />
                <Route path="account" element={<AccountPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="rooms" element={<AdminRoomsPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="consultations" element={<AdminConsultationsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
              </Route>
            </Routes>
          </CatalogProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
