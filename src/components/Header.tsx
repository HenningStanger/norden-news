'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

const localeLabels: Record<string, string> = {
  no: 'NO',
  sv: 'SV',
  da: 'DA',
  en: 'EN',
}

const locales = ['no', 'sv', 'da', 'en'] as const

export default function Header({ locale }: { locale: string }) {
  const t = useTranslations('nav')

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-14">
          <Link href={`/${locale}`} className="font-bold text-xl tracking-tight text-gray-900">
            🌍 Norden News
          </Link>

          <nav className="hidden sm:flex items-center gap-4 text-sm font-medium">
            <Link href={`/${locale}?country=NO`} className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors">
              🇳🇴 {t('norway')}
            </Link>
            <Link href={`/${locale}?country=SE`} className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors">
              🇸🇪 {t('sweden')}
            </Link>
            <Link href={`/${locale}?country=DK`} className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors">
              🇩🇰 {t('denmark')}
            </Link>
          </nav>

          <div className="flex items-center gap-1">
            {locales.map((l) => (
              <Link
                key={l}
                href={`/${l}`}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  l === locale
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {localeLabels[l]}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
