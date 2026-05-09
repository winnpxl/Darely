import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorMessage } from './ErrorMessage';
describe('ErrorMessage Component', () => {
    it('renders error message', () => {
        render(_jsx(ErrorMessage, { message: "Something went wrong" }));
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });
    it('has alert role for accessibility', () => {
        render(_jsx(ErrorMessage, { message: "Error occurred" }));
        expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    it('has aria-live attribute for screen readers', () => {
        render(_jsx(ErrorMessage, { message: "Error occurred" }));
        const alert = screen.getByRole('alert');
        expect(alert).toHaveAttribute('aria-live', 'assertive');
    });
    it('displays chill mode emoji by default', () => {
        render(_jsx(ErrorMessage, { message: "Error" }));
        expect(screen.getByRole('img', { name: /error/i })).toBeInTheDocument();
        expect(screen.getByText('😕')).toBeInTheDocument();
    });
    it('displays chaos mode emoji', () => {
        render(_jsx(ErrorMessage, { message: "Error", mode: "chaos" }));
        expect(screen.getByText('💥')).toBeInTheDocument();
    });
    it('displays wholesome mode emoji', () => {
        render(_jsx(ErrorMessage, { message: "Error", mode: "wholesome" }));
        expect(screen.getByText('🌻')).toBeInTheDocument();
    });
    it('shows retry button when onRetry is provided', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", onRetry: handleRetry }));
        expect(screen.getByRole('button')).toBeInTheDocument();
    });
    it('does not show retry button when onRetry is not provided', () => {
        render(_jsx(ErrorMessage, { message: "Error" }));
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
    it('calls onRetry when retry button is clicked', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", onRetry: handleRetry }));
        fireEvent.click(screen.getByRole('button'));
        expect(handleRetry).toHaveBeenCalledTimes(1);
    });
    it('displays chill mode retry text', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", mode: "chill", onRetry: handleRetry }));
        expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
    it('displays chaos mode retry text', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", mode: "chaos", onRetry: handleRetry }));
        expect(screen.getByText('RETRY NOW!')).toBeInTheDocument();
    });
    it('displays wholesome mode retry text', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", mode: "wholesome", onRetry: handleRetry }));
        expect(screen.getByText("Let's Try Again")).toBeInTheDocument();
    });
    it('applies chill mode styling by default', () => {
        const { container } = render(_jsx(ErrorMessage, { message: "Error" }));
        const alert = container.querySelector('.bg-blue-50');
        expect(alert).toBeInTheDocument();
    });
    it('applies chaos mode styling', () => {
        const { container } = render(_jsx(ErrorMessage, { message: "Error", mode: "chaos" }));
        const alert = container.querySelector('.bg-orange-50');
        expect(alert).toBeInTheDocument();
    });
    it('applies wholesome mode styling', () => {
        const { container } = render(_jsx(ErrorMessage, { message: "Error", mode: "wholesome" }));
        const alert = container.querySelector('.bg-emerald-50');
        expect(alert).toBeInTheDocument();
    });
    it('retry button meets minimum touch target size (44x44px)', () => {
        const handleRetry = vi.fn();
        render(_jsx(ErrorMessage, { message: "Error", onRetry: handleRetry }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('min-h-[44px]');
    });
    it('applies custom className', () => {
        const { container } = render(_jsx(ErrorMessage, { message: "Error", className: "custom-class" }));
        expect(container.firstChild).toHaveClass('custom-class');
    });
    it('displays long error messages correctly', () => {
        const longMessage = 'This is a very long error message that should still be displayed correctly and remain readable to the user.';
        render(_jsx(ErrorMessage, { message: longMessage }));
        expect(screen.getByText(longMessage)).toBeInTheDocument();
    });
});
