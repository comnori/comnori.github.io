import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"
import mdx from "@astrojs/mdx"

export default defineConfig({
  site: "https://comnori.github.io",
  integrations: [mdx({ gfm: true }), sitemap()],
  devToolbar: { enabled: false },
  server: { port: 8000 },
})
