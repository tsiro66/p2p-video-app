// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],
  modules: [
    '@nuxt/fonts',
  ],
  fonts: {
    families: [
      { 
        name: 'Source Code Pro', 
        provider: 'google',
        // 'swap' = text visible immediately (flicker)
        // 'block' = text invisible until loaded (no flicker, but slight delay)
        display: 'swap', 
      }
    ]
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  nitro: {
    experimental: {
      websocket: true
    }
  }
})
