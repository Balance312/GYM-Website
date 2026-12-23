/**
 * Authentication shell: brand context on desktop, focused form column on all
 * sizes. Role-specific authenticated shells are separate layouts.
 */
import { Outlet } from 'react-router-dom';
import BrandMark from '../Components/common/BrandMark';

function AuthLayout() {
  return (
    <div className="min-h-dvh bg-surface-base lg:grid lg:grid-cols-[minmax(0,46%)_minmax(0,54%)]">
      <aside className="hidden flex-col justify-between border-r border-line-subtle bg-surface-ground px-10 py-10 lg:flex xl:px-14">
        <BrandMark />

        <div className="max-w-[430px]">
          <h2 className="font-display text-[32px] font-semibold leading-[1.2] text-text-high">
            Memberships, sessions, plans, and payments in one operational view.
          </h2>
          <p className="mt-4 text-[15px] leading-6 text-text-muted">
            One place to run front-desk operations, manage training records, and review memberships
            and sessions.
          </p>
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-faint">
          Staff console &middot; Trainer workspace &middot; Member portal
        </p>
      </aside>

      <main className="flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
        <Outlet />
      </main>
    </div>
  );
}

export default AuthLayout;
