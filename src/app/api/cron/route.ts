import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
  const response = await fetch(`${baseUrl}/api/fetch-rss`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })

  const result = await response.json()
  return NextResponse.json(result)
}
