import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, Suspense, lazy } from 'react';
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
    const { isAuthenticated, verifyAuth, loading } = useAuthStore();
    useEffect(() => {
        // Initialize storage service
        storageService.init().catch(console.error);
        verifyAuth();
    }, [verifyAuth]);
    // Don't render routes until auth check is complete (avoids flash redirect to /signin)
    if (loading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center", children: _jsx(LoadingSpinner, { size: "large" }) }));
    }
    return (_jsx(ErrorBoundary, { children: _jsx(ThemeProvider, { children: _jsxs(BrowserRouter, { children: [_jsx(Suspense, { fallback: _jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center", children: _jsx(LoadingSpinner, { size: "large" }) }), children: _jsxs(Routes, { children: [_jsx(Route, { path: "/signin", element: isAuthenticated ? _jsx(Navigate, { to: "/", replace: true }) : _jsx(SignInScreen, {}) }), _jsx(Route, { path: "/signup", element: isAuthenticated ? _jsx(Navigate, { to: "/", replace: true }) : _jsx(SignUpScreen, {}) }), _jsx(Route, { path: "/", element: _jsx(ProtectedRoute, { children: _jsx(HomeScreen, {}) }) }), _jsx(Route, { path: "/onboarding", element: _jsx(ProtectedRoute, { children: _jsx(OnboardingScreen, {}) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { children: _jsx(ProfileScreen, {}) }) }), _jsx(Route, { path: "/settings", element: _jsx(ProtectedRoute, { children: _jsx(SettingsScreen, {}) }) }), _jsx(Route, { path: "/challenge", element: _jsx(ProtectedRoute, { children: _jsx(ChallengeDetailScreen, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }), _jsx(UpdateNotification, {})] }) }) }));
}
export default App;
