import { CalendarCheck, ClipboardList, CreditCard, LayoutDashboard, UserRound } from 'lucide-react';
import AppShell from './AppShell';

const NAV_ITEMS = [
  { to: '/member', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/member/sessions', label: 'Sessions', icon: CalendarCheck },
  { to: '/member/membership', label: 'Membership', icon: CreditCard },
  { to: '/member/workout', label: 'Workout plan', icon: ClipboardList },
  { to: '/member/profile', label: 'Profile', icon: UserRound },
];

function MemberLayout() {
  return <AppShell items={NAV_ITEMS} title="Member portal" />;
}

export default MemberLayout;
