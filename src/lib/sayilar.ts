/**
 * Sitedeki sayıların tek kaynağı.
 *
 * Elle girilen sayılar `src/data/sayilar.json` dosyasındadır (panelde "Sayılar").
 * Değeri boş olan anahtarlar `achievements.json`'dan hesaplanır; böylece bir derece
 * eklendiğinde ana sayfa, Başarılar sayfası ve metinler birlikte güncellenir.
 * Metinlerde `{anahtar}` yazan yerler `sayiMetni()` ile doldurulur.
 */
import veri from '../data/sayilar.json';
import achievements from '../data/achievements.json';
import { achievementSummary, degreeRank } from './utils';
import type { Lang } from '../i18n';

export interface Sayi {
  anahtar: string;
  deger: number;
  ek: string;
  ek_en: string;
  etiket: string;
  etiket_en: string;
  not: string;
  not_en: string;
}

const ozet = achievementSummary(achievements.items);
const hesaplanan: Record<string, number> = {
  kayitliDerece: ozet.records,
  birincilik: ozet.firstPlaces,
  uluslararasi: ozet.international,
  teknofestFinalist2026: ozet.finalists2026,
  ozelOdul: achievements.items.filter((a) => {
    const r = degreeRank(a.degree);
    return r === 90 || (r < 80 && /ödül/i.test(a.degree));
  }).length,
};

type Kayit = {
  anahtar: string;
  deger?: number;
  ek?: string;
  ek_en?: string;
  etiket?: string;
  etiket_en?: string;
  not?: string;
  not_en?: string;
  yuvarla?: boolean;
};

export const SAYILAR: Record<string, Sayi> = Object.fromEntries(
  (veri.sayilar as Kayit[]).map((s) => {
    let deger = typeof s.deger === 'number' ? s.deger : (hesaplanan[s.anahtar] ?? 0);
    // "+" ile gösterilen hesaplanmış sayılar 5'in katına aşağı yuvarlanır (51 -> 50+).
    if (s.yuvarla && deger >= 10) deger = Math.floor(deger / 5) * 5;
    const ek = s.ek ?? '';
    const etiket = s.etiket ?? '';
    const not = s.not ?? '';
    return [
      s.anahtar,
      {
        anahtar: s.anahtar,
        deger,
        ek,
        ek_en: s.ek_en ?? ek,
        etiket,
        etiket_en: s.etiket_en || etiket,
        not,
        not_en: s.not_en || not,
      },
    ];
  }),
);

/** "50+" gibi gösterim metni. */
export function sayiYaz(anahtar: string, lang: Lang = 'tr'): string {
  const s = SAYILAR[anahtar];
  if (!s) return `{${anahtar}}`;
  const suffix = lang === 'en' ? s.ek_en : s.ek;
  return `${s.deger.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR')}${suffix}`;
}

/** Metindeki {anahtar} yer tutucularını sayılarla doldurur. */
export function sayiMetni(metin?: string | null, lang: Lang = 'tr'): string {
  return (metin ?? '').replace(/\{([a-zA-Z0-9]+)\}/g, (tam, k) => (SAYILAR[k] ? sayiYaz(k, lang) : tam));
}

/** StatGrid için anahtar listesinden sayaç verisi. */
export function sayaclar(anahtarlar: string[], lang: Lang = 'tr') {
  return anahtarlar
    .filter((k) => SAYILAR[k])
    .map((k) => {
      const s = SAYILAR[k];
      return {
        value: s.deger,
        suffix: lang === 'en' ? s.ek_en : s.ek,
        label: lang === 'en' ? s.etiket_en : s.etiket,
        note: lang === 'en' ? s.not_en : s.not,
      };
    });
}

