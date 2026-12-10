export type Lang = 'tr' | 'en';

export const DEFAULT_LOCALE: Lang = 'tr';
export const LOCALES: readonly Lang[] = ['tr', 'en'] as const;

/**
 * Sabit sayfaların Türkçe ve İngilizce adres eşleme tablosu.
 * Türkçe varsayılan dildir ve önek almaz; İngilizce sayfalar `/en/...` altındadır.
 */
export const STATIC_ROUTES: ReadonlyArray<{ tr: string; en: string }> = [
  { tr: '/', en: '/en/' },
  { tr: '/hakkimizda', en: '/en/about' },
  { tr: '/ekibimiz', en: '/en/team' },
  { tr: '/faaliyetlerimiz', en: '/en/activities' },
  { tr: '/galeri', en: '/en/gallery' },
  { tr: '/haberler', en: '/en/news' },
  { tr: '/basarilarimiz', en: '/en/achievements' },
  { tr: '/basinda-biz', en: '/en/press' },
  { tr: '/bize-katilin', en: '/en/join' },
  { tr: '/iletisim', en: '/en/contact' },
  { tr: '/sponsorluk', en: '/en/sponsorship' },
  { tr: '/varliklar', en: '/en/assets' },
  { tr: '/takimlarimiz', en: '/en/teams' },
  { tr: '/404', en: '/en/404' },
];

const TR_TO_EN = new Map<string, string>();
const EN_TO_TR = new Map<string, string>();

for (const pair of STATIC_ROUTES) {
  const trNorm = normalizePath(pair.tr);
  const enNorm = normalizePath(pair.en);
  TR_TO_EN.set(trNorm, pair.en);
  EN_TO_TR.set(enNorm, pair.tr);
}

/** Yol sonundaki eğik çizgiyi (kök `/` hariç) temizler. */
export function normalizePath(pathname: string): string {
  const clean = pathname.trim();
  if (!clean || clean === '/') return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

/** Adresten aktif dili (`tr` veya `en`) döner. */
export function getLangFromPathname(pathname: string): Lang {
  const norm = normalizePath(pathname);
  return norm === '/en' || norm.startsWith('/en/') ? 'en' : 'tr';
}

/** Statik medya ve dosya yollarını (`/media/...`, `.png`, `.mp3` vb.) ayırt eder. */
function isAssetPath(normPath: string): boolean {
  if (normPath.startsWith('/media/')) return true;
  return /\.[a-z0-9]{2,5}$/i.test(normPath) && !normPath.endsWith('.html');
}

/**
 * Herhangi bir iç bağlantıyı (`tr` veya `en` yolu, `#hash` ve `?query` dahil)
 * hedef dildeki (`targetLang`) karşılığına çevirir.
 */
export function toLocalePath(rawPath: string, targetLang: Lang): string {
  if (!rawPath) return targetLang === 'en' ? '/en/' : '/';
  if (/^(https?:|mailto:|tel:)/i.test(rawPath)) return rawPath;
  if (rawPath.startsWith('#')) return rawPath;

  let pathPart = rawPath;
  let hashPart = '';
  let queryPart = '';

  const hashIdx = pathPart.indexOf('#');
  if (hashIdx >= 0) {
    hashPart = pathPart.slice(hashIdx);
    pathPart = pathPart.slice(0, hashIdx);
  }
  const queryIdx = pathPart.indexOf('?');
  if (queryIdx >= 0) {
    queryPart = pathPart.slice(queryIdx);
    pathPart = pathPart.slice(0, queryIdx);
  }

  const norm = normalizePath(pathPart);
  if (isAssetPath(norm)) {
    return `${norm}${queryPart}${hashPart}`;
  }

  let localized: string;
  if (targetLang === 'en') {
    if (TR_TO_EN.has(norm)) {
      localized = TR_TO_EN.get(norm)!;
    } else if (EN_TO_TR.has(norm)) {
      localized = TR_TO_EN.get(normalizePath(EN_TO_TR.get(norm)!)) ?? norm;
    } else if (norm.startsWith('/takimlarimiz/')) {
      const slug = norm.slice('/takimlarimiz/'.length);
      localized = `/en/teams/${slug}`;
    } else if (norm.startsWith('/en/teams/')) {
      localized = norm;
    } else if (norm === '/en') {
      localized = '/en/';
    } else if (norm.startsWith('/en/')) {
      localized = norm;
    } else {
      localized = `/en${norm === '/' ? '/' : norm}`;
    }
  } else {
    if (EN_TO_TR.has(norm)) {
      localized = EN_TO_TR.get(norm)!;
    } else if (TR_TO_EN.has(norm)) {
      localized = norm;
    } else if (norm.startsWith('/en/teams/')) {
      const slug = norm.slice('/en/teams/'.length);
      localized = `/takimlarimiz/${slug}`;
    } else if (norm.startsWith('/takimlarimiz/')) {
      localized = norm;
    } else if (norm === '/en') {
      localized = '/';
    } else if (norm.startsWith('/en/')) {
      localized = norm.slice('/en'.length) || '/';
    } else {
      localized = norm;
    }
  }

  return `${localized}${queryPart}${hashPart}`;
}

/**
 * Verilen sayfa yolu için tam `hreflang` bağlantılarını (`tr`, `en`, `x-default`) üretir.
 * Astro `build.format = 'directory'` ile uyumlu olarak kök dışındaki yolları da doğru eşler.
 */
export function getAlternateLinks(pathname: string, siteOrigin = 'https://btumatro.com') {
  const trPath = toLocalePath(pathname, 'tr');
  const enPath = toLocalePath(pathname, 'en');
  const ensureTrailingSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`);
  const trUrl = new URL(ensureTrailingSlash(trPath), siteOrigin).href;
  const enUrl = new URL(ensureTrailingSlash(enPath), siteOrigin).href;
  return {
    tr: trUrl,
    en: enUrl,
    xDefault: trUrl,
  };
}

