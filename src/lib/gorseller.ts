/**
 * Görsel açıklamalarının tek kaynağı: `src/data/gallery.json`.
 *
 * Galeriye açıklamasıyla eklenen bir görsel sitenin başka bir yerinde (takım, haber,
 * faaliyet sayfası, ana sayfa, önizleme) kullanıldığında alt metni ve önizleme
 * açıklaması otomatik olarak buradan gelir. Galeride olmayan görsellerde sayfanın
 * verdiği yedek metin kullanılır.
 */
import galeri from '../data/gallery.json';
import type { Lang } from '../i18n';

const aciklamalarTr = new Map<string, string>();
const aciklamalarEn = new Map<string, string>();
for (const g of galeri.images as { image: string; caption?: string; caption_en?: string }[]) {
  if (!g.image) continue;
  const key = yolAnahtari(g.image);
  if (g.caption?.trim()) aciklamalarTr.set(key, g.caption.trim());
  if (g.caption_en?.trim()) aciklamalarEn.set(key, g.caption_en.trim());
}

/** "/media/x.jpg", "media/x.jpg" ve tam adres aynı anahtara iner. */
function yolAnahtari(yol: string): string {
  const temiz = yol.split('?')[0].split('#')[0];
  const i = temiz.indexOf('/media/');
  return i >= 0 ? temiz.slice(i) : temiz.startsWith('media/') ? `/${temiz}` : temiz;
}

/** Görselin galerideki açıklaması; yoksa yedek metin. */
export function gorselAciklama(yol?: string | null, yedek = '', lang: Lang = 'tr'): string {
  if (!yol) return yedek;
  const key = yolAnahtari(yol);
  if (lang === 'en') {
    return aciklamalarEn.get(key) ?? (yedek || aciklamalarTr.get(key) || '');
  }
  return aciklamalarTr.get(key) ?? yedek;
}

