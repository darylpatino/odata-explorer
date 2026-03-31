'use client'

import { useAppStore } from '@/lib/store'
import { buildODataUrl, buildVisualFilter } from '@/lib/query-builder'
import { SelectPicker } from './SelectPicker'
import { FilterBuilder } from './FilterBuilder'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function QueryFields() {
  const { selectedEntitySet, queryParams, setQueryParams } = useAppStore()
  const properties = selectedEntitySet?.entity?.properties ?? []
  const fieldNames = properties.map(p => p.name)

  return (
    <div className="flex items-start gap-4">
      <div className="flex-1 space-y-1">
        <Label className="text-xs text-muted-foreground">$select</Label>
        <SelectPicker fields={fieldNames} selected={queryParams.select} onChange={select => setQueryParams({ select })} />
      </div>
      <div className="w-52 space-y-1">
        <Label className="text-xs text-muted-foreground">$orderby</Label>
        <div className="flex gap-1">
          <Select value={queryParams.orderby || '__none__'} onValueChange={v => setQueryParams({ orderby: v === '__none__' ? '' : v })}>
            <SelectTrigger className="flex-1 h-8 font-mono text-xs"><SelectValue placeholder="None" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__" className="text-xs">None</SelectItem>
              {fieldNames.map(f => <SelectItem key={f} value={f} className="font-mono text-xs">{f}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0 text-xs"
            onClick={() => setQueryParams({ orderbyDirection: queryParams.orderbyDirection === 'asc' ? 'desc' : 'asc' })}>
            {queryParams.orderbyDirection === 'asc' ? '↑' : '↓'}
          </Button>
        </div>
      </div>
      <div className="w-20 space-y-1">
        <Label className="text-xs text-muted-foreground">$top</Label>
        <Input type="number" min={0} value={queryParams.top || ''} placeholder="20"
          onChange={e => setQueryParams({ top: parseInt(e.target.value) || 0 })}
          className="h-8 text-xs" />
      </div>
    </div>
  )
}

function QueryFilters() {
  const { selectedEntitySet, queryParams, setQueryParams } = useAppStore()
  const properties = selectedEntitySet?.entity?.properties ?? []

  function handleModeChange(filterMode: 'visual' | 'raw') {
    if (filterMode === 'raw' && queryParams.filterMode === 'visual') {
      const expression = buildVisualFilter(queryParams.filters, properties)
      setQueryParams({ filterMode, rawFilter: expression || queryParams.rawFilter })
    } else {
      setQueryParams({ filterMode })
    }
  }

  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">$filter</Label>
      <FilterBuilder
        filters={queryParams.filters}
        rawFilter={queryParams.rawFilter}
        filterMode={queryParams.filterMode}
        properties={properties}
        onFiltersChange={filters => setQueryParams({ filters })}
        onRawFilterChange={rawFilter => setQueryParams({ rawFilter })}
        onModeChange={handleModeChange}
      />
    </div>
  )
}

function QueryFooter() {
  const { selectedEntitySet, serviceUrl, queryParams, executeQuery, loadingResults } = useAppStore()
  const properties = selectedEntitySet?.entity?.properties ?? []
  const previewUrl = selectedEntitySet
    ? buildODataUrl(serviceUrl, selectedEntitySet.name, queryParams, properties, 0)
    : ''

  return (
    <div className="flex items-center gap-2">
      <code className="flex-1 truncate text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
        {previewUrl}
      </code>
      <Button size="sm" onClick={executeQuery} disabled={loadingResults}>
        {loadingResults ? 'Loading...' : 'Execute'}
      </Button>
    </div>
  )
}

export function QueryBuilder() {
  const { selectedEntitySet } = useAppStore()
  if (!selectedEntitySet) return null

  return (
    <div className="border-b px-4 py-3 space-y-3 bg-muted/20 shrink-0">
      <QueryFields />
      <QueryFilters />
      <QueryFooter />
    </div>
  )
}
