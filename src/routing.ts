import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['no', 'sv', 'da', 'en'],
  defaultLocale: 'no',
  localePrefix: 'always',
})
