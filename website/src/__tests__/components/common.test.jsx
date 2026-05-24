/**
 * Render-smoke tests for src/components/common/*.jsx.
 *
 * Each component is mounted with a representative set of props and a
 * handful of behaviours asserted. The aim is twofold:
 *   1. Every file contributes to Jest's `--coverage` numbers.
 *   2. The most common branches (e.g. with/without an optional prop) are
 *      exercised so a future regression is loud.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../../i18n/index.js';

import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorPanel } from '../../components/common/ErrorPanel.jsx';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { Shimmer, ShimmerStack } from '../../components/common/Shimmer.jsx';
import { Sparkline } from '../../components/common/Sparkline.jsx';
import { TierBadge } from '../../components/common/TierBadge.jsx';
import { UpgradePrompt } from '../../components/common/UpgradePrompt.jsx';
import { SubscriptionProvider } from '../../contexts/SubscriptionContext.jsx';

const wrapWithProviders = (ui) => (
  <MemoryRouter>
    <SubscriptionProvider>{ui}</SubscriptionProvider>
  </MemoryRouter>
);

describe('EmptyState', () => {
  it('renders defaults', () => {
    render(<EmptyState />);
    expect(screen.getByText(/Nothing to see here yet/i)).toBeInTheDocument();
  });

  it('renders title, description, and runs onAction when CTA clicked', () => {
    const onAction = jest.fn();
    render(
      <EmptyState
        title="No reports yet"
        description="Upload a PDF to begin."
        actionLabel="Add report"
        onAction={onAction}
      />
    );
    expect(screen.getByText('No reports yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add report/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorPanel', () => {
  it('renders the title and message', () => {
    render(<ErrorPanel error={new Error('boom')} />);
    expect(screen.getByText(/Sync interrupted/i)).toBeInTheDocument();
    expect(screen.getByText(/boom/)).toBeInTheDocument();
  });

  it('falls back to a generic message and exposes Retry when handler given', () => {
    const onRetry = jest.fn();
    render(<ErrorPanel onRetry={onRetry} />);
    expect(
      screen.getByText(/Care could not complete the request/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe('SectionHeader', () => {
  it('renders eyebrow, title, chip and action slot', () => {
    render(
      <SectionHeader
        eyebrow="Vitals"
        title="Your week"
        description="At-a-glance trends"
        chip="3 new"
        action={<button>act</button>}
      />
    );
    expect(screen.getByText('Vitals')).toBeInTheDocument();
    expect(screen.getByText('Your week')).toBeInTheDocument();
    expect(screen.getByText('At-a-glance trends')).toBeInTheDocument();
    expect(screen.getByText('3 new')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'act' })).toBeInTheDocument();
  });
});

describe('Shimmer / ShimmerStack', () => {
  it('renders a single shimmer bar', () => {
    const { container } = render(<Shimmer width={100} height={20} />);
    expect(container.firstChild).toBeInstanceOf(HTMLElement);
  });

  it('renders the requested number of rows', () => {
    const { container } = render(<ShimmerStack rows={5} />);
    // ShimmerStack is a Box wrapping 5 inner Box children
    expect(container.firstChild.children.length).toBe(5);
  });
});

describe('Sparkline', () => {
  it('renders a flat placeholder when given no data', () => {
    const { container } = render(<Sparkline data={[]} />);
    // No <svg>, just a plain Box
    expect(container.querySelector('svg')).toBeNull();
  });

  it('draws an SVG path for non-empty data and exposes an aria-label', () => {
    render(<Sparkline data={[1, 4, 2, 8, 5]} target={[2, 6]} />);
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-label', expect.stringMatching(/Trend from/));
    expect(svg.querySelector('path')).not.toBeNull();
  });
});

describe('TierBadge', () => {
  it('renders the short tier label by default', () => {
    render(wrapWithProviders(<TierBadge tier="individual" />));
    expect(screen.getByText(/Pulse/)).toBeInTheDocument();
  });

  it('accepts a custom label override', () => {
    render(wrapWithProviders(<TierBadge tier="family" label="Custom" />));
    expect(screen.getByText('Custom')).toBeInTheDocument();
  });

  it('falls back to free metadata when tier is unknown', () => {
    render(wrapWithProviders(<TierBadge tier="not-a-real-tier" />));
    expect(screen.getByText(/Spark/)).toBeInTheDocument();
  });
});

describe('UpgradePrompt', () => {
  it('renders the locked teaser when current tier is below requirement', () => {
    render(
      wrapWithProviders(
        <UpgradePrompt
          requires="individual"
          title="Forge waits inside Pulse"
          description="Workouts tuned to your vitals"
          perks={['Personalised plans', 'Streak freeze']}
          ctaLabel="Try Pulse"
        >
          <div>SECRET</div>
        </UpgradePrompt>
      )
    );
    expect(screen.getByText('Forge waits inside Pulse')).toBeInTheDocument();
    expect(screen.getByText('Personalised plans')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Try Pulse/i })).toHaveAttribute(
      'href',
      '/pricing'
    );
    expect(screen.queryByText('SECRET')).not.toBeInTheDocument();
  });

  it('renders children unchanged once the tier requirement is met', () => {
    localStorage.setItem('careplus:tier', 'family');
    render(
      wrapWithProviders(
        <UpgradePrompt requires="individual" title="x">
          <div>UNLOCKED</div>
        </UpgradePrompt>
      )
    );
    expect(screen.getByText('UNLOCKED')).toBeInTheDocument();
    localStorage.removeItem('careplus:tier');
  });
});
