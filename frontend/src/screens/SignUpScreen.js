import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
export const SignUpScreen = () => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const { signup, error, loading } = useAuthStore();
    const navigate = useNavigate();
    useEffect(() => {
        document.title = 'Darely | Sign Up';
    }, []);
    const validateEmail = (email) => {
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
        if (!isEmailValid || !isPasswordValid || !agreeToTerms) {
            return;
        }
        try {
            await signup(email, password);
            setShowSuccess(true);
            setTimeout(() => {
                navigate('/onboarding');
            }, 2000);
        }
        catch (err) {
            // Error is handled by the store
        }
    };
    const handleSocialLogin = (provider) => {
        // TODO: Implement social login
        console.log(`${provider} login not implemented yet`);
    };
    if (showSuccess) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center p-4 bg-white dark:bg-gray-900", children: _jsx("div", { className: "w-full max-w-md", children: _jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-2xl font-semibold text-gray-900 dark:text-white mb-2", children: "Create your account" }), _jsx("p", { className: "text-gray-500 dark:text-gray-400 mb-12", children: "Provide your full name, email, and password to create your account and get started." }), _jsx("div", { className: "mb-8", children: _jsxs("div", { className: "relative mx-auto w-24 h-24", children: [_jsx("div", { className: "absolute inset-0 rounded-full bg-green-100 dark:bg-green-900/20 animate-pulse" }), _jsx("div", { className: "absolute inset-2 rounded-full bg-green-500 flex items-center justify-center", children: _jsx("svg", { className: "w-8 h-8 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 3, d: "M5 13l4 4L19 7" }) }) })] }) }), _jsx("h2", { className: "text-2xl font-semibold text-gray-900 dark:text-white mb-2", children: "Successful!" }), _jsx("p", { className: "text-gray-500 dark:text-gray-400 mb-8", children: "Your account is created successfully and ready now." }), _jsx("button", { onClick: () => navigate('/onboarding'), className: "w-full py-4 px-6 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors", children: "Browse Home" })] }) }) }));
    }
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center p-4 bg-white dark:bg-gray-900", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-2xl font-semibold text-gray-900 dark:text-white mb-2", children: "Create a Darely\u2122 account" }), _jsx("p", { className: "text-gray-500 dark:text-gray-400", children: "Provide your full name, email, and password to create your account and get started." })] }), _jsxs("div", { className: "flex gap-4 mb-6", children: [_jsxs("button", { onClick: () => handleSocialLogin('google'), className: "flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors", children: [_jsxs("svg", { className: "w-5 h-5", viewBox: "0 0 24 24", children: [_jsx("path", { fill: "#4285F4", d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" }), _jsx("path", { fill: "#34A853", d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" }), _jsx("path", { fill: "#FBBC05", d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" }), _jsx("path", { fill: "#EA4335", d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" })] }), _jsx("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-300", children: "Google" })] }), _jsxs("button", { onClick: () => handleSocialLogin('apple'), className: "flex-1 flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors", children: [_jsx("svg", { className: "w-5 h-5 text-gray-900 dark:text-white", fill: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { d: "M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" }) }), _jsx("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-300", children: "Apple" })] })] }), _jsx("div", { className: "text-center text-gray-500 dark:text-gray-400 mb-6", children: "or" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm text-gray-600 dark:text-gray-400 mb-1", children: "Full Name" }), _jsx("input", { type: "text", value: fullName, onChange: (e) => setFullName(e.target.value), className: "w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700 transition-colors text-gray-900 dark:text-white", placeholder: "Sanjay Kushwaha", disabled: loading })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm text-gray-600 dark:text-gray-400 mb-1", children: "Email Address" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), onBlur: () => validateEmail(email), className: "w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700 transition-colors text-gray-900 dark:text-white", placeholder: "Sanjay.Kushwaha@gmail.com", disabled: loading }), emailError && (_jsx("p", { className: "mt-1 text-sm text-red-600 dark:text-red-400", children: emailError }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm text-gray-600 dark:text-gray-400 mb-1", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: showPassword ? 'text' : 'password', value: password, onChange: (e) => setPassword(e.target.value), onBlur: () => validatePassword(password), className: "w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700 transition-colors text-gray-900 dark:text-white pr-12", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", disabled: loading }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300", children: showPassword ? (_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" }) })) : (_jsxs("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" })] })) })] }), passwordError && (_jsx("p", { className: "mt-1 text-sm text-red-600 dark:text-red-400", children: passwordError }))] }), _jsxs("div", { className: "flex items-start gap-3 py-2", children: [_jsx("button", { type: "button", onClick: () => setAgreeToTerms(!agreeToTerms), className: `flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${agreeToTerms
                                        ? 'bg-black dark:bg-white border-black dark:border-white'
                                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`, children: agreeToTerms && (_jsx("svg", { className: "w-3 h-3 text-white dark:text-black", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 3, d: "M5 13l4 4L19 7" }) })) }), _jsxs("span", { className: "text-sm text-gray-600 dark:text-gray-400", children: ["I agree to the ", _jsx(Link, { to: "/terms", className: "text-blue-600 dark:text-blue-400 hover:underline", children: "Terms" }), " & ", _jsx(Link, { to: "/privacy", className: "text-blue-600 dark:text-blue-400 hover:underline", children: "Privacy Policy" })] })] }), error && (_jsx("div", { className: "p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800", children: _jsx("p", { className: "text-sm text-red-600 dark:text-red-400", children: error }) })), _jsx("button", { type: "submit", disabled: loading || !agreeToTerms, className: "w-full py-4 px-6 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors", children: loading ? 'Creating account...' : 'Sign Up' })] }), _jsxs("p", { className: "mt-6 text-center text-sm text-gray-600 dark:text-gray-400", children: ["Already have an account?", ' ', _jsx(Link, { to: "/signin", className: "text-black dark:text-white font-medium hover:underline", children: "Sign In" })] })] }) }));
};
