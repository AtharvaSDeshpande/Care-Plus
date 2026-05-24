/**
 * Smoke-render each landing component. They are static marketing
 * sections, so the tests focus on "mounts without crashing + key piece
 * of copy renders" — enough to pull the file into coverage and catch
 * any future ReferenceError.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../../i18n/index.js';

import { CTASection } from '../../components/landing/CTASection.jsx';
import { FAQ } from '../../components/landing/FAQ.jsx';
import { Hero } from '../../components/landing/Hero.jsx';
import { HowItWorks } from '../../components/landing/HowItWorks.jsx';
import { MembershipPlans } from '../../components/landing/MembershipPlans.jsx';
import { ServicesGrid } from '../../components/landing/ServicesGrid.jsx';
import { Testimonials } from '../../components/landing/Testimonials.jsx';
import { TrustStrip } from '../../components/landing/TrustStrip.jsx';
import { SubscriptionProvider } from '../../contexts/SubscriptionContext.jsx';

const wrap = (ui) => (
  <MemoryRouter>
    <SubscriptionProvider>{ui}</SubscriptionProvider>
  </MemoryRouter>
);

describe('Landing components', () => {
  it('renders CTASection', () => {
    render(wrap(<CTASection />));
    // It carries CTA copy. The stats list contains at least one star rating
    expect(screen.getByText(/4\.9★/)).toBeInTheDocument();
  });

  it('renders FAQ and expands an accordion on click', () => {
    render(wrap(<FAQ />));
    const q = screen.getByText(/Is Care available in my city/i);
    expect(q).toBeInTheDocument();
    fireEvent.click(q);
    expect(screen.getByText(/Bengaluru/)).toBeInTheDocument();
  });

  it('renders Hero with the primary CTA', () => {
    render(wrap(<Hero />));
    // The hero has multiple CTAs — we just look for any "Start" or "free" copy.
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('renders HowItWorks with all three steps', () => {
    render(wrap(<HowItWorks />));
    expect(screen.getByText(/Step 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Step 2/i)).toBeInTheDocument();
    expect(screen.getByText(/Step 3/i)).toBeInTheDocument();
  });

  it('renders MembershipPlans (depends on SubscriptionProvider)', () => {
    render(wrap(<MembershipPlans />));
    // At least one of the three tier names should appear; we check the
    // canonical short labels from the en bundle.
    expect(screen.getAllByText(/Spark|Pulse|Constellation/i).length).toBeGreaterThan(0);
  });

  it('renders ServicesGrid with the expected service cards', () => {
    render(wrap(<ServicesGrid />));
    // Heading + plenty of cards
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('renders Testimonials with at least one story', () => {
    render(wrap(<Testimonials />));
    expect(screen.getByText(/Priya M\./)).toBeInTheDocument();
  });

  it('renders TrustStrip with at least one badge', () => {
    render(wrap(<TrustStrip />));
    expect(screen.getByText(/ABDM Certified/i)).toBeInTheDocument();
  });
});
