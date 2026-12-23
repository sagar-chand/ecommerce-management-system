import { Route, Routes } from 'react-router-dom'
import StoreLayout from '../components/layout/StoreLayout'
import HomePage from '../features/catalog/pages/HomePage'
import ProductsPage from '../features/catalog/pages/ProductsPage'
import ProductDetailsPage from '../features/catalog/pages/ProductDetailsPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import ProfilePage from '../features/profile/pages/ProfilePage'
import CartPage from '../features/cart/pages/CartPage'
import CheckoutPage from '../features/checkout/pages/CheckoutPage'
import OrderHistoryPage from '../features/orders/pages/OrderHistoryPage'
import OrderDetailsPage from '../features/orders/pages/OrderDetailsPage'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import AdminLayout from '../components/layout/AdminLayout'
import AdminDashboardPage from '../features/admin/pages/DashboardPage'
import CustomersPage from '../features/admin/pages/CustomersPage'
import AdminCatalogPage from '../features/admin/pages/CatalogPage'
import AdminProductsPage from '../features/admin/pages/AdminProductsPage'
import AdminOrdersPage from '../features/admin/pages/OrdersPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrderHistoryPage />} />
          <Route path="orders/:id" element={<OrderDetailsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCatalogPage type="categories" />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="inventory" element={<AdminCatalogPage type="inventory" />} />
          </Route>
        </Route>
        <Route path="*" element={<section><h1>Page not found</h1></section>} />
      </Route>
    </Routes>
  )
}
