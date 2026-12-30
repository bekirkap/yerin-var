// "Harita" sayfasının çizimleri ve renk ölçeği. Yalnızca metin (SVG) üretir.
import { RENK, yerlestir, agac, ayaktaFigur, cocukFigur, tekerlekliSandalyeFigur } from './parcalar.js';

// Seçtiğimiz birim: 50 m² yeşil alan = 1 ağaç (tacı yaklaşık 8 metre olan bir ağacın gölgesi).
export const AGAC_M2 = 50;
export const EN_COK_CIZILEN = 80;

const sayi = new Intl.NumberFormat('tr-TR');

// Bir ağacı paylaşan kişi. Park yoksa null; büyük sayılar onluğa yuvarlanır.
export function agacBasinaKisi(m2Kisi) {
  if (!m2Kisi) return null;
  const n = AGAC_M2 / m2Kisi;
  return n >= 100 ? Math.round(n / 10) * 10 : Math.max(1, Math.round(n));
}
export const kisiYazi = (m2Kisi) => {
  const n = agacBasinaKisi(m2Kisi);
  return n == null ? 'park bulamadık' : `${sayi.format(n)} kişi`;
};

// --- Renk ölçeği: açık yeşil (yeşil alanı en çok) -> gri (en az) -------------------------
// Ara tonlar OKLab uzayında hesaplanır; açıklık da birlikte düşer, yani renk ayırt etmeden de okunur.
const UC = ['#BDE3AE', '#B9B8B1'];
export const PARKSIZ = '#8B8985'; // park bulunamayan mahalle: ölçeğin dışında, düz gri
const dogrusal = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gama = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => dogrusal(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function hexYap([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((v) => Math.round(Math.min(1, Math.max(0, gama(v))) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}
const [BAS, SON] = UC.map(oklab);
export const renk = (t) => hexYap(BAS.map((v, i) => v + (SON[i] - v) * Math.min(1, Math.max(0, t))));

// --- Ağacın gölgesi ve onu paylaşanlar ---------------------------------------------------
const GOLGE = '#C3CFB4';
// Kalabalık: kadın ve erkek, genç ve yaşlı karışık.
const YETISKIN = ['kadin', 'erkek', 'ogrenciKiz', 'ortulu', 'sporcu', 'calisan', 'gezgin'];
// Çocuklar zıplar, bastonlular el sallar, sandalye ileri geri gider; gerisi durur (hareket.css).
function figur(i) {
  if (i % 13 === 5) return `<g class="sikisik">${tekerlekliSandalyeFigur({ kim: i % 2 ? 'erkek' : 'gezgin' })}</g>`;
  if (i % 6 === 4) return `<g class="zipla" style="--g:-${(i % 5) * 0.4}s">${cocukFigur({ kim: i % 4 ? 'oglan' : 'kiz', sade: true })}</g>`;
  if (i % 6 === 5) return ayaktaFigur({ kim: i % 4 === 1 ? 'nine' : 'dede', esya: 'baston', sallar: true, sade: true });
  if (i % 6 === 2) return ayaktaFigur({ kim: i % 4 ? 'ogrenci' : 'ogrenciKiz', esya: 'sirtCantasi', sade: true });
  return ayaktaFigur({ kim: YETISKIN[i % YETISKIN.length], sade: true });
}

// Kesik çizgili ağaç: sınırları içinde park bulamadığımız yer.
const bosAgac = `<g fill="none" stroke="#85837E" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round">
  <path d="M-16 0C-12-42-10-80-11-118M16 0C12-42 10-80 11-118"/>
  <path d="M-40-122C-110-110-165-150-154-204C-150-240-120-262-96-262C-90-310-50-336-10-326C20-348 84-340 104-292C146-282 172-238 156-196C148-150 96-112 40-122"/>
</g>`;

// kisi: ağaç başına kişi (null = park yok). etiket: çizimi anlatan metin; boşsa çizim süs sayılır.
export function golgeSahnesi({ kisi, etiket = '' }) {
  const X = 320;
  const Y = 372;
  const rol = etiket ? `role="img" aria-label="${etiket}"` : 'aria-hidden="true"';
  const bas = `<svg class="golge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 450" ${rol}>`;
  if (kisi == null) {
    const bekleyen = [[96, 392], [150, 404], [498, 398], [548, 388]].map(([x, y], i) => `<g class="kisi" style="--sira:${i}">${yerlestir(figur(i + 1), x, y, 0.72)}</g>`).join('');
    return `${bas}<ellipse cx="${X}" cy="${Y + 8}" rx="300" ry="62" fill="#DEDACF"/>${yerlestir(bosAgac, X, Y, 1.05)}${bekleyen}</svg>`;
  }
  const n = Math.min(EN_COK_CIZILEN, kisi);
  const olcek = n > 45 ? 0.62 : 0.72;
  const yerler = Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.6) / n);
    const aci = i * 2.39996 + 0.6;
    return { i, x: X + r * 208 * Math.cos(aci), y: Y + 14 + r * 46 * Math.sin(aci) };
  }).sort((a, b) => a.y - b.y);
  // Gövdenin tam önüne düşen figür yana kayar: ağaç görünür kalsın.
  for (const k of yerler) if (Math.abs(k.x - X) < 26 && n < 40) k.x += k.x < X ? -34 : 34;
  const ciz = (liste) => liste.map((k, s) => `<g class="kisi" style="--sira:${s % 24}">${yerlestir(figur(k.i), k.x.toFixed(1), k.y.toFixed(1), olcek)}</g>`).join('');
  return `${bas}
    <ellipse cx="${X}" cy="${Y + 8}" rx="312" ry="66" fill="${RENK.kum}"/>
    <ellipse cx="${X}" cy="${Y + 8}" rx="232" ry="54" fill="${GOLGE}"/>
    ${ciz(yerler.filter((k) => k.y < Y))}
    <g class="golge__agac">${yerlestir(agac(), X, Y, 1.1)}</g>
    ${ciz(yerler.filter((k) => k.y >= Y))}
  </svg>`;
}
