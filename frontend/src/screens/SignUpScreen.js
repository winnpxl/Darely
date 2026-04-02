import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
export const SignUpScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const { signup, error, loading } = useAuthStore();
    const navigate = useNavigate();
    const validateEmail = (email) => {
        // RFC 5322 simplified validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            setEmailError('Email is required');
            return false;
        }
        if (email.length > 255) {
            setEmailError('Email must be less than 255 characters');
            return false;
        }
        if (!emailRegex.test(email)) {
            setEmailError('Please enter a valid email address');
            return false;
        }
        setEmailError('');
        return true;
    };
    const validatePassword = (password) => {
        if (!password) {
            setPasswordError('Password is required');
            return false;
        }
        if (password.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            return false;
        }
        if (password.length > 128) {
            setPasswordError('Password must be less than 128 characters');
            return false;
        }
        setPasswordError('');
        return true;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const isEmailValid = validateEmail(email);
        const isPasswordValid = validatePassword(password);
        if (!isEmailValid || !isPasswordValid) {
            return;
        }
        try {
            await signup(email, password);
            navigate('/onboarding');
        }
        catch (err) {
            // Error is handled by the store
        }
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900", children: _jsx("div", { className: "w-full max-w-md", children: _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8", children: [_jsx("h1", { className: "text-3xl font-bold text-center mb-2", children: "Welcome to Darely" }), _jsx("p", { className: "text-center text-gray-600 dark:text-gray-400 mb-8", children: "Create your account to start your daily dare journey" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "email", className: "block text-sm font-medium mb-2", children: "Email" }), _jsx("input", { id: "email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), onBlur: () => validateEmail(email), className: "w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent", placeholder: "you@example.com", disabled: loading }), emailError && (_jsx("p", { className: "mt-1 text-sm text-red-600 dark:text-red-400", children: emailError }))] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "password", className: "block text-sm font-medium mb-2", children: "Password" }), _jsx("input", { id: "password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), onBlur: () => validatePassword(password), className: "w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent", placeholder: "At least 8 characters", disabled: loading }), passwordError && (_jsx("p", { className: "mt-1 text-sm text-red-600 dark:text-red-400", children: passwordError }))] }), error && (_jsx("div", { className: "p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800", children: _jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: error }) })), _jsx("button", { type: "submit", disabled: loading, className: "w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors touch-target", children: loading ? 'Creating account...' : 'Sign Up' })] }), _jsxs("p", { className: "mt-6 text-center text-sm text-gray-600 dark:text-gray-400", children: ["Already have an account?", ' ', _jsx(Link, { to: "/signin", className: "text-blue-600 hover:text-blue-700 font-medium", children: "Sign In" })] })] }) }) }));
};
