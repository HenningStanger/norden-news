import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatRelativeTime } from '@/lib/utils'
import type { ArticleWithRelations } from '@/types/database'

interface Props {
  params: Promise<{ locale: string; slug: string }>
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  const t = await getTranslations('article')

  const supabase = await createClient()

  const { data: article } = await supabase
    .from('articles')
    .select('*, sources(name, url), countries(name_no, name_sv, name_da, name_en, flag_emoji)')
    .or(`slug.eq.${slug},id.eq.${slug}`)
    .eq('is_visible', true)
    .single()

  if (!article) notFound()

  const a = article as ArticleWithRelations

  const countryName = locale === 'sv' ? a.countries?.name_sv
    : locale === 'da' ? a.countries?.name_da
    : locale === 'en' ? a.countries?.name_en
    : a.countries?.name_no

  return (
    <article className="max-w-2xl mx-auto">
      <Link
        href={`/${locale}`}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        ← {t('back')}
      </Link>

      <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
        <span>{a.countries?.flag_emoji}</span>
        <span>{countryName}</span>
        {a.sources && (
          <>
            <span>·</span>
            <a
              href={a.sources.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-900 transition-colors"
            >
              {a.sources.name}
            </a>
          </>
        )}
        <span>·</span>
        <span>{formatRelativeTime(a.published_at, locale)}</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">{a.title}</h1>

      {a.author && (
        <p className="text-sm text-gray-500 mb-4">
          {t('publishedBy')} {a.author}
        </p>
      )}

      {a.image_url && (
        <img
          src={a.image_url}
          alt={a.title}
          className="w-full rounded-lg mb-6 object-cover max-h-80"
        />
      )}

      {a.description && (
        <p className="text-lg text-gray-700 mb-6 leading-relaxed">{a.description}</p>
      )}

      <a
        href={a.source_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium"
      >
        {t('readFull')} {a.sources ? `${t('at')} ${a.sources.name}` : ''} →
      </a>
    </article>
  )
}
