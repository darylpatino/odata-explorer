import type { FilterRow, FilterOperator, QueryParams, ODataProperty } from './types'

export function getFieldType(odataType: string): 'string' | 'number' | 'boolean' | 'date' {
  if (/Int|Decimal|Single|Double|Float/.test(odataType)) return 'number'
  if (/Boolean/.test(odataType)) return 'boolean'
  if (/Date/.test(odataType)) return 'date'
  return 'string'
}

export function getOperatorsForType(odataType: string): FilterOperator[] {
  const type = getFieldType(odataType)
  if (type === 'string') return ['eq', 'ne', 'contains', 'startswith', 'endswith']
  if (type === 'boolean') return ['eq']
  return ['eq', 'ne', 'gt', 'lt', 'ge', 'le']
}

function buildFilterExpression(row: FilterRow, properties: ODataProperty[]): string {
  const prop = properties.find(p => p.name === row.field)
  const isString = !prop || getFieldType(prop.type) === 'string'
  const val = isString ? `'${row.value}'` : row.value
  if (row.operator === 'contains') return `contains(${row.field}, ${val})`
  if (row.operator === 'startswith') return `startswith(${row.field}, ${val})`
  if (row.operator === 'endswith') return `endswith(${row.field}, ${val})`
  return `${row.field} ${row.operator} ${val}`
}

export function buildVisualFilter(filters: FilterRow[], properties: ODataProperty[]): string {
  return filters
    .filter(r => r.field && r.value)
    .map(r => buildFilterExpression(r, properties))
    .join(' and ')
}

export function buildODataUrl(
  serviceUrl: string,
  entitySetName: string,
  params: QueryParams,
  properties: ODataProperty[],
  skip = 0
): string {
  const base = serviceUrl.replace(/\/$/, '')
  const parts: string[] = ['$count=true']
  if (params.select.length > 0) parts.push(`$select=${params.select.join(',')}`)
  const filter = params.filterMode === 'raw'
    ? params.rawFilter.trim()
    : buildVisualFilter(params.filters, properties)
  if (filter) parts.push(`$filter=${encodeURIComponent(filter)}`)
  if (params.orderby) parts.push(`$orderby=${params.orderby} ${params.orderbyDirection}`)
  if (params.top > 0) parts.push(`$top=${params.top}`)
  if (skip > 0) parts.push(`$skip=${skip}`)
  return `${base}/${entitySetName}?${parts.join('&')}`
}
