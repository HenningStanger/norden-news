import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase/server'
import CountryFilter from '@/components/CountryFilter'
import ArticleList from '@/components/ArticleList'
import type { ArticleWithRelations } from '@/types/database'

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ country?: string }>
}

export default async function HomePage({ params, searchParams }: Props) {
  const { locale } = await params
  const { country } = await searchParams
  const t = await getTranslations('home')

  const supabase = await createClient()

  let query = supabase
    .from('articles')
    .select('*, sources(name, url), countries(name_no, name_sv, name_da, name_en, flag_emoji)')
    .eq('is_visible', true)
    .order('published_at', { ascending: false })
    .limit(30)

  if (country) {
    query = query.eq('country_id', country)
  }

  const { data: articles } = await query

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{t('title')}</h1>
        <p className="text-gray-500">{t('subtitle')}</p>
      </div>

      <CountryFilter activeCountry={country} locale={locale} />

      <ArticleList
        articles={(articles ?? []) as ArticleWithRelations[]}
        locale={locale}
        emptyMessage={t('noArticles')}
      />
    </>
  )
}
