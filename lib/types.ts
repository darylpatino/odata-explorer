export interface ODataProperty {
  name: string
  type: string
  nullable: boolean
  isKey: boolean
}

export interface ODataNavigationProperty {
  name: string
  type: string
  partner?: string
}

export interface ODataEntity {
  name: string
  properties: ODataProperty[]
  navigationProperties: ODataNavigationProperty[]
  keyNames: string[]
}

export interface ODataEntitySet {
  name: string
  entityTypeName: string
  entity?: ODataEntity
}

export interface ODataMetadata {
  namespace: string
  entities: ODataEntity[]
  entitySets: ODataEntitySet[]
}

export type FilterOperator =
  | 'eq' | 'ne' | 'gt' | 'lt' | 'ge' | 'le'
  | 'contains' | 'startswith' | 'endswith'

export interface FilterRow {
  id: string
  field: string
  operator: FilterOperator
  value: string
}

export interface QueryParams {
  select: string[]
  filters: FilterRow[]
  rawFilter: string
  filterMode: 'visual' | 'raw'
  orderby: string
  orderbyDirection: 'asc' | 'desc'
  top: number
}
