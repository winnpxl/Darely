import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuthStore();
    if (loading) {
        return (_jsx("div", { className: "flex items-center justify-center min-h-screen", children: _jsx("div", { className: "text-lg", children: "Loading..." }) }));
    }
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/signin", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
