import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';
import AuthLayout from './layouts/AuthLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ResetPassword from './pages/auth/ResetPassword';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminWorkshops from './pages/admin/AdminWorkshops';
import AdminDrivers from './pages/admin/AdminDrivers';
import AdminTransport from './pages/admin/AdminTransport';
import AdminReports from './pages/admin/AdminReports';

// Customer Pages
import Home from './pages/customer/Home';
import Products from './pages/customer/Products';
import ProductDetails from './pages/customer/ProductDetails';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Orders from './pages/customer/Orders';
import OrderDetails from './pages/customer/OrderDetails';
import Profile from './pages/customer/Profile';
import VehicleManagement from './pages/customer/VehicleManagement';
import Wishlist from './pages/customer/Wishlist';
import TransportRequest from './pages/customer/TransportRequest';
import WorkshopBooking from './pages/customer/WorkshopBooking';

// Seller Pages
import SellerDashboard from './pages/seller/SellerDashboard';
import SellerProducts from './pages/seller/SellerProducts';
import SellerOrders from './pages/seller/SellerOrders';
import SellerProfile from './pages/seller/SellerProfile';

// Workshop Pages
import WorkshopDashboard from './pages/workshop/WorkshopDashboard';
import WorkshopServices from './pages/workshop/WorkshopServices';
import WorkshopBookings from './pages/workshop/WorkshopBookings';
import WorkshopProfile from './pages/workshop/WorkshopProfile';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import DriverTransport from './pages/driver/DriverTransport';
import DriverProfile from './pages/driver/DriverProfile';

const AppRoutes = () => {
  return (
    <Routes>
      {/* ============================================ */}
      {/* ADMIN ROUTES - MUST BE FIRST */}
      {/* ============================================ */}

      {/* Admin Login - Public */}
      <Route path="/admin/auth/saudi/albaha/login" element={<AdminLogin />} />

      {/* Admin Dashboard - Protected */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="workshops" element={<AdminWorkshops />} />
        <Route path="drivers" element={<AdminDrivers />} />
        <Route path="transport" element={<AdminTransport />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Redirect old admin route */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />

      {/* ============================================ */}
      {/* AUTH ROUTES */}
      {/* ============================================ */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* ============================================ */}
      {/* MAIN LAYOUT (Customer) */}
      {/* ============================================ */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        } />
        <Route path="/orders/:id" element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/vehicles" element={
          <ProtectedRoute>
            <VehicleManagement />
          </ProtectedRoute>
        } />
        <Route path="/wishlist" element={
          <ProtectedRoute>
            <Wishlist />
          </ProtectedRoute>
        } />
        <Route path="/transport-request" element={
          <ProtectedRoute>
            <TransportRequest />
          </ProtectedRoute>
        } />
        <Route path="/workshop-booking" element={
          <ProtectedRoute>
            <WorkshopBooking />
          </ProtectedRoute>
        } />
      </Route>

      {/* ============================================ */}
      {/* SELLER DASHBOARD */}
      {/* ============================================ */}
      <Route path="/seller" element={
        <ProtectedRoute allowedRoles={['seller', 'admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<SellerDashboard />} />
        <Route path="products" element={<SellerProducts />} />
        <Route path="orders" element={<SellerOrders />} />
        <Route path="profile" element={<SellerProfile />} />
      </Route>

      {/* ============================================ */}
      {/* WORKSHOP DASHBOARD */}
      {/* ============================================ */}
      <Route path="/workshop" element={
        <ProtectedRoute allowedRoles={['workshop', 'admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<WorkshopDashboard />} />
        <Route path="services" element={<WorkshopServices />} />
        <Route path="bookings" element={<WorkshopBookings />} />
        <Route path="profile" element={<WorkshopProfile />} />
      </Route>

      {/* ============================================ */}
      {/* DRIVER DASHBOARD */}
      {/* ============================================ */}
      <Route path="/driver" element={
        <ProtectedRoute allowedRoles={['driver', 'admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<DriverDashboard />} />
        <Route path="transports" element={<DriverTransport />} />
        <Route path="profile" element={<DriverProfile />} />
      </Route>

      {/* ============================================ */}
      {/* CATCH ALL - 404 */}
      {/* ============================================ */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;