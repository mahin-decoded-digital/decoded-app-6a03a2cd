import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'owner' | 'walker';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const currentUser = useAuthStore(s => s.currentUser);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    if (currentUser.role === 'walker') {
      return <Navigate to="/walker/dashboard" replace />;
    }
    return <Navigate to="/discover" replace />;
  }

  return <>{children}</>;
}
