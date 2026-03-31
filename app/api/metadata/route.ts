import { NextRequest, NextResponse } from 'next/server'
import { parseMetadata } from '@/lib/metadata-parser'

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  const metadataUrl = url.endsWith('/') ? `${url}$metadata` : `${url}/$metadata`

  const response = await fetch(metadataUrl, {
    headers: { Accept: 'application/xml' },
  })

  if (!response.ok) {
    return NextResponse.json(
      { error: `Failed to fetch metadata: ${response.status} ${response.statusText}` },
      { status: response.status }
    )
  }

  const xml = await response.text()
  const metadata = parseMetadata(xml)

  return NextResponse.json(metadata)
}
