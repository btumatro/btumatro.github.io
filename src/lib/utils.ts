import { t, toLocalePath, type Lang } from '../i18n';

/**
 * Site kök adresini (base path) ve isteğe bağlı dili hesaba katan bağlantı üretici.
 * GitHub Pages alt klasörde de, kendi alan adında da doğru çalışır.
 */
export function url(path = '/', lang?: Lang): string {
  const resolvedPath = lang ? toLocalePath(path, lang) : path;
  if (/^(https?:|mailto:|tel:)/i.test(resolvedPath)) return resolvedPath;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`;
  return `${base}${clean}` || '/';
}

/**
 * CMS'ten gelen görsel yolunu çözer. Boşsa null döner ki
 * bileşenler yer tutucu gösterebilsin.
 */
export function media(path?: string | null): string | null {
  if (!path || !path.trim()) return null;
  const p = path.trim();
  if (/^https?:\/\//i.test(p)) return p;
  return url(p);
}

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
}

/**
 * Dile göre üst menü yapısını döner.
 */
export function getNav(lang: Lang = 'tr'): NavItem[] {
  return [
    {
      label: t('nav.community', lang),
      href: toLocalePath('/hakkimizda', lang),
      children: [
        { label: t('nav.about', lang), href: toLocalePath('/hakkimizda', lang), description: t('nav.aboutDesc', lang) },
        { label: t('nav.team', lang), href: toLocalePath('/ekibimiz', lang), description: t('nav.teamDesc', lang) },
        { label: t('nav.activities', lang), href: toLocalePath('/faaliyetlerimiz', lang), description: t('nav.activitiesDesc', lang) },
        { label: t('nav.gallery', lang), href: toLocalePath('/galeri', lang), description: t('nav.galleryDesc', lang) },
        { label: t('nav.press', lang), href: toLocalePath('/basinda-biz', lang), description: t('nav.pressDesc', lang) },
      ],
    },
    { label: t('nav.teams', lang), href: toLocalePath('/takimlarimiz', lang) },
    { label: t('nav.achievements', lang), href: toLocalePath('/basarilarimiz', lang) },
    { label: t('nav.news', lang), href: toLocalePath('/haberler', lang) },
    { label: t('nav.sponsorship', lang), href: toLocalePath('/sponsorluk', lang) },
    { label: t('nav.contact', lang), href: toLocalePath('/iletisim', lang) },
  ];
}

export const NAV: NavItem[] = getNav('tr');

/** Alt bilgideki düz site haritası. */
export function getFooterLinks(lang: Lang = 'tr') {
  return [
    { label: t('nav.about', lang), href: toLocalePath('/hakkimizda', lang) },
    { label: t('nav.team', lang), href: toLocalePath('/ekibimiz', lang) },
    { label: t('nav.teams', lang), href: toLocalePath('/takimlarimiz', lang) },
    { label: t('nav.achievements', lang), href: toLocalePath('/basarilarimiz', lang) },
    { label: t('nav.activities', lang), href: toLocalePath('/faaliyetlerimiz', lang) },
    { label: t('nav.news', lang), href: toLocalePath('/haberler', lang) },
    { label: t('nav.sponsorship', lang), href: toLocalePath('/sponsorluk', lang) },
    { label: t('nav.gallery', lang), href: toLocalePath('/galeri', lang) },
    { label: t('nav.press', lang), href: toLocalePath('/basinda-biz', lang) },
    { label: t('nav.join', lang), href: toLocalePath('/bize-katilin', lang) },
    { label: t('nav.contact', lang), href: toLocalePath('/iletisim', lang) },
  ] as const;
}

export const FOOTER_LINKS = getFooterLinks('tr');

/**
 * Haber ve duyuruları yeniden eskiye sıralar; taslakları eler.
 * `pinned` olanlar anasayfa şeridinde gösterilir, `expiresOn` geçince düşer.
 */
export function publishedNews<
  T extends { data: { draft: boolean; expiresOn: string; date: Date; pinned: boolean } },
>(entries: T[], opts: { onlyPinned?: boolean } = {}): T[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return entries
    .filter((e) => {
      if (e.data.draft) return false;
      if (opts.onlyPinned && !e.data.pinned) return false;
      const until = e.data.expiresOn?.trim();
      if (!until) return true;
      const end = new Date(until);
      return Number.isNaN(end.getTime()) ? true : end >= today;
    })
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export interface AchievementRecord {
  year: number;
  competition: string;
  degree: string;
}

/** Başarı ekranlarında kullanılan ortak sayaç özeti. */
export function achievementSummary(items: AchievementRecord[]) {
  const years = items.map((item) => item.year);
  return {
    records: items.length,
    firstPlaces: items.filter((item) => /(^|[^0-9])1\./.test(item.degree)).length,
    // Finalde yarışan takım: finalist yazanlar ve finalde sıralama alanlar ("Türkiye 9.su").
    // Yalnızca rapor aşaması dereceleri ("Ön Değerlendirme Raporu 2.si") finalist sayılmaz.
    finalists2026: items.filter(
      (item) => item.year === 2026 && /teknofest/i.test(item.competition) && !/rapor/i.test(item.degree),
    ).length,
    international: items.filter((item) =>
      /dünya|singapore|france|nasa|italian|uluslararası|bölge/i.test(`${item.competition} ${item.degree}`),
    ).length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
  };
}

/** Sponsorluk paketine göre renk sınıfı */
export function packageTone(name: string): { ring: string; text: string; bg: string } {
  const n = name.toLocaleLowerCase('tr');
  if (n.includes('ana') || n.includes('platin') || n.includes('main') || n.includes('platinum'))
    return { ring: 'border-volt-400/45', text: 'text-volt-300', bg: 'bg-volt-400/10' };
  if (n.includes('altın') || n.includes('gold'))
    return { ring: 'border-medal-400/45', text: 'text-medal-400', bg: 'bg-medal-400/10' };
  if (n.includes('gümüş') || n.includes('silver'))
    return { ring: 'border-mist-300/35', text: 'text-mist-300', bg: 'bg-mist-300/10' };
  if (n.includes('bronz') || n.includes('bronze'))
    return { ring: 'border-ember-400/35', text: 'text-ember-400', bg: 'bg-ember-400/10' };
  return { ring: 'border-white/12', text: 'text-mist-500', bg: 'bg-white/5' };
}

/**
 * Derecenin sıralama değeri: küçük olan daha iyi.
 * - "Türkiye 3.sü" -> 3. Sayı, başında rakam olmayan ilk "N." kalıbından okunur;
 *   "31.lik" 31 sayılır, 1 değil.
 * - Yalnızca rapor aşaması derecesi ("Rapor 3.sü", "Ön Değerlendirme Raporu 2.si")
 *   -> 80,0N: sahadaki derecelerden sonra, özel ödüllerden önce gelir.
 * - Yalnızca özel ödül ("En İyi Performans Ödülü") -> 90; finalist -> 100.
 */
export function degreeRank(degree: string): number {
  const d = degree.toLocaleLowerCase('tr');
  const m = d.match(/(?:^|[^0-9])(\d+)\./);
  if (m && /rapor/.test(d)) return 80 + Number(m[1]) / 100;
  if (m) return Number(m[1]);
  if (d.includes('ödül')) return 90;
  return 100;
}

/** Başarılar sayfasındaki derece grupları; sıra, sayfadaki gösterim sırasıdır. */
export const DERECE_GRUPLARI = [
  { id: 'birincilik', baslik: 'Birincilikler', ton: 'text-medal-400', icinde: (r: number) => r === 1 },
  { id: 'ikincilik', baslik: 'İkincilikler', ton: 'text-mist-100', icinde: (r: number) => r === 2 },
  { id: 'ucunculuk', baslik: 'Üçüncülükler', ton: 'text-bronze-400', icinde: (r: number) => r === 3 },
  { id: 'ilk-10', baslik: 'İlk 10 dereceleri', ton: 'text-mist-300', icinde: (r: number) => r >= 4 && r <= 10 },
  { id: 'ozel', baslik: 'Rapor dereceleri ve özel ödüller', ton: 'text-volt-300', icinde: (r: number) => r >= 80 && r < 100 },
  { id: 'finalist', baslik: 'Finalistlikler', ton: 'text-mist-500', icinde: (r: number) => r === 100 || (r > 10 && r < 80) },
] as const;

export function getDereceGruplari(lang: Lang = 'tr') {
  return DERECE_GRUPLARI.map((g) => ({
    ...g,
    baslik: t(`achievementsPage.groups.${g.id}`, lang),
  }));
}

/** Derece rengi: birincilik altın, ikincilik gümüş, üçüncülük bronz, özel ödül mavi. */
export function degreeTone(degree: string): string {
  const rank = degreeRank(degree);
  if (rank === 1) return 'text-medal-400';
  if (rank === 2) return 'text-mist-100';
  if (rank === 3) return 'text-bronze-400';
  if ((rank >= 80 && rank < 100) || degree.toLocaleLowerCase('tr').includes('ödül')) return 'text-volt-300';
  return 'text-mist-300';
}

/**
 * Instagram kullanıcı adını tam adrese çevirir.
 * "@btu_matris", "btu_matris" ve tam adres - üçü de kabul edilir.
 */
export function instagramUrl(handle?: string | null): string | null {
  if (!handle || !handle.trim()) return null;
  const h = handle.trim();
  if (/^https?:\/\//i.test(h)) return h;
  return `https://www.instagram.com/${h.replace(/^@/, '')}/`;
}

