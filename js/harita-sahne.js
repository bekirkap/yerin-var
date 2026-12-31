// "Harita" sayfasının ayrıntı çizimleri: kişi başına düşen yer, dört kişinin gözünden. Yalnızca metin (SVG) üretir.
//
// Yeşil kare ile kişi AYNI ölçektedir: yetişkin 1,7 metre, kare kişi başına düşen alan.
// Kesik çizgi, o kişinin yapmak istediği şey için gereken yerdir.
// Kişiler temsilidir: elimizde yaş ya da engellilik verisi yok; değişen tek şey yeşil alandır.
import { RENK, yerlestir, blok, agac, bank } from './parcalar.js';
import { ayaktaFigur, oturanFigur, cocukFigur, oturanOgrenci, tekerlekliSandalyeFigur, donenSandalye } from './kisiler.js';

const YESIL = '#7FA97F';
const GRI = '#D3D0C7';

// Hareketler hareket.css içinde: yer yeterse kişi yapmak istediğini yapar, yetmezse olduğu yerde bekler.
// Hareket durdurulunca çizim durağan haline döner.
const bekler = (ic) => `<g class="bekler">${ic}</g>`;

const ip = (d) => `<path fill="none" stroke="${RENK.cinarKoyu}" stroke-width="3" stroke-linecap="round" d="${d}"/>`;

// İp ellerin hizasında (y = -51) döner: önden iner, ayakların altından geçer, arkadan çıkar.
// İki kopya sırayla görünür; dururken yalnız arkadaki görünür.
const ipYayi = ip('M-26 0C-62-11-46-65 0-65C46-65 62-11 26 0');
const ipAtlayan = `<g class="atlar">
  <g transform="translate(0 -51)"><g class="atlar__ip atlar__ip--arka">${ipYayi}</g></g>
  ${yerlestir(cocukFigur({ kim: 'kiz', kollar: [[-9, -50, -25, -43], [9, -50, 25, -43]] }), 0, -9)}
  <g transform="translate(0 -51)"><g class="atlar__ip atlar__ip--on" opacity="0">${ipYayi}</g></g></g>`;

// kenar: gereken yerin kenarı (metre). Tekerlekli sandalye ve öğrenci ölçüsü kaynaklı, yaşlınınki
// kaynaklı parçalardan kurulu, çocuğunki bizim seçimimiz (Yöntem sayfası, "Dört kişi" bölümü).
export const KISILER = [
  {
    id: 'cocuk', ad: 'Çocuk', is: 'ip atlamak', kenar: 1.8,
    cumle: 'Bir çocuk ip atlamak istiyor.',
    sigar: () => ipAtlayan,
    sigmaz: () => bekler(cocukFigur({ kim: 'kiz', kollar: [[-11, -50, -15, -34], [11, -50, 15, -34]] })) + ip('M-34 3C-22-5-20 9-10 2C0-5 6 9 16 2C24-3 28 6 34 2'),
  },
  {
    id: 'ogrenci', ad: 'Öğrenci', is: 'çimene oturmak', kenar: 1.35,
    cumle: 'Bir öğrenci çimene oturup çantasını yanına koymak istiyor.',
    sigar: () => oturanOgrenci({ kim: 'ogrenci' }),
    sigmaz: () => bekler(ayaktaFigur({ kim: 'ogrenci', esya: 'sirtCantasi' })),
  },
  {
    id: 'yasli', ad: 'Yaşlı', is: 'bankta dinlenmek', kenar: 1.4,
    cumle: 'Yaşlı biri bir bankta, yanında bir arkadaşına da yer kalacak biçimde dinlenmek istiyor.',
    sigar: () => `<g transform="scale(0.72 0.95)">${bank()}</g>${yerlestir(oturanFigur({ kim: 'dede', kolUzanmis: false, sallar: true }), -20, 0)}${ip('M-5-53L1-53L6 0')}`,
    sigmaz: () => ayaktaFigur({ kim: 'dede', esya: 'baston', esyaRenk: '#4A3328', sallar: true }),
  },
  {
    id: 'tekerlekli', ad: 'Tekerlekli sandalye kullanan', is: 'rahatça dönmek', kenar: 1.5, yuvarlak: true,
    cumle: 'Tekerlekli sandalye kullanan biri kendi çevresinde rahatça dönmek istiyor.',
    sigar: () => donenSandalye({ kim: 'gezgin' }),
    sigmaz: () => `<g class="sikisik">${yerlestir(tekerlekliSandalyeFigur({ kim: 'gezgin' }), -6, 0)}</g>`,
  },
];
export const yeter = (k, m2) => (m2 || 0) >= k.kenar ** 2;

