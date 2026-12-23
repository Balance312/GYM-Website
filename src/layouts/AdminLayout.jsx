import {
  Award,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  UserRound,
  Users,
} from 'lucide-react';
import AppShell from './AppShell';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/trainers', label: 'Trainers', icon: UserRound },
  { to: '/admin/sessions', label: 'Sessions', icon: CalendarDays },
  { to: '/admin/plans', label: 'Membership plans', icon: CreditCard },
  { to: '/admin/specializations', label: 'Specializations', icon: Award },
];

function AdminLayout() {
  return <AppShell items={NAV_ITEMS} title="Staff console" />;
}

export default AdminLayout;
