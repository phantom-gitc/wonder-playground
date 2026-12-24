import { env } from 'node:process'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL } = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')
  const productionDomain = env.VERCEL_PROJECT_PRODUCTION_URL
  const siteUrl = VITE_SITE_URL || (productionDomain ? `https://${productionDomain}` : undefined)
  const canonical = siteUrl ? new URL(siteUrl).href : undefined
  const image = canonical ? new URL('/social-card.png', canonical).href : '/social-card.png'

  return {
    plugins: [
      react(),
      {
        name: 'social-metadata',
        transformIndexHtml() {
          const tags = [
            { property: 'og:image', content: image },
            { property: 'og:image:width', content: '1200' },
            { property: 'og:image:height', content: '630' },
            { property: 'og:image:alt', content: 'Wonder. The Oryvanto Play playground.' },
          ].map((attrs) => ({ tag: 'meta', attrs, injectTo: 'head' }))
          if (canonical) {
            tags.push({ tag: 'meta', attrs: { property: 'og:url', content: canonical }, injectTo: 'head' })
            tags.push({ tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' })
          }
          return tags
        },
      },
    ],
  }
})
