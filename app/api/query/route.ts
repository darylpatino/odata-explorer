import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    },
  })

  if (!response.ok) {
    return NextResponse.json(
      { error: `OData request failed: ${response.status} ${response.statusText}` },
      { status: response.status }
    )
  }

  const data = await response.json()
  return NextResponse.json(data)
}
