import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAdminLoggedIn } = useAuth();
  const location = useLocation();

  // Check if it's an admin route
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (loading) {
    return <LoadingSpinner />;
  }

  // ✅ For admin routes, check admin token
  if (isAdminRoute) {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      return <Navigate to="/admin/auth/saudi/albaha/login" state={{ from: location.pathname }} replace />;
    }
    // Admin is logged in, allow access
    return children;
  }

  // ✅ For regular routes, check regular user
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Check if user has required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const roleRedirects = {
      admin: '/admin/dashboard',
      seller: '/seller',
      workshop: '/workshop',
      driver: '/driver',
      customer: '/'
    };
    return <Navigate to={roleRedirects[user.role] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;