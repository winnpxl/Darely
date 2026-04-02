import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomeScreen } from './screens/HomeScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SignUpScreen } from './screens/SignUpScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ChallengeDetailScreen } from './screens/ChallengeDetailScreen';
function App() {
    const { isAuthenticated, verifyAuth } = useAuthStore();
    useEffect(() => {
        verifyAuth();
    }, [verifyAuth]);
    return (_jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/signin", element: isAuthenticated ? _jsx(Navigate, { to: "/", replace: true }) : _jsx(SignInScreen, {}) }), _jsx(Route, { path: "/signup", element: isAuthenticated ? _jsx(Navigate, { to: "/", replace: true }) : _jsx(SignUpScreen, {}) }), _jsx(Route, { path: "/", element: _jsx(ProtectedRoute, { children: _jsx(HomeScreen, {}) }) }), _jsx(Route, { path: "/onboarding", element: _jsx(ProtectedRoute, { children: _jsx(OnboardingScreen, {}) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { children: _jsx(ProfileScreen, {}) }) }), _jsx(Route, { path: "/settings", element: _jsx(ProtectedRoute, { children: _jsx(SettingsScreen, {}) }) }), _jsx(Route, { path: "/challenge", element: _jsx(ProtectedRoute, { children: _jsx(ChallengeDetailScreen, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }));
}
export default App;
