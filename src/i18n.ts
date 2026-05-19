import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale
  return {
    locale: locale ?? 'no',
    messages: (await import(`../messages/${locale ?? 'no'}.json`)).default,
  }
})
