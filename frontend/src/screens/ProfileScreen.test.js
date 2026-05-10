import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { ProfileScreen } from './ProfileScreen';
import { useAuthStore } from '../stores/authStore';
import { dareService } from '../services/dareService';
// Mock the stores and services
vi.mock('../stores/authStore');
vi.mock('../services/dareService');
const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    currentMode: 'chill',
    currentStreak: 5,
    longestStreak: 10,
    totalCompletions: 25,
    notificationsEnabled: true,
    lastActiveDate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z'
};
const mockHistory = [
    {
        id: 'log-1',
        dareId: 'dare-1',
        dareText: 'Take 5 deep breaths',
        category: 'wellness',
        assignedDate: '2024-01-15',
        completedAt: '2024-01-15T10:30:00Z',
        mode: 'chill'
    },
    {
        id: 'log-2',
        dareId: 'dare-2',
        dareText: 'Send a thank you message',
        category: 'social',
        assignedDate: '2024-01-14',
        completedAt: '2024-01-14T15:20:00Z',
        mode: 'wholesome'
    }
];
describe('ProfileScreen', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Mock useAuthStore
        vi.mocked(useAuthStore).mockReturnValue({
            user: mockUser,
            isAuthenticated: true,
            token: 'mock-token',
            loading: false,
            error: null,
            login: vi.fn(),
            signup: vi.fn(),
            logout: vi.fn(),
            verifyAuth: vi.fn(),
            setUser: vi.fn(),
            setError: vi.fn(),
            clearError: vi.fn()
        });
        // Mock dareService
        vi.mocked(dareService.getDareHistory).mockResolvedValue({
            history: mockHistory,
            total: 2
        });
    });
    const renderProfileScreen = () => {
        return render(_jsx(BrowserRouter, { children: _jsx(ProfileScreen, {}) }));
    };
    describe('Stats Display', () => {
        it('should display current streak', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('5')).toBeInTheDocument();
                expect(screen.getByText('Current Streak')).toBeInTheDocument();
            });
        });
        it('should display longest streak', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('10')).toBeInTheDocument();
                expect(screen.getByText('Longest Streak')).toBeInTheDocument();
            });
        });
        it('should display total completions', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('25')).toBeInTheDocument();
                expect(screen.getByText('Total Completions')).toBeInTheDocument();
            });
        });
        it('should display zero stats when user has no completions', async () => {
            vi.mocked(useAuthStore).mockReturnValue({
                user: { ...mockUser, currentStreak: 0, longestStreak: 0, totalCompletions: 0 },
                isAuthenticated: true,
                token: 'mock-token',
                loading: false,
                error: null,
                login: vi.fn(),
                signup: vi.fn(),
                logout: vi.fn(),
                verifyAuth: vi.fn(),
                setUser: vi.fn(),
                setError: vi.fn(),
                clearError: vi.fn()
            });
            renderProfileScreen();
            await waitFor(() => {
                const zeroElements = screen.getAllByText('0');
                expect(zeroElements.length).toBeGreaterThanOrEqual(3);
            });
        });
    });
    describe('Dare History', () => {
        it('should fetch and display dare history on mount', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(dareService.getDareHistory).toHaveBeenCalledWith(10, 0);
            });
            expect(screen.getByText('Take 5 deep breaths')).toBeInTheDocument();
            expect(screen.getByText('Send a thank you message')).toBeInTheDocument();
        });
        it('should display completion dates', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument();
                expect(screen.getByText(/Jan 14, 2024/)).toBeInTheDocument();
            });
        });
        it('should display mode for each dare', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('chill mode')).toBeInTheDocument();
                expect(screen.getByText('wholesome mode')).toBeInTheDocument();
            });
        });
        it('should display category when available', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('wellness')).toBeInTheDocument();
                expect(screen.getByText('social')).toBeInTheDocument();
            });
        });
        it('should display empty state when no history', async () => {
            vi.mocked(dareService.getDareHistory).mockResolvedValue({
                history: [],
                total: 0
            });
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('No completed dares yet')).toBeInTheDocument();
                expect(screen.getByText('Complete your first dare to see it here!')).toBeInTheDocument();
            });
        });
        it('should display item count', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Showing 2 of 2 completed dares')).toBeInTheDocument();
            });
        });
    });
    describe('Pagination', () => {
        it('should show load more button when there are more items', async () => {
            vi.mocked(dareService.getDareHistory).mockResolvedValue({
                history: mockHistory,
                total: 20
            });
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Load More (2 of 20)')).toBeInTheDocument();
            });
        });
        it('should not show load more button when all items are loaded', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.queryByText(/Load More/)).not.toBeInTheDocument();
            });
        });
        it('should load more items when button is clicked', async () => {
            const user = userEvent.setup();
            vi.mocked(dareService.getDareHistory)
                .mockResolvedValueOnce({
                history: mockHistory,
                total: 15
            })
                .mockResolvedValueOnce({
                history: [
                    {
                        id: 'log-3',
                        dareId: 'dare-3',
                        dareText: 'Do 10 jumping jacks',
                        category: 'fitness',
                        assignedDate: '2024-01-13',
                        completedAt: '2024-01-13T09:00:00Z',
                        mode: 'chaos'
                    }
                ],
                total: 15
            });
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Load More (2 of 15)')).toBeInTheDocument();
            });
            const loadMoreButton = screen.getByText('Load More (2 of 15)');
            await user.click(loadMoreButton);
            await waitFor(() => {
                expect(dareService.getDareHistory).toHaveBeenCalledWith(10, 10);
                expect(screen.getByText('Do 10 jumping jacks')).toBeInTheDocument();
                expect(screen.getByText('Showing 3 of 15 completed dares')).toBeInTheDocument();
            });
        });
        it('should show loading state while loading more', async () => {
            const user = userEvent.setup();
            vi.mocked(dareService.getDareHistory)
                .mockResolvedValueOnce({
                history: mockHistory,
                total: 15
            })
                .mockImplementationOnce(() => new Promise(resolve => setTimeout(resolve, 100)));
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Load More (2 of 15)')).toBeInTheDocument();
            });
            const loadMoreButton = screen.getByText('Load More (2 of 15)');
            await user.click(loadMoreButton);
            expect(screen.getByText('Loading...')).toBeInTheDocument();
        });
    });
    describe('Loading States', () => {
        it('should show loading spinner on initial load', () => {
            vi.mocked(dareService.getDareHistory).mockImplementation(() => new Promise(() => { }) // Never resolves
            );
            renderProfileScreen();
            // Check for loading state by looking for the LoadingSpinner component
            expect(screen.getByRole('status')).toBeInTheDocument();
        });
        it('should hide loading spinner after data loads', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.queryByRole('status')).not.toBeInTheDocument();
            });
        });
    });
    describe('Error Handling', () => {
        it('should display error message when history fetch fails', async () => {
            vi.mocked(dareService.getDareHistory).mockRejectedValue(new Error('Failed to load history'));
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Failed to load history')).toBeInTheDocument();
            });
        });
        it('should allow retry after error', async () => {
            const user = userEvent.setup();
            vi.mocked(dareService.getDareHistory)
                .mockRejectedValueOnce(new Error('Network error'))
                .mockResolvedValueOnce({
                history: mockHistory,
                total: 2
            });
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Network error')).toBeInTheDocument();
            });
            const retryButton = screen.getByText('Try Again');
            await user.click(retryButton);
            await waitFor(() => {
                expect(screen.getByText('Take 5 deep breaths')).toBeInTheDocument();
            });
        });
        it('should display error when load more fails', async () => {
            const user = userEvent.setup();
            // First call succeeds with 2 items out of 15 total
            vi.mocked(dareService.getDareHistory)
                .mockResolvedValueOnce({
                history: mockHistory,
                total: 15
            })
                // Second call (load more) fails
                .mockRejectedValueOnce(new Error('Failed to load more'));
            renderProfileScreen();
            // Wait for initial load to complete and load more button to appear
            await waitFor(() => {
                expect(screen.getByText('Load More (2 of 15)')).toBeInTheDocument();
            });
            const loadMoreButton = screen.getByText('Load More (2 of 15)');
            await user.click(loadMoreButton);
            // Wait for error message to appear
            await waitFor(() => {
                expect(screen.getByText('Failed to load more')).toBeInTheDocument();
            });
        });
    });
    describe('Navigation', () => {
        it('should have back button to home', async () => {
            renderProfileScreen();
            await waitFor(() => {
                const backButton = screen.getByLabelText('Back to home');
                expect(backButton).toBeInTheDocument();
                expect(backButton.closest('a')).toHaveAttribute('href', '/');
            });
        });
        it('should display Profile header', async () => {
            renderProfileScreen();
            await waitFor(() => {
                expect(screen.getByText('Profile')).toBeInTheDocument();
            });
        });
    });
    describe('Mode Emojis', () => {
        it('should display correct emoji for chill mode', async () => {
            renderProfileScreen();
            await waitFor(() => {
                const historyItems = screen.getAllByText('😌');
                expect(historyItems.length).toBeGreaterThan(0);
            });
        });
        it('should display correct emoji for wholesome mode', async () => {
            renderProfileScreen();
            await waitFor(() => {
                const historyItems = screen.getAllByText('💛');
                expect(historyItems.length).toBeGreaterThan(0);
            });
        });
    });
});
