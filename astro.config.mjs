// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL, BASE_PATH } from './site.config.mjs';
import { getAlternateLinks } from './src/i18n/routes';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'ignore',

  i18n: {
    defaultLocale: 'tr',
    locales: ['tr', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // Eylül 2026'da takım sayfaları özel adlar yerine takım türüne göre adlandırıldı.
  // Eski adresler (paylaşılmış bağlantılar, arama sonuçları) yeni sayfalara yönlenir.
  redirects: {
    '/takimlarimiz/ashina-inovasyon': '/takimlarimiz/tarim-teknolojileri',
    '/takimlarimiz/ashina-h': '/takimlarimiz/hava-savunma-sistemleri',
    '/takimlarimiz/ashina': '/takimlarimiz/insansiz-hava-araclari',
    '/takimlarimiz/burkut': '/takimlarimiz/ucan-araba-simulasyonu',
    '/takimlarimiz/cagri': '/takimlarimiz/kablosuz-haberlesme',
    '/takimlarimiz/cevre-enerji': '/takimlarimiz/cevre-enerji-teknolojileri',
    '/takimlarimiz/girisimcilik': '/takimlarimiz/teknoloji-girisimciligi',
    '/takimlarimiz/insansiz-su-alti': '/takimlarimiz/insansiz-su-alti-sistemleri',
    '/takimlarimiz/su-alti-roketi': '/takimlarimiz/su-alti-roket-sistemleri',
    '/takimlarimiz/suru-iha': '/takimlarimiz/suru-insansiz-hava-araci',
    '/takimlarimiz/tika-ika': '/takimlarimiz/insansiz-kara-araci',
    '/takimlarimiz/sanayide-dijital': '/takimlarimiz/sanayide-robotik-ve-dijital',
    '/en/teams/ashina-inovasyon': '/en/teams/tarim-teknolojileri',
    '/en/teams/ashina-h': '/en/teams/hava-savunma-sistemleri',
    '/en/teams/ashina': '/en/teams/insansiz-hava-araclari',
    '/en/teams/burkut': '/en/teams/ucan-araba-simulasyonu',
    '/en/teams/cagri': '/en/teams/kablosuz-haberlesme',
    '/en/teams/cevre-enerji': '/en/teams/cevre-enerji-teknolojileri',
    '/en/teams/girisimcilik': '/en/teams/teknoloji-girisimciligi',
    '/en/teams/insansiz-su-alti': '/en/teams/insansiz-su-alti-sistemleri',
    '/en/teams/su-alti-roketi': '/en/teams/su-alti-roket-sistemleri',
    '/en/teams/suru-iha': '/en/teams/suru-insansiz-hava-araci',
    '/en/teams/tika-ika': '/en/teams/insansiz-kara-araci',
    '/en/teams/sanayide-dijital': '/en/teams/sanayide-robotik-ve-dijital',
  },

  build: {
    format: 'directory',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    // /varliklar ve /en/assets iç kullanım sayfalarıdır; site haritasına ve aramalara girmez.
    sitemap({
      filter: (page) => !page.includes('/varliklar') && !page.includes('/en/assets'),
      i18n: {
        defaultLocale: 'tr',
        locales: {
          tr: 'tr-TR',
          en: 'en-US',
        },
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const alt = getAlternateLinks(pathname, SITE_URL);
        return {
          ...item,
          links: [
            { lang: 'tr-TR', url: alt.tr },
            { lang: 'en-US', url: alt.en },
            { lang: 'x-default', url: alt.xDefault },
          ],
        };
      },
    }),
  ],
});

