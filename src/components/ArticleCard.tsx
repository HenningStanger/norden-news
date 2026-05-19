import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils'
import type { ArticleWithRelations } from '@/types/database'

const countryEmoji: Record<string, string> = {
  NO: '🇳🇴',
  SE: '🇸🇪',
  DK: '🇩🇰',
}

function getCountryName(article: ArticleWithRelations, locale: string): string {
  const c = article.countries
  if (!c) return article.country_id
  switch (locale) {
    case 'sv': return c.name_sv
    case 'da': return c.name_da
    case 'en': return c.name_en
    default: return c.name_no
  }
}

export default function ArticleCard({
  article,
  locale,
}: {
  article: ArticleWithRelations
  locale: string
}) {
  return (
    <Link href={`/${locale}/article/${article.slug ?? article.id}`}>
      <Card className="h-full hover:shadow-md transition-shadow cursor-pointer overflow-hidden group">
        {article.image_url && (
          <div className="aspect-video overflow-hidden bg-gray-100">
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        )}
        {!article.image_url && (
          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-4xl">
            {countryEmoji[article.country_id] ?? '📰'}
          </div>
        )}
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {countryEmoji[article.country_id]} {getCountryName(article, locale)}
            </Badge>
            {article.sources && (
              <span className="text-xs text-gray-500 truncate">{article.sources.name}</span>
            )}
          </div>
          <h2 className="font-semibold text-gray-900 line-clamp-2 mb-2 leading-snug group-hover:text-blue-700 transition-colors">
            {article.title}
          </h2>
          {article.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">{article.description}</p>
          )}
          <p className="text-xs text-gray-400">
            {formatRelativeTime(article.published_at, locale)}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
