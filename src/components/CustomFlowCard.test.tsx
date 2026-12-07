import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi } from '../test-utils';
import type { CustomFlow } from '../types';
import CustomFlowCard from './CustomFlowCard';

const flow = (overrides: Partial<CustomFlow> = {}): CustomFlow => ({
  label: 'Jadhagam Pro',
  edit_url: 'https://admin.test/#instagram',
  enabled: true,
  handled_7d: 12,
  failed_7d: 0,
  sent_count: 30,
  ...overrides,
});

it('shows the flow like an automation, with a link to where it is designed', () => {
  render(<CustomFlowCard flow={flow()} onChanged={vi.fn()} onError={vi.fn()} />);
  const card = screen.getByRole('listitem', { name: 'Jadhagam Pro' });
  expect(within(card).getByText('Custom flow')).toBeInTheDocument();
  expect(within(card).getByText(/12 handled this week · 30 messages sent/)).toBeInTheDocument();
  expect(within(card).getByRole('link', { name: 'Edit Jadhagam Pro' })).toHaveAttribute('href', 'https://admin.test/#instagram');
  expect(within(card).getByText(/Your auto-replies wait while it is on/)).toBeInTheDocument();
});

it('pauses it, and says the auto-replies answer then', async () => {
  const api = mockApi({ 'PATCH /api/custom-flow': flow({ enabled: false }) });
  const onChanged = vi.fn();
  const { rerender } = render(<CustomFlowCard flow={flow()} onChanged={onChanged} onError={vi.fn()} />);

  await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
  await waitFor(() => expect(onChanged).toHaveBeenCalled());
  expect(api.calls[0]).toEqual({ method: 'PATCH', path: '/api/custom-flow', body: { enabled: false } });

  rerender(<CustomFlowCard flow={flow({ enabled: false, failed_7d: 2 })} onChanged={onChanged} onError={vi.fn()} />);
  expect(screen.getByText('Paused')).toBeInTheDocument();
  expect(screen.getByText('2 failed this week')).toBeInTheDocument();
  expect(screen.getByText(/your auto-replies answer instead/)).toBeInTheDocument();
});
