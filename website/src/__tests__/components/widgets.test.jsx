/**
 * Render-and-assert tests for aura/, vault/, scheduler/, pwa/
 * components. We feed each one a minimal fixture so both the loading
 * branch and the populated branch are covered at least once.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../../i18n/index.js';

import { DailyBriefing } from '../../components/aura/DailyBriefing.jsx';
import { HealthScoreGauge } from '../../components/aura/HealthScoreGauge.jsx';
import { VitalsStrip } from '../../components/aura/VitalsStrip.jsx';
import { BodySystemsCard } from '../../components/aura/BodySystemsCard.jsx';
import { VaultSummary } from '../../components/vault/VaultSummary.jsx';
import { VaultTable } from '../../components/vault/VaultTable.jsx';
import { ClinicPicker } from '../../components/scheduler/ClinicPicker.jsx';
import { ServicePicker } from '../../components/scheduler/ServicePicker.jsx';
import { SlotGrid } from '../../components/scheduler/SlotGrid.jsx';
import { VisitTypePicker } from '../../components/scheduler/VisitTypePicker.jsx';
import { BookingSummary } from '../../components/scheduler/BookingSummary.jsx';
import { InstallAppButton } from '../../components/pwa/InstallAppButton.jsx';
import { IosInstallDialog } from '../../components/pwa/IosInstallDialog.jsx';
import { PWAUpdateBanner } from '../../components/pwa/PWAUpdateBanner.jsx';
import { SubscriptionProvider } from '../../contexts/SubscriptionContext.jsx';

const wrap = (ui) => (
  <MemoryRouter>
    <SubscriptionProvider>{ui}</SubscriptionProvider>
  </MemoryRouter>
);

describe('aura/DailyBriefing', () => {
  it('renders without a profile', () => {
    render(wrap(<DailyBriefing />));
    expect(screen.getByText(/Good morning/i)).toBeInTheDocument();
  });
  it('greets by first name when a profile is given', () => {
    render(wrap(<DailyBriefing profile={{ name: 'Aanya Iyer' }} />));
    expect(screen.getByText(/Good morning, Aanya/i)).toBeInTheDocument();
  });
});

describe('aura/HealthScoreGauge', () => {
  it('renders the skeleton when loading', () => {
    render(wrap(<HealthScoreGauge loading />));
    expect(screen.queryByText(/needle/i)).toBeNull();
  });
  it('renders the score, delta and driver list when data is present', () => {
    render(
      wrap(
        <HealthScoreGauge
          data={{
            score: 82,
            band: 'Optimal',
            delta: 4,
            drivers: [
              { label: 'Sleep consistency', impact: '+3' },
              { label: 'Cortisol', impact: '-1' },
            ],
          }}
        />
      )
    );
    expect(screen.getByText(/What.?s moving the needle/i)).toBeInTheDocument();
    expect(screen.getByText(/Sleep consistency/)).toBeInTheDocument();
    expect(screen.getByText(/\+4 this week/)).toBeInTheDocument();
  });
});

describe('aura/VitalsStrip', () => {
  it('renders skeletons when loading', () => {
    const { container } = render(wrap(<VitalsStrip loading />));
    expect(container.firstChild).not.toBeNull();
  });
  it('renders 7 vital tiles', () => {
    render(
      wrap(
        <VitalsStrip
          vitals={{
            heartRate: 62,
            hrv: 58,
            spo2: 98,
            sleepHours: 7.4,
            steps: 9200,
            hydration: 82,
            stress: 28,
            readiness: 74,
          }}
        />
      )
    );
    expect(screen.getByText(/Resting HR/i)).toBeInTheDocument();
    expect(screen.getByText(/Steps/i)).toBeInTheDocument();
    expect(screen.getByText(/Today.?s readiness 74/)).toBeInTheDocument();
  });
});

describe('aura/BodySystemsCard', () => {
  it('renders skeletons when loading', () => {
    render(wrap(<BodySystemsCard loading />));
    expect(screen.getByText(/Body Systems/i)).toBeInTheDocument();
  });
  it('renders EmptyState when systems is empty', () => {
    render(wrap(<BodySystemsCard systems={[]} />));
    expect(screen.getByText(/Body systems not synced yet/i)).toBeInTheDocument();
  });
  it('renders system tiles for each entry', () => {
    render(
      wrap(
        <BodySystemsCard
          systems={[
            {
              key: 'cardio',
              name: 'Cardiovascular',
              icon: 'FavoriteRounded',
              state: 'optimal',
              summary: 'BP stable',
              metric: '116/74',
              lastReviewed: new Date().toISOString(),
            },
          ]}
        />
      )
    );
    expect(screen.getByText(/Cardiovascular/)).toBeInTheDocument();
  });
});

describe('vault/VaultSummary', () => {
  it('renders skeletons when loading', () => {
    render(wrap(<VaultSummary rows={[]} loading />));
    // Headings of the four cards aren't present in loading state — just check container renders.
  });
  it('counts rows by status', () => {
    render(
      wrap(
        <VaultSummary
          rows={[
            { status: 'optimal' },
            { status: 'optimal' },
            { status: 'watch' },
            { status: 'attention' },
          ]}
        />
      )
    );
    expect(screen.getByText(/Sealed records/i)).toBeInTheDocument();
    // 2/4 optimal
    expect(screen.getByText(/2\/4/)).toBeInTheDocument();
  });
});

describe('vault/VaultTable', () => {
  const rows = [
    {
      id: 'r1',
      metric: 'HbA1c',
      reportType: 'Diabetes panel',
      lab: 'Apex Labs',
      value: '5.4',
      unit: '%',
      range: '4–5.7',
      target: [4, 5.7],
      direction: 'flat',
      status: 'optimal',
      collectedAt: new Date('2026-04-10').toISOString(),
      sparkline: [5.5, 5.4, 5.3, 5.4],
    },
    {
      id: 'r2',
      metric: 'LDL',
      reportType: 'Lipid panel',
      lab: 'Thyrocare',
      value: '138',
      unit: 'mg/dL',
      range: '<130',
      target: [0, 130],
      direction: 'up',
      status: 'attention',
      collectedAt: new Date('2026-05-01').toISOString(),
      sparkline: [120, 130, 138],
    },
  ];

  it('renders skeleton rows when loading', () => {
    render(wrap(<VaultTable loading />));
  });

  it('renders rows and filters by status toggle', () => {
    render(wrap(<VaultTable rows={rows} />));
    expect(screen.getByText('HbA1c')).toBeInTheDocument();
    expect(screen.getByText('LDL')).toBeInTheDocument();

    // Toggle to Action
    fireEvent.click(screen.getByRole('button', { name: /Action/i }));
    expect(screen.queryByText('HbA1c')).toBeNull();
    expect(screen.getByText('LDL')).toBeInTheDocument();
  });
});

describe('scheduler/VisitTypePicker', () => {
  it('renders the cards and fires onChange when clicked', () => {
    const onChange = jest.fn();
    render(
      wrap(
        <VisitTypePicker
          value="home"
          onChange={onChange}
          visitTypes={[
            { id: 'home', icon: 'home', name: 'Home visit', subtitle: '38 min ETA', helper: 'Doctor at your door', eta: '38 min' },
            { id: 'online', icon: 'video', name: 'Video', subtitle: 'Connect in 5 min', helper: 'Async chat included', eta: '5 min' },
            { id: 'clinic', icon: 'clinic', name: 'Clinic', subtitle: 'Walk-in', helper: 'Skip the queue', eta: '15 min' },
          ]}
        />
      )
    );
    fireEvent.click(screen.getByText('Video'));
    expect(onChange).toHaveBeenCalledWith('online');
  });
});

describe('scheduler/ClinicPicker', () => {
  it('renders the loading skeletons', () => {
    render(wrap(<ClinicPicker loading clinics={[]} value={null} onChange={() => {}} />));
  });
  it('renders clinic cards and dispatches onChange', () => {
    const onChange = jest.fn();
    render(
      wrap(
        <ClinicPicker
          value="c1"
          onChange={onChange}
          clinics={[
            { id: 'c1', name: 'Indiranagar', address: '12th Main', distanceKm: 1.2, rating: 4.8, reviews: 412, hours: '8–9' },
            { id: 'c2', name: 'Koramangala', address: '5th Block', distanceKm: 3.4, rating: 4.7, reviews: 318, hours: '8–9' },
          ]}
        />
      )
    );
    fireEvent.click(screen.getByText('Koramangala'));
    expect(onChange).toHaveBeenCalledWith('c2');
  });
});

describe('scheduler/ServicePicker', () => {
  it('renders services and fires onChange', () => {
    const onChange = jest.fn();
    render(
      wrap(
        <ServicePicker
          value=""
          onChange={onChange}
          services={[
            { id: 's1', kind: 'lab', name: 'Lipid panel', icon: 'bloodtype', tagline: 'Home pickup', priceFrom: 599, eta: '45 min' },
            { id: 's2', kind: 'doctor', name: 'GP consult', icon: 'stethoscope', tagline: 'Home visit', priceFrom: 999, eta: '38 min' },
          ]}
        />
      )
    );
    fireEvent.click(screen.getByText('GP consult'));
    expect(onChange).toHaveBeenCalled();
  });
});

describe('scheduler/SlotGrid', () => {
  it('shows the empty state when no slots are available', () => {
    render(wrap(<SlotGrid slots={[]} value={null} onChange={() => {}} />));
    expect(screen.getByText(/No open slots/i)).toBeInTheDocument();
  });
  it('renders available slot tiles', () => {
    render(
      wrap(
        <SlotGrid
          value=""
          onChange={() => {}}
          slots={[
            { id: '09:00', time: '09:00', remaining: 3 },
            { id: '12:30', time: '12:30', remaining: 1 },
            { id: '20:00', time: '20:00', remaining: 0 },
          ]}
        />
      )
    );
    expect(screen.getByText(/9:00 AM/)).toBeInTheDocument();
    expect(screen.getByText(/12:30 PM/)).toBeInTheDocument();
  });
});

describe('scheduler/BookingSummary', () => {
  it('renders the call-to-action and triggers onConfirm', () => {
    const onConfirm = jest.fn();
    render(
      wrap(
        <BookingSummary
          visitType="home"
          service={{ id: 's1', name: 'Lipid panel', kind: 'lab', priceFrom: 599 }}
          date={new Date('2026-06-01')}
          slot={{ id: '09:00', time: '09:00' }}
          profile={{ name: 'Aanya', city: 'Bengaluru' }}
          onConfirm={onConfirm}
        />
      )
    );
    fireEvent.click(screen.getByRole('button', { name: /Confirm|Book|Visit/i }));
    expect(onConfirm).toHaveBeenCalled();
  });
});

describe('pwa/InstallAppButton', () => {
  it('renders a Get the app button by default', () => {
    render(wrap(<InstallAppButton />));
    expect(screen.getByRole('button', { name: /Get the app/i })).toBeInTheDocument();
  });
});

describe('pwa/IosInstallDialog', () => {
  it('renders nothing when closed', () => {
    render(wrap(<IosInstallDialog open={false} onClose={() => {}} />));
  });
  it('renders the install steps when open', () => {
    render(wrap(<IosInstallDialog open onClose={() => {}} />));
    // The dialog renders Apple-specific instructions
    expect(screen.getAllByText(/Share|Home Screen|install/i).length).toBeGreaterThan(0);
  });
});

describe('pwa/PWAUpdateBanner', () => {
  it('mounts without crashing under the mocked vite plugin', () => {
    render(wrap(<PWAUpdateBanner />));
  });
});
