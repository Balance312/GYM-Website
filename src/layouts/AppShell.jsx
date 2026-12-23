import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../Components/common/Navbar';
import Sidebar from '../Components/common/Sidebar';

function AppShell({ items, title }) {
  const [menuPath, setMenuPath] = useState(null);
  const location = useLocation();

  const isMenuOpen = menuPath !== null && menuPath === location.pathname;

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenuPath(null);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  function openMenu() {
    setMenuPath(location.pathname);
  }

  function closeMenu() {
    setMenuPath(null);
  }

  const activeItem = items.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = activeItem?.label ?? title;

  return (
    <div className="min-h-dvh bg-surface-base lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden border-r border-line-subtle lg:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar items={items} />
        </div>
      </aside>

      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="absolute inset-0 bg-surface-ground/80" onClick={closeMenu} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-line-subtle">
            <Sidebar items={items} onNavigate={closeMenu} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <Navbar
          title={pageTitle}
          isMenuOpen={isMenuOpen}
          onToggleMenu={isMenuOpen ? closeMenu : openMenu}
        />

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;