// Kart üstündeki küçük çizim.
export const kisiSimgesi = (k) => `<svg viewBox="-60 -122 120 130" aria-hidden="true">${k.sigmaz()}</svg>`;

const METRE = 92;
const X = 160;
const ORTA = 196; // karenin ortası
const DERIN = 0.42;
const n1 = (v) => v.toFixed(1);
function kare(kenarM) {
  const s = (kenarM * METRE) / 2;
  const d = s * DERIN;
  const k = d * 0.55; // hafif yana yatık: yere serilmiş gibi
  return `M${n1(X - s - k)} ${n1(ORTA + d)}L${n1(X + s - k)} ${n1(ORTA + d)}L${n1(X + s + k)} ${n1(ORTA - d)}L${n1(X - s + k)} ${n1(ORTA - d)}Z`;
}

const BLOKLAR = [[26, 46, 88], [78, 40, 64], [128, 50, 104], [184, 42, 74], [236, 50, 96], [292, 48, 70]]
  .map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, renk: RENK.betonAcik, pencereGorunurluk: 0.6 }), x, 132))
  .join('');

let sayac = 0;
export function kisiSahnesi({ kisi, m2, yer }) {
  const sigar = yeter(kisi, m2);
  const no = `zemin${(sayac += 1)}`;
  const bol = m2 >= 10; // kare çerçeveye sığmayacak kadar büyük: arkaya ağaç da sığar
  const gerek = kisi.yuvarlak
    ? `<ellipse cx="${X}" cy="${ORTA}" rx="${n1((kisi.kenar * METRE) / 2)}" ry="${n1(((kisi.kenar * METRE) / 2) * DERIN)}"/>`
    : `<path d="${kare(kisi.kenar)}"/>`;
  const anlat = `${yer}: ${m2 ? 'yerde yeşil bir kare' : 'yerde yeşil alan yok, zemin gri'}. ${kisi.ad} ${sigar ? `karenin içinde; ${kisi.is} için yer var.` : `ayakta ya da durduğu yerde bekliyor; ${kisi.is} için yer yetmiyor.`}`;
  return `<svg class="ksahne" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 256" role="img" aria-label="${anlat}">
    <clipPath id="${no}"><rect y="132" width="320" height="124"/></clipPath>
    <g class="ksahne__sehir">${BLOKLAR}</g>
    <rect y="132" width="320" height="124" fill="${GRI}"/>
    <g clip-path="url(#${no})">${m2 ? `<path class="ksahne__yesil" fill="${YESIL}" d="${kare(Math.sqrt(m2))}"/>` : ''}</g>
    ${bol ? yerlestir(agac(), 52, 158, 0.36) + yerlestir(agac(), 272, 162, 0.4) : ''}
    <g fill="none" stroke="${RENK.murekkep}" stroke-width="2.5" stroke-dasharray="7 5" stroke-linecap="round">${gerek}</g>
    ${yerlestir(sigar ? kisi.sigar() : kisi.sigmaz(), X, ORTA + 6, (1.7 * METRE) / 110)}
  </svg>`;
}

// --- 100 kişi: kaçı park bulamadığımız bir mahallede yaşıyor? --------------------------------
export function yuzKisi(parksiz) {
  const sutun = 20;
  const kisi = Array.from({ length: 100 }, (_, i) => {
    const yok = i >= 100 - parksiz;
    const x = 8 + (i % sutun) * 16;
    const y = 30 + Math.floor(i / sutun) * 33;
    return `<g transform="translate(${x} ${y})" fill="${yok ? 'none' : '#2C6B45'}"${yok ? ` stroke="${RENK.murekkep}" stroke-width="1.4"` : ''}><circle cy="-21" r="4"/><rect x="-5" y="-15" width="10" height="16" rx="4"/></g>`;
  }).join('');
  return `<svg class="yuz" viewBox="0 0 320 168" role="img" aria-label="100 kişiden ${parksiz || 'hiçbiri'} park bulamadığımız bir mahallede yaşıyor.">${kisi}</svg>`;
}
