import { XMLParser } from 'fast-xml-parser'
import type { ODataEntity, ODataEntitySet, ODataMetadata, ODataProperty, ODataNavigationProperty } from './types'

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) =>
    ['EntityType', 'Property', 'NavigationProperty', 'PropertyRef', 'EntitySet', 'Schema'].includes(name),
})

export function parseMetadata(xml: string): ODataMetadata {
  const parsed = parser.parse(xml)

  const dataServices = parsed?.['edmx:Edmx']?.['edmx:DataServices']
  const allSchemas: Record<string, unknown>[] = (dataServices?.['Schema'] ?? []) as Record<string, unknown>[]
  const schema = allSchemas[0]

  if (!schema) throw new Error('Could not find Schema in metadata')

  const namespace: string = (schema['@_Namespace'] as string) ?? ''
  const entityTypes: unknown[] = (schema['EntityType'] as unknown[]) ?? []
  const entityTypeMap = new Map<string, ODataEntity>()

  for (const et of entityTypes) {
    const raw = et as Record<string, unknown>
    const name: string = (raw['@_Name'] as string) ?? ''

    const keyRefs = (raw['Key'] as Record<string, unknown>)?.['PropertyRef'] ?? []
    const keyNames: string[] = (Array.isArray(keyRefs) ? keyRefs : [keyRefs]).map(
      (k: unknown) => (k as Record<string, string>)['@_Name']
    )

    const rawProps: unknown[] = (raw['Property'] as unknown[]) ?? []
    const properties: ODataProperty[] = rawProps.map((p) => {
      const prop = p as Record<string, string>
      return {
        name: prop['@_Name'],
        type: prop['@_Type'],
        nullable: prop['@_Nullable'] !== 'false',
        isKey: keyNames.includes(prop['@_Name']),
      }
    })

    const rawNavProps: unknown[] = (raw['NavigationProperty'] as unknown[]) ?? []
    const navigationProperties: ODataNavigationProperty[] = rawNavProps.map((n) => {
      const nav = n as Record<string, string>
      return { name: nav['@_Name'], type: nav['@_Type'], partner: nav['@_Partner'] }
    })

    entityTypeMap.set(name, { name, properties, navigationProperties, keyNames })
  }

  const containerSchema = allSchemas.find(
    (s) => (s as Record<string, unknown>)['EntityContainer'] !== undefined
  ) as Record<string, unknown> | undefined
  const container = containerSchema?.['EntityContainer'] as Record<string, unknown> | undefined
  const rawEntitySets: unknown[] = (container?.['EntitySet'] as unknown[]) ?? []

  const entitySets: ODataEntitySet[] = rawEntitySets.map((es) => {
    const raw = es as Record<string, string>
    const entityTypeName = raw['@_EntityType']
    const localTypeName = entityTypeName?.split('.').pop() ?? entityTypeName
    return {
      name: raw['@_Name'],
      entityTypeName,
      entity: entityTypeMap.get(localTypeName),
    }
  })

  return { namespace, entities: Array.from(entityTypeMap.values()), entitySets }
}
