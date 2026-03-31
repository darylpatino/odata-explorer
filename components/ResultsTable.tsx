'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function ResultsTable() {
  const { selectedEntitySet, results, totalCount, page, pageSize, setPage, loadingResults, resultsError, queryParams } = useAppStore()

  if (!selectedEntitySet) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground text-sm">
        Select an entity to view its data.
      </div>
    )
  }

  const allColumns = selectedEntitySet.entity?.properties ?? []
  const columns = queryParams.select.length > 0
    ? allColumns.filter(c => queryParams.select.includes(c.name))
    : allColumns

  const effectivePageSize = queryParams.top > 0 ? queryParams.top : pageSize
  const totalPages = Math.ceil(totalCount / effectivePageSize)
  const start = page * effectivePageSize + 1
  const end = Math.min(start + effectivePageSize - 1, totalCount)

  if (loadingResults && results.length === 0) {
    return (
      <div className="flex-1 p-4 space-y-2 overflow-auto">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    )
  }

  if (resultsError) {
    return (
      <div className="flex flex-1 items-center justify-center text-destructive text-sm px-4">
        {resultsError}
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b shrink-0">
        <span className="text-sm font-medium font-mono">{selectedEntitySet.name}</span>
        {totalCount > 0 && (
          <span className="text-sm text-muted-foreground">{start}–{end} of {totalCount}</span>
        )}
      </div>
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map(col => (
                <TableHead key={col.name} className="font-mono text-xs whitespace-nowrap">
                  {col.isKey ? `* ${col.name}` : col.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((row, i) => (
              <TableRow key={i}>
                {columns.map(col => (
                  <TableCell key={col.name} className="font-mono text-xs max-w-xs truncate">
                    {formatValue(row[col.name])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2 border-t shrink-0">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 0 || loadingResults}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page + 1} of {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages - 1 || loadingResults}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
