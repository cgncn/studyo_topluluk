import { cx } from '../cx';
import type { DataTableProps } from '../types';

export function DataTable({ columns, rows, caption }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-text text-body-s">
        {caption && (
          <caption className="pb-8 text-left text-caption text-ink-muted">{caption}</caption>
        )}
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cx(
                  'h-48 bg-surface-inverse px-16 text-label text-ink-inverse',
                  c.numeric ? 'text-right tabular-nums' : 'text-left',
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map((c) => {
                const value = row[c.key];
                return (
                  <td
                    key={c.key}
                    className={cx(
                      'h-48 border-b border-line px-16',
                      c.numeric && 'text-right tabular-nums',
                    )}
                  >
                    {c.render ? c.render(value, row) : (value as React.ReactNode)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
