import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth, getDashboardPath } from './context/AuthContext';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import UserDashboard from './pages/user/UserDashboard';
import Products from './pages/user/Products';
import Cart from './pages/user/Cart';
import Addresses from './pages/user/Addresses';
import MyOrders from './pages/user/MyOrders';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageProducts from './pages/admin/ManageProducts';
import ManageInventory from './pages/admin/ManageInventory';

import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import ManageCategories from './pages/superadmin/ManageCategories';
import ManageUsers from './pages/superadmin/ManageUsers';
import AllOrders from './pages/superadmin/AllOrders';

function App() {
  const { user } = useAuth();
  const homePath = user ? getDashboardPath(user.role) : '/login';

  return (
    <>
      <Navbar />

      <div className="container py-4">
        <Routes>
          <Route path="/" element={<Navigate to={homePath} replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPER_ADMIN']} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/products" element={<Products />} />
            <Route path="/user/cart" element={<Cart />} />
            <Route path="/user/addresses" element={<Addresses />} />
            <Route path="/user/orders" element={<MyOrders />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<ManageProducts />} />
            <Route path="/admin/inventory" element={<ManageInventory />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
            <Route path="/super-admin/categories" element={<ManageCategories />} />
            <Route path="/super-admin/users" element={<ManageUsers />} />
            <Route path="/super-admin/orders" element={<AllOrders />} />
          </Route>

          <Route path="*" element={<h4 className="text-center text-muted">Page not found</h4>} />
        </Routes>
      </div>
    </>
  );
}

export default App;
