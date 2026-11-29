import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { CatalogProvider } from './context/CatalogContext'
import MainLayout from './components/layout/MainLayout'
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
import AdminPage from './pages/AdminPage'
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
                <Route path="admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </CatalogProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
