import ArticleCard from './ArticleCard'
import type { ArticleWithRelations } from '@/types/database'

export default function ArticleList({
  articles,
  locale,
  emptyMessage,
}: {
  articles: ArticleWithRelations[]
  locale: string
  emptyMessage: string
}) {
  if (articles.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">📰</p>
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} locale={locale} />
      ))}
    </div>
  )
}
