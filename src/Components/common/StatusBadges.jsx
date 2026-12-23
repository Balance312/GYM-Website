import { MEMBERSHIP_STATUS, SESSION_STATUS } from '../../utils/constants';
import StatusBadge from './StatusBadge';

export function SessionStatusBadge({ status }) {
  const meta = SESSION_STATUS[status] ?? { label: status ?? 'Unknown', tone: 'neutral' };
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function MembershipStatusBadge({ status }) {
  const meta = MEMBERSHIP_STATUS[status] ?? { label: status ?? 'Unknown', tone: 'neutral' };
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}
