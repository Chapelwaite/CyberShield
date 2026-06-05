import clsx from 'clsx';

/**
 * Reusable dark data table.
 *
 * columns: Array<{
 *   key: string,
 *   header: string,
 *   render?: (row) => ReactNode,
 *   className?: string,        // applied to <td>
 *   headerClassName?: string,  // applied to <th>
 * }>
 * data: Array<object>
 */
export default function DataTable({ columns, data, rowKey = 'id', onRowClick, className }) {
  return (
    <div className={clsx('overflow-x-auto', className)}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500',
                  col.headerClassName
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={row[rowKey] ?? i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={clsx(
                'border-b border-line/60 transition-colors',
                onRowClick && 'cursor-pointer hover:bg-navy-700/50'
              )}
            >
              {columns.map((col) => (
                <td key={col.key} className={clsx('px-4 py-3 align-middle text-slate-300', col.className)}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
