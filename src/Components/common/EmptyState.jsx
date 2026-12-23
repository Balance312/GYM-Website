function EmptyState({ title, message, action }) {
  return (
    <div className="rounded border border-dashed border-line-default bg-surface-card-low px-6 py-12 text-center">
      <h2 className="font-display text-base font-semibold text-text-high">{title}</h2>
      {message && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">{message}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export default EmptyState;
