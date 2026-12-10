import tr from './tr.json';
import en from './en.json';
import {
  DEFAULT_LOCALE,
  LOCALES,
  STATIC_ROUTES,
  getAlternateLinks,
  getLangFromPathname,
  normalizePath,
  toLocalePath,
  type Lang,
} from './routes';

export {
  DEFAULT_LOCALE,
  LOCALES,
  STATIC_ROUTES,
  getAlternateLinks,
  getLangFromPathname,
  normalizePath,
  toLocalePath,
  type Lang,
};

const DICTS: Record<Lang, Record<string, unknown>> = { tr, en };

function lookup(dict: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split('.');
  let cur: unknown = dict;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}

/**
 * Sözlükten nokta ayracıyla (`nav.about`, `home.ctaTitle` gibi) çeviri metnini okur.
 * `{degisken}` yer tutucularını `vars` nesnesiyle doldurur.
 */
export function t(
  key: string,
  lang: Lang = DEFAULT_LOCALE,
  vars?: Record<string, string | number>,
): string {
  const raw = lookup(DICTS[lang], key) ?? lookup(DICTS[DEFAULT_LOCALE], key) ?? key;
  if (!vars) return raw;
  return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (full, k) =>
    k in vars ? String(vars[k]) : full,
  );
}

/**
 * Veri dosyalarındaki veya içerik koleksiyonlarındaki `tr` / `en` alanlarından
 * aktif dile uygun olanı seçer; İngilizce alan boşsa Türkçeye düşer.
 */
export function pickText(trVal: string | undefined | null, enVal: string | undefined | null, lang: Lang): string {
  if (lang === 'en' && enVal && enVal.trim()) return enVal;
  return trVal ?? '';
}

export function pickList<T>(trList: T[] | undefined | null, enList: T[] | undefined | null, lang: Lang): T[] {
  if (lang === 'en' && Array.isArray(enList) && enList.length > 0) return enList;
  return trList ?? [];
}

/** Tarih biçimlendirici (`tr-TR` veya `en-US`). */
export function dateFormatter(lang: Lang): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

