export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },

  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
  ],

  css: [
    '~/assets/css/tailwind.css',
  ],

  typescript: {
    strict: true,
  },

  app: {
    head: {
      title: 'Digital Twin Traffic System',
      link: [
        {
          rel: 'stylesheet',
          href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
        },
      ],
    },
  },

  routeRules: {
    '/': { ssr: false },
  },

  compatibilityDate: '2024-11-01',
})