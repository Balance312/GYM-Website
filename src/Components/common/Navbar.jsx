import { Menu, X } from 'lucide-react';

function Navbar({ title, isMenuOpen, onToggleMenu }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line-subtle bg-surface-base/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="rounded border border-line-default p-2 text-text-muted transition-colors hover:border-line-strong hover:text-text-default lg:hidden"
        >
          {isMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>

        <p className="truncate font-display text-sm font-semibold text-text-muted sm:text-base">
          {title}
        </p>
      </div>
    </header>
  );
}

export default Navbar;
