import { useMemo, useState, type MouseEvent } from "react"

export type SortDirection = "asc" | "desc"

interface Sort<T> {
  column: string
  direction: SortDirection
  compare: (a: T, b: T) => number
}

export function useTableSort<T>(rows: T[], initialColumn?: string) {
  const [sort, setSort] = useState<Sort<T>>()
  const sortColumn = sort?.column ?? initialColumn
  const sortDirection = sort?.direction ?? "desc"

  const sortedRows = useMemo(() => {
    if (!sort) return rows
    const sorted = [...rows].sort(sort.compare)
    return sort.direction === "desc" ? sorted.reverse() : sorted
  }, [rows, sort])

  function onSortClick(
    event: MouseEvent<HTMLAnchorElement>,
    column: string,
    compare: Sort<T>["compare"]
  ) {
    event.preventDefault()
    const descending = column === sortColumn && sortDirection === "asc"
    setSort({ column, compare, direction: descending ? "desc" : "asc" })
  }

  return { sortedRows, sortColumn, sortDirection, onSortClick }
}
