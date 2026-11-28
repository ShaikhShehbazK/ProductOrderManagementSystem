import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, getDashboardPath } from '../context/AuthContext';

function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
