import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, Suspense, lazy } from 'react';
import { useAuthStore } from './stores/authStore';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UpdateNotification } from './components/UpdateNotification';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingSpinner } from './components/LoadingSpinner';
import { storageService } from './services/storageService';

const HomeScreen = lazy(() => import('./screens/HomeScreen').then(module => ({ default: module.HomeScreen })));
const SignInScreen = lazy(() => import('./screens/SignInScreen').then(module => ({ default: module.SignInScreen })));
const SignUpScreen = lazy(() => import('./screens/SignUpScreen').then(module => ({ default: module.SignUpScreen })));
const OnboardingScreen = lazy(() => import('./screens/OnboardingScreen').then(module => ({ default: module.OnboardingScreen })));
const ProfileScreen = lazy(() => import('./screens/ProfileScreen').then(module => ({ default: module.ProfileScreen })));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen').then(module => ({ default: module.SettingsScreen })));
const ChallengeDetailScreen = lazy(() => import('./screens/ChallengeDetailScreen').then(module => ({ default: module.ChallengeDetailScreen })));

function App() {
  const { isAuthenticated, verifyAuth, loading } = useAuthStore();

  useEffect(() => {
    storageService.init().catch(console.error);
    verifyAuth();
  }, [verifyAuth]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}><LoadingSpinner size="large" /></div>}>
            <Routes>
              <Route path="/signin" element={isAuthenticated ? <Navigate to="/" replace /> : <SignInScreen />} />
              <Route path="/signup" element={isAuthenticated ? <Navigate to="/" replace /> : <SignUpScreen />} />
              <Route path="/" element={<ProtectedRoute><HomeScreen /></ProtectedRoute>} />
              <Route path="/onboarding" element={<ProtectedRoute><OnboardingScreen /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsScreen /></ProtectedRoute>} />
              <Route path="/challenge" element={<ProtectedRoute><ChallengeDetailScreen /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <UpdateNotification />
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;


