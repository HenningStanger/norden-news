import { NextResponse } from 'next/server'
import Parser from 'rss-parser'
import { createServiceClient } from '@/lib/supabase/server'
import { slugify } from '@/lib/utils'
import type { Source } from '@/types/database'

type FeedItem = {
  title?: string
  link?: string
  pubDate?: string
  contentSnippet?: string
  content?: string
  creator?: string
  author?: string
  summary?: string
  enclosure?: { url?: string }
  'media:content'?: { $?: { url?: string } }
}

const parser = new Parser<Record<string, unknown>, FeedItem>({
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['dc:creator', 'creator'],
    ],
  },
})

export async function POST() {
  const supabase = createServiceClient()

  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .eq('is_active', true)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const sources = (data ?? []) as Source[]
  const results = []

  for (const source of sources) {
    try {
      const feed = await parser.parseURL(source.rss_url)

      const articles = feed.items.slice(0, 20).map((item) => ({
        source_id: source.id,
        country_id: source.country_id,
        category_id: source.category_id ?? null,
        title: item.title ?? '',
        slug: slugify(`${item.title ?? 'article'}-${Date.now()}`),
        description: item.contentSnippet ?? item.summary ?? null,
        content: item.content ?? null,
        image_url: (item['media:content'] as { $?: { url?: string } })?.$?.url
          ?? item.enclosure?.url
          ?? null,
        author: item.creator ?? item.author ?? null,
        source_url: item.link ?? '',
        published_at: item.pubDate
          ? new Date(item.pubDate).toISOString()
          : new Date().toISOString(),
        is_visible: true,
      })).filter((a) => a.source_url && a.title)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: upsertError } = await (supabase as any)
        .from('articles')
        .upsert(articles, { onConflict: 'source_url', ignoreDuplicates: true })

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from('sources')
        .update({ last_fetched_at: new Date().toISOString(), fetch_error: null })
        .eq('id', source.id)

      results.push({ source: source.name, status: 'ok', count: articles.length, error: upsertError?.message })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from('sources')
        .update({ fetch_error: message })
        .eq('id', source.id)
      results.push({ source: source.name, status: 'error', error: message })
    }
  }

  return NextResponse.json({ fetched: results })
}
