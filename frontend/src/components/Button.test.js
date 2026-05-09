import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';
describe('Button Component', () => {
    it('renders children correctly', () => {
        render(_jsx(Button, { children: "Click me" }));
        expect(screen.getByText('Click me')).toBeInTheDocument();
    });
    it('applies primary variant styling by default', () => {
        render(_jsx(Button, { children: "Primary" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('bg-chill-primary');
    });
    it('applies secondary variant styling', () => {
        render(_jsx(Button, { variant: "secondary", children: "Secondary" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('border-2');
    });
    it('applies tertiary variant styling', () => {
        render(_jsx(Button, { variant: "tertiary", children: "Tertiary" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('text-chill-primary');
    });
    it('applies mode-aware styling for chaos mode', () => {
        render(_jsx(Button, { mode: "chaos", children: "Chaos" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('chaos-primary');
    });
    it('applies mode-aware styling for wholesome mode', () => {
        render(_jsx(Button, { mode: "wholesome", children: "Wholesome" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('wholesome-primary');
    });
    it('shows loading state with spinner', () => {
        render(_jsx(Button, { loading: true, children: "Submit" }));
        expect(screen.getByText('Loading...')).toBeInTheDocument();
        expect(screen.queryByText('Submit')).not.toBeInTheDocument();
    });
    it('disables button when loading', () => {
        render(_jsx(Button, { loading: true, children: "Submit" }));
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
    });
    it('disables button when disabled prop is true', () => {
        render(_jsx(Button, { disabled: true, children: "Disabled" }));
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
    });
    it('calls onClick handler when clicked', () => {
        const handleClick = vi.fn();
        render(_jsx(Button, { onClick: handleClick, children: "Click" }));
        fireEvent.click(screen.getByRole('button'));
        expect(handleClick).toHaveBeenCalledTimes(1);
    });
    it('does not call onClick when disabled', () => {
        const handleClick = vi.fn();
        render(_jsx(Button, { onClick: handleClick, disabled: true, children: "Click" }));
        fireEvent.click(screen.getByRole('button'));
        expect(handleClick).not.toHaveBeenCalled();
    });
    it('meets minimum touch target size (44x44px)', () => {
        render(_jsx(Button, { children: "Touch" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('min-h-[44px]');
        expect(button.className).toContain('min-w-[44px]');
    });
    it('applies custom className', () => {
        render(_jsx(Button, { className: "custom-class", children: "Custom" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('custom-class');
    });
    it('forwards additional props to button element', () => {
        render(_jsx(Button, { type: "submit", "data-testid": "submit-btn", children: "Submit" }));
        const button = screen.getByTestId('submit-btn');
        expect(button).toHaveAttribute('type', 'submit');
    });
});