/**
 * Takım adı -> takım sayfası eşlemesi.
 */
export function teamIndex(
  teams: {
    id: string;
    data: { title: string; aliases?: string[]; altTakimlar?: { ad: string; sayfa?: string }[] };
  }[],
): Map<string, string> {
  const index = new Map<string, string>();
  const key = (s: string) => s.trim().toLocaleLowerCase('tr');
  for (const t of teams) {
    index.set(key(t.data.title), t.id);
    for (const a of t.data.aliases ?? []) if (a.trim()) index.set(key(a), t.id);
  }
  for (const t of teams) {
    for (const alt of t.data.altTakimlar ?? []) {
      if (!alt.ad.trim()) continue;
      index.set(key(alt.ad), alt.sayfa?.trim() ? alt.sayfa.trim() : `${t.id}#${altTakimAnchor(alt.ad)}`);
    }
  }
  return index;
}

/** Alt takım adından sayfa içi bağlantı kimliği: "LUNA İKA" -> "luna-ika". */
export function altTakimAnchor(ad: string): string {
  const harf: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return ad
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => harf[c] ?? c)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Takım adına karşılık gelen sayfa yolu; eşleşme yoksa null. */
export function teamHref(index: Map<string, string>, name?: string | null, lang: Lang = 'tr'): string | null {
  if (!name || !name.trim()) return null;
  const slug = index.get(name.trim().toLocaleLowerCase('tr'));
  return slug ? url(`/takimlarimiz/${slug}`, lang) : null;
}

/** Takım kategorileri, sayfalarda gösterim sırasıyla (toplantı kararı: hava, kara, deniz önce). */
export const TAKIM_KATEGORILERI = [
  'Hava Araçları',
  'Kara Araçları',
  'Deniz ve Su Altı',
  'Savunma ve Haberleşme',
  'Endüstri ve Enerji',
  'Ar-Ge ve Girişimcilik',
] as const;

/** Takımları önce kategori sırasına, sonra kendi `order` alanına göre sıralar. */
export function takimSirala<T extends { data: { category: string; order: number } }>(a: T, b: T): number {
  const k = (c: string) => {
    const i = (TAKIM_KATEGORILERI as readonly string[]).indexOf(c);
    return i === -1 ? 99 : i;
  };
  return k(a.data.category) - k(b.data.category) || a.data.order - b.data.order;
}

