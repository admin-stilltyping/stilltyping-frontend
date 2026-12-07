import { useState } from 'react';
import { api } from '../api';
import { Icon } from '../icons';
import type { CustomFlow } from '../types';

interface Props {
  flow: CustomFlow;
  onChanged: () => void | Promise<void>;
  onError: (message: string) => void;
}

/** An account whose conversations run as code, shown like an automation. The flow
 * itself is designed in the other app; here it can only be switched on and off. */
export default function CustomFlowCard({ flow, onChanged, onError }: Props) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await api.setCustomFlowEnabled(!flow.enabled);
      await onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const body = (
    <>
      <span className="rule-media">
        <Icon name="bot" size={16} />
      </span>
      <span className="rule-body">
        <span className="rule-title">
          {flow.label}
          <span className="tag">Custom flow</span>
          {!flow.enabled && <span className="tag">Paused</span>}
          {flow.failed_7d > 0 && <span className="tag tag-warn">{flow.failed_7d} failed this week</span>}
        </span>
        <span className="muted small">
          Comments, DMs & stories · {flow.handled_7d} handled this week · {flow.sent_count}{' '}
          {flow.sent_count === 1 ? 'message' : 'messages'} sent
        </span>
        <span className="small rule-trigger">
          {flow.enabled
            ? 'Answers every comment and DM with its own conversation. Your auto-replies wait while it is on; spam filters still run first.'
            : 'Paused: your auto-replies answer instead.'}
        </span>
      </span>
      {flow.edit_url && <Icon name="chevronRight" size={16} />}
    </>
  );

  return (
    <ul className="rules">
      <li className={`rule rule-flow ${flow.enabled ? '' : 'rule-paused'}`} aria-label={flow.label}>
        {flow.edit_url ? (
          <a className="rule-open" href={flow.edit_url} target="_blank" rel="noreferrer" aria-label={`Edit ${flow.label}`}>
            {body}
          </a>
        ) : (
          <div className="rule-open">{body}</div>
        )}
        <div className="rule-actions">
          <button
            type="button"
            className={`switch ${flow.enabled ? 'on' : ''}`}
            aria-pressed={flow.enabled}
            disabled={busy}
            onClick={toggle}
          >
            {flow.enabled ? 'Pause' : 'Resume'}
          </button>
        </div>
      </li>
    </ul>
  );
}
