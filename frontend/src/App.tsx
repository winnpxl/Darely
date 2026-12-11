import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, Suspense, lazy } from 'react';
import { useAuthStore } from './stores/authStore';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UpdateNotification } from './components/UpdateNotification';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingSpinner } from './components/LoadingSpinner';
import { storageService } from './services/storageService';

// Lazy load screens for code splitting
const HomeScreen = lazy(() => import('./screens/HomeScreen').then(module => ({ default: module.HomeScreen })));
const SignInScreen = lazy(() => import('./screens/SignInScreen').then(module => ({ default: module.SignInScreen })));
const SignUpScreen = lazy(() => import('./screens/SignUpScreen').then(module => ({ default: module.SignUpScreen })));
const OnboardingScreen = lazy(() => import('./screens/OnboardingScreen').then(module => ({ default: module.OnboardingScreen })));
const ProfileScreen = lazy(() => import('./screens/ProfileScreen').then(module => ({ default: module.ProfileScreen })));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen').then(module => ({ default: module.SettingsScreen })));
const ChallengeDetailScreen = lazy(() => import('./screens/ChallengeDetailScreen').then(module => ({ default: module.ChallengeDetailScreen })));



function App() {
  const { isAuthenticated, verifyAuth } = useAuthStore();

  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Initialize storage service
    storageService.init().catch(console.error);

    void verifyAuth().finally(() => setChecking(false));
  }, [verifyAuth]);

  // Don't render routes until auth check is complete (avoids flash redirect to /signin)
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
              <LoadingSpinner size="large" />
            </div>
          }>
            <Routes>
              {/* Public routes */}
              <Route
                path="/signin"
                element={
                  isAuthenticated ? <Navigate to="/" replace /> : <SignInScreen />
                }
              />
              <Route
                path="/signup"
                element={
                  isAuthenticated ? <Navigate to="/" replace /> : <SignUpScreen />
                }
              />

              {/* Protected routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HomeScreen />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingScreen />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfileScreen />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsScreen />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/challenge"
                element={
                  <ProtectedRoute>
                    <ChallengeDetailScreen />
                  </ProtectedRoute>
                }
              />

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          {/* PWA Update Notification */}
          <UpdateNotification />
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
