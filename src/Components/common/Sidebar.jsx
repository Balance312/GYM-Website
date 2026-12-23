import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import BrandMark from './BrandMark';
import useAuth from '../../hooks/useAuth';
import { initials } from '../../utils/helpers';

function Sidebar({ items, onNavigate }) {
  const { user, signOut } = useAuth();
  const displayName = user ? `${user.firstName} ${user.lastName}`.trim() : '';

  function handleSignOut() {
    onNavigate?.();
    signOut();
  }

  return (
    <div className="flex h-full flex-col bg-surface-ground">
      <div className="px-5 py-5">
        <BrandMark />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-primary-dim text-primary'
                    : 'text-text-muted hover:bg-surface-card-low hover:text-text-default',
                ].join(' ')
              }
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-line-subtle px-4 py-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line-default bg-surface-card-mid font-mono text-xs font-semibold text-text-default"
            aria-hidden="true"
          >
            {initials(displayName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-text-high">{displayName}</p>
            <p className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
              {user?.role}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-3 flex w-full items-center gap-2 rounded border border-line-default px-3 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-text-muted transition-colors hover:border-line-strong hover:text-text-default"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
