'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { FilterRow, FilterOperator, ODataProperty } from '@/lib/types'
import { getOperatorsForType } from '@/lib/query-builder'

interface FilterRowItemProps {
  row: FilterRow
  properties: ODataProperty[]
  onChange: (row: FilterRow) => void
  onRemove: () => void
}

function FilterRowItem({ row, properties, onChange, onRemove }: FilterRowItemProps) {
  const prop = properties.find(p => p.name === row.field)
  const operators = prop ? getOperatorsForType(prop.type) : (['eq', 'ne'] as FilterOperator[])

  function handleFieldChange(field: string) {
    const newProp = properties.find(p => p.name === field)
    const ops = newProp ? getOperatorsForType(newProp.type) : (['eq'] as FilterOperator[])
    onChange({ ...row, field, operator: ops[0] })
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={row.field || '__none__'} onValueChange={v => handleFieldChange(v === '__none__' ? '' : v)}>
        <SelectTrigger className="w-36 h-7 font-mono text-xs"><SelectValue placeholder="Field" /></SelectTrigger>
        <SelectContent>
          {properties.map(p => <SelectItem key={p.name} value={p.name} className="font-mono text-xs">{p.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={row.operator} onValueChange={op => onChange({ ...row, operator: op as FilterOperator })}>
        <SelectTrigger className="w-28 h-7 text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>
          {operators.map(op => <SelectItem key={op} value={op} className="text-xs">{op}</SelectItem>)}
        </SelectContent>
      </Select>
      <Input value={row.value} onChange={e => onChange({ ...row, value: e.target.value })}
        placeholder="Value" className="flex-1 h-7 text-xs font-mono" />
      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={onRemove}>×</Button>
    </div>
  )
}

interface FilterBuilderProps {
  filters: FilterRow[]
  rawFilter: string
  filterMode: 'visual' | 'raw'
  properties: ODataProperty[]
  onFiltersChange: (filters: FilterRow[]) => void
  onRawFilterChange: (raw: string) => void
  onModeChange: (mode: 'visual' | 'raw') => void
}

function newRow(): FilterRow {
  return { id: Math.random().toString(36).slice(2), field: '', operator: 'eq', value: '' }
}

export function FilterBuilder({ filters, rawFilter, filterMode, properties, onFiltersChange, onRawFilterChange, onModeChange }: FilterBuilderProps) {
  function updateRow(id: string, row: FilterRow) {
    onFiltersChange(filters.map(r => r.id === id ? row : r))
  }

  return (
    <Tabs value={filterMode} onValueChange={v => onModeChange(v as 'visual' | 'raw')}>
      <TabsList className="h-7">
        <TabsTrigger value="visual" className="text-xs">Visual</TabsTrigger>
        <TabsTrigger value="raw" className="text-xs">Raw</TabsTrigger>
      </TabsList>
      <TabsContent value="visual" className="mt-2 space-y-2">
        {filters.map(row => (
          <FilterRowItem key={row.id} row={row} properties={properties}
            onChange={r => updateRow(row.id, r)}
            onRemove={() => onFiltersChange(filters.filter(r => r.id !== row.id))} />
        ))}
        <Button variant="outline" size="sm" className="h-7 text-xs"
          onClick={() => onFiltersChange([...filters, newRow()])}>
          + Add filter
        </Button>
      </TabsContent>
      <TabsContent value="raw" className="mt-2">
        <Input value={rawFilter} onChange={e => onRawFilterChange(e.target.value)}
          placeholder="e.g. City eq 'London' and Age gt 25" className="font-mono text-xs h-7" />
      </TabsContent>
    </Tabs>
  )
}
