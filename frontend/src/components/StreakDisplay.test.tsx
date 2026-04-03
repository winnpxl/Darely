import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreakDisplay } from './StreakDisplay';

describe('StreakDisplay Component', () => {
  it('renders streak count correctly', () => {
    render(<StreakDisplay streak={5} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('displays singular "day" for streak of 1', () => {
    render(<StreakDisplay streak={1} />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(/day streak/i)).toBeInTheDocument();
  });

  it('displays plural "days" for streak greater than 1', () => {
    render(<StreakDisplay streak={5} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText(/days streak/i)).toBeInTheDocument();
  });

  it('displays fire emoji', () => {
    render(<StreakDisplay streak={3} />);
    expect(screen.getByRole('img', { name: /fire/i })).toBeInTheDocument();
  });

  it('applies chill mode styling by default', () => {
    const { container } = render(<StreakDisplay streak={5} />);
    const display = container.querySelector('.bg-blue-100');
    expect(display).toBeInTheDocument();
  });

  it('applies chaos mode styling', () => {
    const { container } = render(<StreakDisplay streak={5} mode="chaos" />);
    const display = container.querySelector('.bg-orange-100');
    expect(display).toBeInTheDocument();
  });

  it('applies wholesome mode styling', () => {
    const { container } = render(<StreakDisplay streak={5} mode="wholesome" />);
    const display = container.querySelector('.bg-emerald-100');
    expect(display).toBeInTheDocument();
  });

  it('shows milestone message for first day', () => {
    render(<StreakDisplay streak={1} showCelebration />);
    expect(screen.getByText(/Nice start!/i)).toBeInTheDocument();
  });

  it('shows milestone message for 7-day streak', () => {
    render(<StreakDisplay streak={7} showCelebration />);
    expect(screen.getByText(/7 days!/i)).toBeInTheDocument();
  });

  it('shows milestone message for 10-day streak', () => {
    render(<StreakDisplay streak={10} showCelebration />);
    expect(screen.getByText(/10 days!/i)).toBeInTheDocument();
  });

  it('shows celebration emojis for streaks >= 7', () => {
    render(<StreakDisplay streak={7} showCelebration />);
    expect(screen.getByRole('img', { name: /celebration/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /star/i })).toBeInTheDocument();
  });

  it('does not show celebration without showCelebration prop', () => {
    render(<StreakDisplay streak={7} />);
    expect(screen.queryByText(/7 days!/i)).not.toBeInTheDocument();
  });

  it('shows mode-specific milestone messages for chaos mode', () => {
    render(<StreakDisplay streak={1} mode="chaos" showCelebration />);
    expect(screen.getByText(/LET'S GO!/i)).toBeInTheDocument();
  });

  it('shows mode-specific milestone messages for wholesome mode', () => {
    render(<StreakDisplay streak={1} mode="wholesome" showCelebration />);
    expect(screen.getByText(/You're amazing!/i)).toBeInTheDocument();
  });

  it('has aria-live region for accessibility', () => {
    render(<StreakDisplay streak={5} />);
    const streakNumber = screen.getByText('5');
    expect(streakNumber).toHaveAttribute('aria-live', 'polite');
  });

  it('applies custom className', () => {
    const { container } = render(<StreakDisplay streak={5} className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
