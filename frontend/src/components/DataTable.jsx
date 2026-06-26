import './DataTable.css';

/**
 * Generic sortable table. `columns` is [{ key, label, sortable, render? }].
 * Sorting state is controlled by the parent (sortBy/sortDir + onSort) so it can
 * be wired directly to backend query params.
 */
export default function DataTable({ columns, rows, sortBy, sortDir, onSort, emptyMessage, rowKey }) {
  return (
    <div className="data-table__wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>
                {col.sortable ? (
                  <button
                    type="button"
                    className="data-table__sort-btn"
                    onClick={() => onSort && onSort(col.key)}
                  >
                    {col.label}
                    <SortIcon active={sortBy === col.key} dir={sortDir} />
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="data-table__empty">
                {emptyMessage || 'Nothing to show yet.'}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={rowKey ? rowKey(row) : i}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function SortIcon({ active, dir }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      className={`data-table__sort-icon ${active ? 'data-table__sort-icon--active' : ''} ${
        active && dir === 'desc' ? 'data-table__sort-icon--desc' : ''
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 5v14M6 11l6-6 6 6" />
    </svg>
  );
}
