import { Link, NavLink, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { ROLE_HOME } from '../utils/constants';
import BrandMark from '../Components/common/BrandMark';
import Footer from '../Components/common/Footer';

const PUBLIC_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/plans', label: 'Membership plans' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function PublicLayout() {
  const { isAuthenticated, role } = useAuth();

  return (
    <div className="flex min-h-dvh flex-col bg-surface-base">
      <header className="sticky top-0 z-30 border-b border-line-subtle bg-surface-base/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Gym Management System home">
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Public navigation">
            {PUBLIC_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  [
                    'rounded px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-primary'
                      : 'text-text-muted hover:bg-surface-card-low hover:text-text-default',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                to={ROLE_HOME[role] ?? '/login'}
                className="rounded bg-primary px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
              >
                Open console
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded px-3 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-text-muted transition-colors hover:text-text-default sm:block"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded bg-primary px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-on-primary transition-colors hover:bg-primary-hover"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto border-t border-line-subtle px-4 py-2 md:hidden"
          aria-label="Public navigation"
        >
          {PUBLIC_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                [
                  'whitespace-nowrap rounded px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-dim text-primary'
                    : 'text-text-muted hover:text-text-default',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;
