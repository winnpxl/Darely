const API_BASE = 'http://localhost:5000/api';
class AuthService {
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        };
    }
    async signUp(email, password) {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const response = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, timezone }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Sign up failed');
        }
        const data = await response.json();
        localStorage.setItem('token', data.token);
        return data;
    }
    async signIn(email, password) {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const response = await fetch(`${API_BASE}/auth/signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, timezone }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Sign in failed');
        }
        const data = await response.json();
        localStorage.setItem('token', data.token);
        return data;
    }
    async signOut() {
        const token = localStorage.getItem('token');
        if (!token)
            return;
        try {
            await fetch(`${API_BASE}/auth/signout`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });
        }
        finally {
            localStorage.removeItem('token');
        }
    }
    async verifyToken() {
        const token = localStorage.getItem('token');
        if (!token)
            return null;
        try {
            const response = await fetch(`${API_BASE}/auth/verify`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
            });
            if (!response.ok) {
                localStorage.removeItem('token');
                return null;
            }
            return await response.json();
        }
        catch (error) {
            localStorage.removeItem('token');
            return null;
        }
    }
    getToken() {
        return localStorage.getItem('token');
    }
}
export const authService = new AuthService();
