import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModeSelector } from './ModeSelector';
describe('ModeSelector Component', () => {
    it('renders all three mode options', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        expect(screen.getByText('Chill')).toBeInTheDocument();
        expect(screen.getByText('Chaos')).toBeInTheDocument();
        expect(screen.getByText('Wholesome')).toBeInTheDocument();
    });
    it('displays mode descriptions', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        expect(screen.getByText(/Relaxed, low-pressure vibes/i)).toBeInTheDocument();
        expect(screen.getByText(/Spontaneous, energetic action/i)).toBeInTheDocument();
        expect(screen.getByText(/Kind, community-focused/i)).toBeInTheDocument();
    });
    it('displays mode emojis', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        expect(screen.getByText('✨')).toBeInTheDocument();
        expect(screen.getByText('🔥')).toBeInTheDocument();
        expect(screen.getByText('💚')).toBeInTheDocument();
    });
    it('highlights current mode', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chaos", onModeChange: handleChange }));
        const chaosButton = screen.getByRole('button', { name: /Chaos mode/i });
        expect(chaosButton).toHaveAttribute('aria-pressed', 'true');
        expect(chaosButton.className).toContain('bg-chaos-primary');
    });
    it('calls onModeChange when different mode is clicked', async () => {
        const handleChange = vi.fn().mockResolvedValue(undefined);
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        const chaosButton = screen.getByRole('button', { name: /Chaos mode/i });
        fireEvent.click(chaosButton);
        await waitFor(() => {
            expect(handleChange).toHaveBeenCalledWith('chaos');
        });
    });
    it('does not call onModeChange when current mode is clicked', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        const chillButton = screen.getByRole('button', { name: /Chill mode/i });
        fireEvent.click(chillButton);
        expect(handleChange).not.toHaveBeenCalled();
    });
    it('disables all buttons when disabled prop is true', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange, disabled: true }));
        const buttons = screen.getAllByRole('button');
        buttons.forEach(button => {
            expect(button).toBeDisabled();
        });
    });
    it('shows loading state during mode change', async () => {
        const handleChange = vi.fn(() => new Promise(resolve => setTimeout(resolve, 100)));
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        const chaosButton = screen.getByRole('button', { name: /Chaos mode/i });
        fireEvent.click(chaosButton);
        expect(screen.getByText(/Switching modes.../i)).toBeInTheDocument();
    });
    it('meets minimum touch target size (44x44px)', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        const buttons = screen.getAllByRole('button');
        buttons.forEach(button => {
            expect(button.className).toContain('min-h-[44px]');
        });
    });
    it('has proper ARIA labels for accessibility', () => {
        const handleChange = vi.fn();
        render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange }));
        expect(screen.getByRole('button', { name: /Chill mode: Relaxed/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Chaos mode: Spontaneous/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Wholesome mode: Kind/i })).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const handleChange = vi.fn();
        const { container } = render(_jsx(ModeSelector, { currentMode: "chill", onModeChange: handleChange, className: "custom-class" }));
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
