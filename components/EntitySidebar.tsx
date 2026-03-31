'use client'

import { useAppStore } from '@/lib/store'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export function EntitySidebar() {
  const { metadata, selectedEntitySet, selectEntitySet, loadingMetadata } = useAppStore()

  if (loadingMetadata) {
    return (
      <div className="w-56 border-r bg-muted/30 p-3 space-y-2 shrink-0">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    )
  }

  if (!metadata) {
    return (
      <div className="w-56 border-r bg-muted/30 p-4 shrink-0">
        <p className="text-sm text-muted-foreground">Connect to a service to browse entities.</p>
      </div>
    )
  }

  return (
    <div className="w-56 border-r bg-muted/30 shrink-0 overflow-y-auto">
      <div className="p-3 border-b">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Entities</p>
        <p className="text-xs text-muted-foreground mt-0.5">{metadata.entitySets.length} found</p>
      </div>
      <ul className="p-2 space-y-0.5">
        {metadata.entitySets.map((es) => {
          const isSelected = selectedEntitySet?.name === es.name
          return (
            <li key={es.name}>
              <button
                onClick={() => selectEntitySet(es)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                <span className="truncate font-mono">{es.name}</span>
                {es.entity && (
                  <Badge
                    variant={isSelected ? 'secondary' : 'outline'}
                    className="text-xs shrink-0"
                  >
                    {es.entity.properties.length}
                  </Badge>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
