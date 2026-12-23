function Card({ title, description, actions, children, className = '' }) {
  return (
    <section className={`rounded border border-line-default bg-surface-card-mid ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-default px-5 py-4">
          <div>
            {title && (
              <h2 className="font-display text-base font-semibold text-text-high">{title}</h2>
            )}
            {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

export default Card;
