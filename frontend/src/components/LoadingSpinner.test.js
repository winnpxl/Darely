import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './LoadingSpinner';
describe('LoadingSpinner Component', () => {
    it('renders loading spinner', () => {
        render(_jsx(LoadingSpinner, {}));
        expect(screen.getByRole('status')).toBeInTheDocument();
    });
    it('has accessible label', () => {
        render(_jsx(LoadingSpinner, {}));
        expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    });
    it('displays default chill mode message', () => {
        render(_jsx(LoadingSpinner, {}));
        expect(screen.getByText(/Taking it easy.../i)).toBeInTheDocument();
    });
    it('displays chaos mode message', () => {
        render(_jsx(LoadingSpinner, { mode: "chaos" }));
        expect(screen.getByText(/LOADING! LOADING!/i)).toBeInTheDocument();
    });
    it('displays wholesome mode message', () => {
        render(_jsx(LoadingSpinner, { mode: "wholesome" }));
        expect(screen.getByText(/Just a moment, friend.../i)).toBeInTheDocument();
    });
    it('displays custom message when provided', () => {
        render(_jsx(LoadingSpinner, { message: "Custom loading..." }));
        expect(screen.getByText('Custom loading...')).toBeInTheDocument();
    });
    it('applies small size styling', () => {
        const { container } = render(_jsx(LoadingSpinner, { size: "sm" }));
        const spinner = container.querySelector('.h-4');
        expect(spinner).toBeInTheDocument();
    });
    it('applies medium size styling by default', () => {
        const { container } = render(_jsx(LoadingSpinner, {}));
        const spinner = container.querySelector('.h-8');
        expect(spinner).toBeInTheDocument();
    });
    it('applies large size styling', () => {
        const { container } = render(_jsx(LoadingSpinner, { size: "lg" }));
        const spinner = container.querySelector('.h-12');
        expect(spinner).toBeInTheDocument();
    });
    it('applies chill mode color by default', () => {
        const { container } = render(_jsx(LoadingSpinner, {}));
        const spinner = container.querySelector('.border-chill-primary');
        expect(spinner).toBeInTheDocument();
    });
    it('applies chaos mode color', () => {
        const { container } = render(_jsx(LoadingSpinner, { mode: "chaos" }));
        const spinner = container.querySelector('.border-chaos-primary');
        expect(spinner).toBeInTheDocument();
    });
    it('applies wholesome mode color', () => {
        const { container } = render(_jsx(LoadingSpinner, { mode: "wholesome" }));
        const spinner = container.querySelector('.border-wholesome-primary');
        expect(spinner).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = render(_jsx(LoadingSpinner, { className: "custom-class" }));
        expect(container.firstChild).toHaveClass('custom-class');
    });
    it('has spinning animation', () => {
        const { container } = render(_jsx(LoadingSpinner, {}));
        const spinner = container.querySelector('.animate-spin');
        expect(spinner).toBeInTheDocument();
    });
    it('does not display message when message is empty string', () => {
        render(_jsx(LoadingSpinner, { message: "" }));
        const spinner = screen.getByRole('status');
        expect(spinner).toBeInTheDocument();
        // Message should not be displayed when empty
        expect(screen.queryByText(/Taking it easy/i)).not.toBeInTheDocument();
    });
});
