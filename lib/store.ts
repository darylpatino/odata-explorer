import { create } from 'zustand'
import type { ODataMetadata, ODataEntitySet, QueryParams } from './types'
import { buildODataUrl } from './query-builder'

export const defaultQueryParams: QueryParams = {
  select: [],
  filters: [],
  rawFilter: '',
  filterMode: 'visual',
  orderby: '',
  orderbyDirection: 'asc',
  top: 0,
}

interface AppState {
  serviceUrl: string
  metadata: ODataMetadata | null
  selectedEntitySet: ODataEntitySet | null
  queryParams: QueryParams
  results: Record<string, unknown>[]
  totalCount: number
  page: number
  pageSize: number
  loadingMetadata: boolean
  loadingResults: boolean
  metadataError: string | null
  resultsError: string | null

  setServiceUrl: (url: string) => void
  connect: () => Promise<void>
  selectEntitySet: (entitySet: ODataEntitySet) => Promise<void>
  setQueryParams: (params: Partial<QueryParams>) => void
  executeQuery: () => Promise<void>
  setPage: (page: number) => Promise<void>
}

async function fetchResults(
  serviceUrl: string,
  entitySet: ODataEntitySet,
  queryParams: QueryParams,
  page: number,
  pageSize: number,
  set: (state: Partial<AppState>) => void
) {
  set({ loadingResults: true, resultsError: null })
  const properties = entitySet.entity?.properties ?? []
  const effectiveTop = queryParams.top > 0 ? queryParams.top : pageSize
  const skip = page * effectiveTop
  const oDataUrl = buildODataUrl(serviceUrl, entitySet.name, { ...queryParams, top: effectiveTop }, properties, skip)

  try {
    const res = await fetch(`/api/query?url=${encodeURIComponent(oDataUrl)}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Failed to fetch results')
    set({ results: data.value ?? [], totalCount: data['@odata.count'] ?? 0, loadingResults: false })
  } catch (err) {
    set({ resultsError: err instanceof Error ? err.message : 'Unknown error', loadingResults: false })
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  serviceUrl: 'https://services.odata.org/V4/Northwind/Northwind.svc',
  metadata: null,
  selectedEntitySet: null,
  queryParams: defaultQueryParams,
  results: [],
  totalCount: 0,
  page: 0,
  pageSize: 20,
  loadingMetadata: false,
  loadingResults: false,
  metadataError: null,
  resultsError: null,

  setServiceUrl: (url) => set({ serviceUrl: url }),

  connect: async () => {
    const { serviceUrl } = get()
    if (!serviceUrl) return
    set({ loadingMetadata: true, metadataError: null, metadata: null, selectedEntitySet: null, results: [], totalCount: 0 })
    try {
      const res = await fetch(`/api/metadata?url=${encodeURIComponent(serviceUrl)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to fetch metadata')
      set({ metadata: data, loadingMetadata: false })
    } catch (err) {
      set({ metadataError: err instanceof Error ? err.message : 'Unknown error', loadingMetadata: false })
    }
  },

  selectEntitySet: async (entitySet) => {
    const { serviceUrl, pageSize } = get()
    set({ selectedEntitySet: entitySet, page: 0, results: [], totalCount: 0, queryParams: defaultQueryParams })
    await fetchResults(serviceUrl, entitySet, defaultQueryParams, 0, pageSize, set)
  },

  setQueryParams: (params) => set(state => ({ queryParams: { ...state.queryParams, ...params } })),

  executeQuery: async () => {
    const { serviceUrl, selectedEntitySet, queryParams, pageSize } = get()
    if (!selectedEntitySet) return
    set({ page: 0, results: [], totalCount: 0 })
    await fetchResults(serviceUrl, selectedEntitySet, queryParams, 0, pageSize, set)
  },

  setPage: async (page) => {
    const { serviceUrl, selectedEntitySet, queryParams, pageSize } = get()
    if (!selectedEntitySet) return
    set({ page })
    await fetchResults(serviceUrl, selectedEntitySet, queryParams, page, pageSize, set)
  },
}))
