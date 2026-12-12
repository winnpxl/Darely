import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuthStore();

  const { pathname } = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  if (user?.onboardingCompleted === false && pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }
  if (user?.onboardingCompleted && pathname === '/onboarding') {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};
