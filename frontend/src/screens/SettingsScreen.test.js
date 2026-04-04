import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { SettingsScreen } from './SettingsScreen';
import { useAuthStore } from '../stores/authStore';
// Mock the auth store
vi.mock('../stores/authStore');
// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});
describe('SettingsScreen', () => {
    const mockUser = {
        id: '1',
        email: 'test@example.com',
        currentMode: 'chill',
        currentStreak: 5,
        longestStreak: 10,
        totalCompletions: 20,
        notificationsEnabled: true,
        lastActiveDate: '2024-01-15',
        createdAt: '2024-01-01T00:00:00.000Z',
    };
    const mockLogout = vi.fn();
    const mockSetUser = vi.fn();
    beforeEach(() => {
        vi.clearAllMocks();
        global.fetch = vi.fn();
        localStorage.setItem('token', 'test-token');
        vi.mocked(useAuthStore).mockReturnValue({
            user: mockUser,
            logout: mockLogout,
            setUser: mockSetUser,
            isAuthenticated: true,
            token: 'test-token',
            loading: false,
            error: null,
            login: vi.fn(),
            signup: vi.fn(),
            verifyAuth: vi.fn(),
            setError: vi.fn(),
            clearError: vi.fn(),
        });
    });
    const renderSettingsScreen = () => {
        return render(_jsx(BrowserRouter, { children: _jsx(SettingsScreen, {}) }));
    };
    it('displays account information', () => {
        renderSettingsScreen();
        expect(screen.getByText('Account Information')).toBeInTheDocument();
        expect(screen.getByText('test@example.com')).toBeInTheDocument();
        expect(screen.getByText('chill')).toBeInTheDocument();
    });
    it('displays notification preferences toggle', () => {
        renderSettingsScreen();
        expect(screen.getByText('Daily Notifications')).toBeInTheDocument();
        expect(screen.getByText('Get reminded to complete your daily dare')).toBeInTheDocument();
        const toggle = screen.getByRole('switch', { name: /toggle notifications/i });
        expect(toggle).toBeInTheDocument();
        expect(toggle).toHaveAttribute('aria-checked', 'true');
    });
    it('displays sign out button', () => {
        renderSettingsScreen();
        expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
    });
    it('provides back navigation to home', () => {
        renderSettingsScreen();
        const backButton = screen.getByRole('button', { name: /back to home/i });
        expect(backButton).toBeInTheDocument();
    });
    it('navigates back to home when back button is clicked', async () => {
        const user = userEvent.setup();
        renderSettingsScreen();
        const backButton = screen.getByRole('button', { name: /back to home/i });
        await user.click(backButton);
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });
    it('toggles notification preferences via PATCH request', async () => {
        const user = userEvent.setup();
        const updatedUser = { ...mockUser, notificationsEnabled: false };
        vi.mocked(global.fetch).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ user: updatedUser }),
        });
        renderSettingsScreen();
        const toggle = screen.getByRole('switch', { name: /toggle notifications/i });
        await user.click(toggle);
        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith('/api/users/preferences', expect.objectContaining({
                method: 'PATCH',
                headers: expect.objectContaining({
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer test-token',
                }),
                body: JSON.stringify({ notificationsEnabled: false }),
            }));
        });
        expect(mockSetUser).toHaveBeenCalledWith(updatedUser);
    });
    it('displays success message after updating preferences', async () => {
        const user = userEvent.setup();
        const updatedUser = { ...mockUser, notificationsEnabled: false };
        vi.mocked(global.fetch).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ user: updatedUser }),
        });
        renderSettingsScreen();
        const toggle = screen.getByRole('switch', { name: /toggle notifications/i });
        await user.click(toggle);
        await waitFor(() => {
            expect(screen.getByText('Preferences updated successfully')).toBeInTheDocument();
        });
    });
    it('displays error message when preference update fails', async () => {
        const user = userEvent.setup();
        vi.mocked(global.fetch).mockResolvedValueOnce({
            ok: false,
            json: async () => ({ error: 'Update failed' }),
        });
        renderSettingsScreen();
        const toggle = screen.getByRole('switch', { name: /toggle notifications/i });
        await user.click(toggle);
        await waitFor(() => {
            expect(screen.getByText('Update failed')).toBeInTheDocument();
        });
    });
    it('calls logout and navigates to signin when sign out is clicked', async () => {
        const user = userEvent.setup();
        mockLogout.mockResolvedValueOnce(undefined);
        renderSettingsScreen();
        const signOutButton = screen.getByRole('button', { name: /sign out/i });
        await user.click(signOutButton);
        await waitFor(() => {
            expect(mockLogout).toHaveBeenCalled();
            expect(mockNavigate).toHaveBeenCalledWith('/signin');
        });
    });
    it('disables toggle during update', async () => {
        const user = userEvent.setup();
        // Create a promise that we can control
        let resolvePromise;
        const promise = new Promise((resolve) => {
            resolvePromise = resolve;
        });
        vi.mocked(global.fetch).mockReturnValueOnce(promise);
        renderSettingsScreen();
        const toggle = screen.getByRole('switch', { name: /toggle notifications/i });
        await user.click(toggle);
        // Toggle should be disabled during update
        expect(toggle).toBeDisabled();
        // Resolve the promise
        resolvePromise({
            ok: true,
            json: async () => ({ user: { ...mockUser, notificationsEnabled: false } }),
        });
        await waitFor(() => {
            expect(toggle).not.toBeDisabled();
        });
    });
    it('shows loading state when user is not available', () => {
        vi.mocked(useAuthStore).mockReturnValue({
            user: null,
            logout: mockLogout,
            setUser: mockSetUser,
            isAuthenticated: true,
            token: 'test-token',
            loading: true,
            error: null,
            login: vi.fn(),
            signup: vi.fn(),
            verifyAuth: vi.fn(),
            setError: vi.fn(),
            clearError: vi.fn(),
        });
        renderSettingsScreen();
        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
});
