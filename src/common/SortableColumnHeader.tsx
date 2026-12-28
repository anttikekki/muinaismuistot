import type { SortDirection } from "./useTableSort"

interface Props<T> {
  name: string
  valueFn: (row: T) => string | number
  sortColumn?: string
  sortDirection: SortDirection
  onSort: (column: string, compare: (a: T, b: T) => number) => void
}

export function SortableColumnHeader<T>({
  name,
  valueFn,
  sortColumn,
  sortDirection,
  onSort
}: Props<T>) {
  const active = name === sortColumn
  const ascending = sortDirection === "asc"

  function compare(a: T, b: T) {
    const left = valueFn(a)
    const right = valueFn(b)
    return typeof left === "number" && typeof right === "number"
      ? left - right
      : String(left).localeCompare(String(right))
  }

  return (
    <th
      scope="col"
      aria-sort={active ? (ascending ? "ascending" : "descending") : undefined}
    >
      <button
        type="button"
        className="btn btn-link p-0 border-0 fw-bold text-nowrap"
        onClick={() => onSort(name, compare)}
      >
        {name}
        {active && (
          <i
            aria-hidden="true"
            className={
              ascending
                ? "bi bi-caret-up-fill ms-1"
                : "bi bi-caret-down-fill ms-1"
            }
          />
        )}
      </button>
    </th>
  )
}
