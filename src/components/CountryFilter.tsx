'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

const countries = [
  { id: null, labelKey: 'all' as const, emoji: '🌍' },
  { id: 'NO', labelKey: 'norway' as const, emoji: '🇳🇴' },
  { id: 'SE', labelKey: 'sweden' as const, emoji: '🇸🇪' },
  { id: 'DK', labelKey: 'denmark' as const, emoji: '🇩🇰' },
]

export default function CountryFilter({
  activeCountry,
  locale,
}: {
  activeCountry?: string
  locale: string
}) {
  const t = useTranslations('filter')

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {countries.map((c) => {
        const href = c.id ? `/${locale}?country=${c.id}` : `/${locale}`
        const isActive = c.id ? activeCountry === c.id : !activeCountry

        return (
          <Link
            key={c.id ?? 'all'}
            href={href}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span>{c.emoji}</span>
            <span>{t(c.labelKey)}</span>
          </Link>
        )
      })}
    </div>
  )
}
