import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreakDisplay } from './StreakDisplay';
describe('StreakDisplay Component', () => {
    it('renders streak count correctly', () => {
        render(_jsx(StreakDisplay, { streak: 5 }));
        expect(screen.getByText('5')).toBeInTheDocument();
    });
    it('displays singular "day" for streak of 1', () => {
        render(_jsx(StreakDisplay, { streak: 1 }));
        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText(/day streak/i)).toBeInTheDocument();
    });
    it('displays plural "days" for streak greater than 1', () => {
        render(_jsx(StreakDisplay, { streak: 5 }));
        expect(screen.getByText('5')).toBeInTheDocument();
        expect(screen.getByText(/days streak/i)).toBeInTheDocument();
    });
    it('displays fire emoji', () => {
        render(_jsx(StreakDisplay, { streak: 3 }));
        expect(screen.getByRole('img', { name: /fire/i })).toBeInTheDocument();
    });
    it('applies chill mode styling by default', () => {
        const { container } = render(_jsx(StreakDisplay, { streak: 5 }));
        const display = container.querySelector('.bg-blue-100');
        expect(display).toBeInTheDocument();
    });
    it('applies chaos mode styling', () => {
        const { container } = render(_jsx(StreakDisplay, { streak: 5, mode: "chaos" }));
        const display = container.querySelector('.bg-orange-100');
        expect(display).toBeInTheDocument();
    });
    it('applies wholesome mode styling', () => {
        const { container } = render(_jsx(StreakDisplay, { streak: 5, mode: "wholesome" }));
        const display = container.querySelector('.bg-emerald-100');
        expect(display).toBeInTheDocument();
    });
    it('shows milestone message for first day', () => {
        render(_jsx(StreakDisplay, { streak: 1, showCelebration: true }));
        expect(screen.getByText(/Nice start!/i)).toBeInTheDocument();
    });
    it('shows milestone message for 7-day streak', () => {
        render(_jsx(StreakDisplay, { streak: 7, showCelebration: true }));
        expect(screen.getByText(/7 days!/i)).toBeInTheDocument();
    });
    it('shows milestone message for 10-day streak', () => {
        render(_jsx(StreakDisplay, { streak: 10, showCelebration: true }));
        expect(screen.getByText(/10 days!/i)).toBeInTheDocument();
    });
    it('shows celebration emojis for streaks >= 7', () => {
        render(_jsx(StreakDisplay, { streak: 7, showCelebration: true }));
        expect(screen.getByRole('img', { name: /celebration/i })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: /star/i })).toBeInTheDocument();
    });
    it('does not show celebration without showCelebration prop', () => {
        render(_jsx(StreakDisplay, { streak: 7 }));
        expect(screen.queryByText(/7 days!/i)).not.toBeInTheDocument();
    });
    it('shows mode-specific milestone messages for chaos mode', () => {
        render(_jsx(StreakDisplay, { streak: 1, mode: "chaos", showCelebration: true }));
        expect(screen.getByText(/LET'S GO!/i)).toBeInTheDocument();
    });
    it('shows mode-specific milestone messages for wholesome mode', () => {
        render(_jsx(StreakDisplay, { streak: 1, mode: "wholesome", showCelebration: true }));
        expect(screen.getByText(/You're amazing!/i)).toBeInTheDocument();
    });
    it('has aria-live region for accessibility', () => {
        render(_jsx(StreakDisplay, { streak: 5 }));
        const streakNumber = screen.getByText('5');
        expect(streakNumber).toHaveAttribute('aria-live', 'polite');
    });
    it('applies custom className', () => {
        const { container } = render(_jsx(StreakDisplay, { streak: 5, className: "custom-class" }));
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
