'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function EndpointBar() {
  const { serviceUrl, setServiceUrl, connect, loadingMetadata, metadataError } = useAppStore()

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') connect()
  }

  return (
    <div className="border-b bg-background px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Service URL</span>
        <Input
          value={serviceUrl}
          onChange={(e) => setServiceUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="https://..."
          className="font-mono text-sm"
        />
        <Button onClick={connect} disabled={loadingMetadata || !serviceUrl}>
          {loadingMetadata ? 'Connecting...' : 'Connect'}
        </Button>
      </div>
      {metadataError && (
        <p className="mt-2 text-sm text-destructive">{metadataError}</p>
      )}
    </div>
  )
}
