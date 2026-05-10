import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../contexts/ThemeContext';
// Mock the theme context
vi.mock('../contexts/ThemeContext');
describe('ThemeToggle', () => {
    const mockSetTheme = vi.fn();
    beforeEach(() => {
        vi.clearAllMocks();
        // Default mock implementation
        vi.mocked(useTheme).mockReturnValue({
            theme: 'system',
            isDark: false,
            setTheme: mockSetTheme,
            systemPreference: false,
        });
    });
    it('renders theme options', () => {
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByText('Theme Preference')).toBeInTheDocument();
        expect(screen.getByText('Light')).toBeInTheDocument();
        expect(screen.getByText('Dark')).toBeInTheDocument();
        expect(screen.getByText('System')).toBeInTheDocument();
    });
    it('shows correct icon for light theme', () => {
        vi.mocked(useTheme).mockReturnValue({
            theme: 'light',
            isDark: false,
            setTheme: mockSetTheme,
            systemPreference: false,
        });
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByLabelText('light mode')).toBeInTheDocument();
    });
    it('shows correct icon for dark theme', () => {
        vi.mocked(useTheme).mockReturnValue({
            theme: 'dark',
            isDark: true,
            setTheme: mockSetTheme,
            systemPreference: true,
        });
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByLabelText('dark mode')).toBeInTheDocument();
    });
    it('shows current system preference in system option description', () => {
        vi.mocked(useTheme).mockReturnValue({
            theme: 'system',
            isDark: true,
            setTheme: mockSetTheme,
            systemPreference: true,
        });
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByText(/currently dark/)).toBeInTheDocument();
    });
    it('shows light system preference', () => {
        vi.mocked(useTheme).mockReturnValue({
            theme: 'system',
            isDark: false,
            setTheme: mockSetTheme,
            systemPreference: false,
        });
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByText(/currently light/)).toBeInTheDocument();
    });
    it('selects current theme option', () => {
        vi.mocked(useTheme).mockReturnValue({
            theme: 'dark',
            isDark: true,
            setTheme: mockSetTheme,
            systemPreference: false,
        });
        render(_jsx(ThemeToggle, {}));
        const darkRadio = screen.getByRole('radio', { name: /dark/i });
        expect(darkRadio).toBeChecked();
        const lightRadio = screen.getByRole('radio', { name: /light/i });
        expect(lightRadio).not.toBeChecked();
        const systemRadio = screen.getByRole('radio', { name: /system/i });
        expect(systemRadio).not.toBeChecked();
    });
    it('calls setTheme when option is selected', async () => {
        const user = userEvent.setup();
        render(_jsx(ThemeToggle, {}));
        const darkRadio = screen.getByRole('radio', { name: /dark/i });
        await user.click(darkRadio);
        expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });
    it('calls setTheme when light option is selected', async () => {
        const user = userEvent.setup();
        render(_jsx(ThemeToggle, {}));
        const lightRadio = screen.getByRole('radio', { name: /light/i });
        await user.click(lightRadio);
        expect(mockSetTheme).toHaveBeenCalledWith('light');
    });
    it('calls setTheme when system option is selected', async () => {
        const user = userEvent.setup();
        render(_jsx(ThemeToggle, {}));
        const systemRadio = screen.getByRole('radio', { name: /system/i });
        await user.click(systemRadio);
        expect(mockSetTheme).toHaveBeenCalledWith('system');
    });
    it('has proper accessibility attributes', () => {
        render(_jsx(ThemeToggle, {}));
        const radios = screen.getAllByRole('radio');
        radios.forEach(radio => {
            expect(radio).toHaveAttribute('name', 'theme');
        });
    });
    it('displays option descriptions', () => {
        render(_jsx(ThemeToggle, {}));
        expect(screen.getByText('Always use light theme')).toBeInTheDocument();
        expect(screen.getByText('Always use dark theme')).toBeInTheDocument();
        expect(screen.getByText(/Follow system preference/)).toBeInTheDocument();
    });
});
