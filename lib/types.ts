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

export interface QueryParams {
  select: string[]
  filter: string
  orderby: string
  top: number
  skip: number
}
