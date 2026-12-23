function Table({ columns, caption, children }) {
  return (
    <div className="overflow-x-auto rounded border border-line-default bg-surface-card-low">
      <table className="w-full min-w-[640px] border-collapse text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-line-default">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted ${column.className ?? ''}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-subtle">{children}</tbody>
      </table>
    </div>
  );
}

export default Table;
