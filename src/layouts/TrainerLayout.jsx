import { ClipboardList, Dumbbell, LayoutDashboard, UserRound, Users } from 'lucide-react';
import AppShell from './AppShell';

const NAV_ITEMS = [
  { to: '/trainer', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/trainer/sessions', label: 'Sessions', icon: Dumbbell },
  { to: '/trainer/members', label: 'Members', icon: Users },
  { to: '/trainer/workout-plans', label: 'Workout plans', icon: ClipboardList },
  { to: '/trainer/profile', label: 'Profile', icon: UserRound },
];

function TrainerLayout() {
  return <AppShell items={NAV_ITEMS} title="Trainer workspace" />;
}

export default TrainerLayout;
