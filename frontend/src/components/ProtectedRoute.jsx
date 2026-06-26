import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppShell from './AppShell';

const HOME_BY_ROLE = {
  ADMIN: '/admin',
  NORMAL: '/stores',
  STORE_OWNER: '/owner',
};

export default function ProtectedRoute({ children, allow }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allow && !allow.includes(user.role)) {
    return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
  }

  return <AppShell>{children}</AppShell>;
}
