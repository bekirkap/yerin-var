// Parça kutusu: sitedeki bütün çizimlerin kurulduğu temel şekiller.
//
// Kurallar (Web Sitesi Kararları.md, bölüm 5 ve 14.9):
// - Düz dolgu şekiller, kontur yok; yalnızca palet renkleri.
// - Figürlerin yüzü, saçı ve yaşına göre giysisi var; kadın ve erkek karışık (kisiler.js).
// - Her parça kendi yerel ölçüsünde çizilir; başlangıç noktası (0,0) parçanın
//   yere bastığı yerin ortasıdır, yukarı doğru y eksi olur. Böylece bir sahneye
//   yerleştirmek tek satırdır: yerlestir(agac(), x, zemin, olcek).
//
// Bu dosya hem üretim betiğinde (kur.mjs) hem tarayıcıda çalışır; bu yüzden
// yalnızca metin (SVG) üretir, başka hiçbir şeye dokunmaz.

// Renkler temel.css ile aynıdır. Burada ayrıca yazılı, çünkü çizimler sayfa
// dışında da (paylaşım kartı, indirilebilir görsel) aynı görünmeli.
import { ayaktaFigur, oturanFigur, cocukFigur, tekerlekliSandalyeFigur } from './kisiler.js';

export const RENK = {
  cinar: '#2F4A3A',
  cinarKoyu: '#243A2D',
  golge: '#8FAE92',
  kum: '#E9DFC9',
  krem: '#F7F3EA',
  murekkep: '#1F2A24',
  beton: '#B9B6AE',
  betonAcik: '#D6D3CA', // betonun krem zemindeki açık tonu; yalnızca uzak bloklarda
  kil: '#A9552F',
  seftali: '#F2B38C', // yalnızca güneş
};

export function yerlestir(parca, x, y, olcek = 1, ayna = false) {
  return `<g transform="translate(${x} ${y}) scale(${ayna ? -olcek : olcek} ${olcek})">${parca}</g>`;
}

// --- Ağaç -------------------------------------------------------------------
// Geniş taçlı, çınarı andıran ağaç. Yaklaşık 320 genişlik, 335 yükseklik.
export function agac({ govde = RENK.murekkep, koyu = RENK.cinar, acik = RENK.golge } = {}) {
  return `
    <g class="agac__tac" fill="${koyu}">
      <circle cx="0" cy="-212" r="96"/>
      <circle cx="-88" cy="-188" r="70"/>
      <circle cx="90" cy="-192" r="70"/>
      <circle cx="-34" cy="-268" r="64"/>
      <circle cx="50" cy="-262" r="62"/>
    </g>
    <path fill="${govde}" d="M-18 0C-13-42-10-92-11-152L11-152C10-92 13-42 18 0Z"/>
    <path fill="none" stroke="${govde}" stroke-width="10" stroke-linecap="round" d="M0-146L-48-204M0-146L46-198M1-150L3-226"/>
    <g class="agac__kumeler" fill="${acik}">
      <circle cx="-62" cy="-246" r="46"/>
      <circle cx="-16" cy="-284" r="36"/>
      <circle cx="-108" cy="-202" r="30"/>
      <circle cx="72" cy="-232" r="36"/>
      <circle cx="108" cy="-200" r="24"/>
    </g>`;
}

// --- Bank -------------------------------------------------------------------
// Önden görünüş. 136 genişlik, 70 yükseklik; oturma yüzeyi y = -38.
export function bank({ renk = RENK.cinarKoyu } = {}) {
  return `
    <g fill="${renk}">
      <rect x="-57" y="-70" width="7" height="70" rx="2"/>
      <rect x="50" y="-70" width="7" height="70" rx="2"/>
      <rect x="-66" y="-68" width="132" height="10" rx="3"/>
      <rect x="-66" y="-54" width="132" height="10" rx="3"/>
      <rect x="-68" y="-38" width="136" height="9" rx="3"/>
    </g>`;
}

// --- Figürler ---------------------------------------------------------------
// Kişiler kisiler.js içinde: yüz, saç ve yaşa göre giysi.
export { ayaktaFigur, oturanFigur, cocukFigur, tekerlekliSandalyeFigur };

// --- Apartman bloğu -----------------------------------------------------------
// Arka plan unsuru: hiçbir zaman öne geçmez.
export function blok({ genislik = 80, yukseklik = 220, renk = RENK.beton, pencere = RENK.krem, pencereGorunurluk = 0.5 } = {}) {
  const sutun = Math.max(1, Math.floor((genislik - 14) / 19));
  const aralik = (genislik - sutun * 8) / (sutun + 1);
  let pencereler = '';
  for (let y = -yukseklik + 18; y < -34; y += 27) {
    for (let i = 0; i < sutun; i++) {
      const x = -genislik / 2 + aralik + i * (8 + aralik);
      pencereler += `<rect x="${x.toFixed(1)}" y="${y}" width="8" height="13" rx="1"/>`;
    }
  }
  return `
    <rect fill="${renk}" x="${-genislik / 2}" y="${-yukseklik}" width="${genislik}" height="${yukseklik}" rx="3"/>
    <g fill="${pencere}" opacity="${pencereGorunurluk}">${pencereler}</g>`;
}

// --- Çalı ---------------------------------------------------------------------
// 82 genişlik, 48 yükseklik.
export function cali({ renk = RENK.golge, koyu = RENK.cinar } = {}) {
  return `<g class="cali">
    <g fill="${koyu}">
      <circle cx="24" cy="-17" r="17"/>
      <rect x="0" y="-17" width="24" height="17"/>
    </g>
    <g fill="${renk}">
      <circle cx="-22" cy="-18" r="18"/>
      <circle cx="2" cy="-24" r="24"/>
      <rect x="-22" y="-18" width="26" height="18"/>
    </g></g>`;
}

// --- Güneş --------------------------------------------------------------------
export function gunes({ yaricap = 44, renk = RENK.seftali } = {}) {
  return `<circle fill="${renk}" cx="0" cy="${-yaricap}" r="${yaricap}"/>`;
}

// --- Yaprak -------------------------------------------------------------------
// 40 genişlik, 40 yükseklik. Rüzgârda süzülen yapraklar bundan çoğaltılır.
export function yaprak({ renk = RENK.golge, damar = RENK.cinar } = {}) {
  return `
    <path fill="${renk}" d="M-18-2C-18-24-4-38 20-40C20-16 6-2-18-2Z"/>
    <path fill="none" stroke="${damar}" stroke-width="2" stroke-linecap="round" d="M-18-2L4-24"/>`;
}

// --- Çınar yaprağı ---------------------------------------------------------------
// Beş dilimli. Burada başlangıç noktası sapın daldaki ucudur (0,0); yaprak aşağı sarkar.
// 56 genişlik, 58 yükseklik. Kenar çizgisi yalnızca uçları yumuşatır, kontur değildir.
export function cinarYapragi({ renk = RENK.golge } = {}) {
  return `
    <path fill="${renk}" stroke="${renk}" stroke-width="2" stroke-linejoin="round" d="M0 4Q6 1 12 4Q20 5 27 11Q22 16 18 22Q23 29 25 38Q17 37 11 35Q7 43 0 51Q-7 43-11 35Q-17 37-25 38Q-23 29-18 22Q-22 16-27 11Q-20 5-12 4Q-6 1 0 4Z"/>
    <path fill="none" stroke="${renk}" stroke-width="2.5" stroke-linecap="round" d="M0-6L0 8"/>`;
}

// --- Çınar dalı --------------------------------------------------------------------
// Bölümün üst köşesinden içeri uzanan dal: ağacın altındaymışsın gibi. Sağ üst köşeden
// girer (400,0); sol köşe için sayfada aynalanır. Dal, saplar ve yapraklar ayrı ayrı
// adlandırıldı; salınımları hareket.css içinde.
export function cinarDali({ dal = RENK.cinarKoyu, acik = RENK.golge, koyu = RENK.cinar } = {}) {
  const yapraklar = (liste) =>
    liste
      .map(
        ([x, y, aci, olcek, renk]) =>
          `<g class="dal__yaprak" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) rotate(${aci}) scale(${olcek})">${cinarYapragi({ renk })}</g></g>`,
      )
      .join('');
  const sap = (no, [x, y], yol, liste) =>
    `<g class="dal__sap dal__sap--${no}" style="transform-origin:${x}px ${y}px"><path fill="none" stroke="${dal}" stroke-width="3.5" stroke-linecap="round" d="${yol}"/>${yapraklar(liste)}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 230" aria-hidden="true" focusable="false">
    <g class="dal__ana" style="transform-origin:400px 0px">
      <path fill="none" stroke="${dal}" stroke-width="7" stroke-linecap="round" d="M412 4C330 24 245 46 128 116"/>
      ${sap(1, [334, 24], 'M334 24C328 48 318 68 308 88', [
        [322, 56, -42, 0.75, koyu],
        [308, 88, 12, 1, acik],
      ])}
      ${sap(2, [264, 44], 'M264 44C254 76 238 106 224 132', [
        [250, 84, 52, 0.8, acik],
        [240, 104, -38, 0.7, acik],
        [224, 132, 16, 1.1, koyu],
      ])}
      ${sap(3, [198, 74], 'M198 74C192 102 182 128 174 154', [
        [188, 114, -46, 0.75, koyu],
        [174, 154, 6, 1, acik],
      ])}
      ${sap(4, [128, 116], 'M128 116C112 126 98 140 86 158', [
        [128, 116, -24, 0.8, acik],
        [108, 132, 58, 0.8, acik],
        [86, 158, 26, 1.1, koyu],
      ])}
    </g>
  </svg>`;
}

// --- Kapak sahnesi --------------------------------------------------------------
// Geride gri bloklar, önde büyük ağaç, bankta oturan biri, gökte güneş.
export function kapakSahnesi() {
  const ZEMIN = 440;
  const uzak = { renk: RENK.betonAcik, pencereGorunurluk: 0.45 };
  const yakin = { renk: RENK.beton, pencereGorunurluk: 0.4 };

  const uzakBloklar = [
    [62, 96, 190],
    [168, 84, 285],
    [262, 76, 230],
    [356, 92, 330],
    [452, 80, 255],
    [548, 96, 305],
    [652, 84, 215],
  ]
    .map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, ...uzak }), x, ZEMIN))
    .join('');

  const yakinBloklar = [
    [112, 78, 140],
    [226, 70, 175],
    [600, 82, 185],
    [676, 64, 125],
  ]
    .map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, ...yakin }), x, ZEMIN))
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 500" role="img" aria-label="Gri apartman bloklarının önünde büyük, yeşil bir ağaç. Ağacın yanındaki bankta bir kişi oturuyor, yanında boş yer var. Gökte güneş.">
    ${yerlestir(gunes(), 608, 150)}
    ${uzakBloklar}
    ${yakinBloklar}
    <rect fill="${RENK.kum}" x="0" y="${ZEMIN - 6}" width="720" height="46" rx="23"/>
    <rect fill="${RENK.golge}" x="96" y="${ZEMIN + 2}" width="500" height="30" rx="15"/>
    ${yerlestir(cali(), 150, ZEMIN + 12, 1)}
    ${yerlestir(agac(), 300, ZEMIN + 12, 1.22)}
    ${yerlestir(bank(), 446, ZEMIN + 16, 1.05)}
    ${yerlestir(oturanFigur({ kim: 'kadin', sallar: true }), 420, ZEMIN + 16, 1.05)}
    ${yerlestir(cali(), 556, ZEMIN + 14, 0.8, true)}
  </svg>`;
}

// --- Boş etiket ---------------------------------------------------------------------
// İpe bağlı, üstü boş bir fiyat etiketi. Başlangıç noktası ipin bağlandığı yerdir (0,0).
export function bosEtiket({ renk = RENK.kil, ip = RENK.murekkep, delik = RENK.krem } = {}) {
  return `
    <path fill="none" stroke="${ip}" stroke-width="2" stroke-linecap="round" d="M0 0C-2 8 4 12 5 19"/>
    <g transform="rotate(10 5 19)">
      <path fill="${renk}" stroke="${renk}" stroke-width="3" stroke-linejoin="round" d="M-8 24L-1 16L11 16L18 24L18 58L-8 58Z"/>
      <circle fill="${delik}" cx="5" cy="24" r="3"/>
    </g>`;
}

// --- Etiketsiz bank -------------------------------------------------------------------
// "Oturmak için bir şey almak zorunda değilsin." Bankta etiket var ama üstünde fiyat yok.
export function etiketsizBank() {
  const ZEMIN = 190;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 230" role="img" aria-label="Çimenin üstünde boş bir bank. Arkalığına iple bir etiket bağlı; etiketin üstü boş, fiyat yazmıyor.">
    <rect fill="${RENK.kum}" x="0" y="${ZEMIN - 6}" width="380" height="40" rx="20"/>
    <rect fill="${RENK.golge}" x="36" y="${ZEMIN}" width="308" height="26" rx="13"/>
    ${yerlestir(cali(), 62, ZEMIN + 10, 0.9)}
    ${yerlestir(bank(), 188, ZEMIN + 14, 1.75)}
    ${yerlestir(bosEtiket(), 282, ZEMIN + 14 - 116, 1.35)}
    ${yerlestir(cali(), 334, ZEMIN + 12, 0.7, true)}
  </svg>`;
}

// --- Gündelik sahne -----------------------------------------------------------------
// Neden? sayfasının girişi (22 Aralık 2026): apartmanların önünde yoldan geçen biri ve bir çocuk,
// yeşil alandaki bankta oturan biri. "Gündelik hayatın akışında dinlenebilmek." Giysilerde kil yok.
export function gundelikSahne() {
  const Z = 330;
  const uzak = { renk: RENK.betonAcik, pencereGorunurluk: 0.45 };
  const bloklar = [
    [70, 80, 150],
    [158, 72, 215],
    [330, 84, 180],
    [420, 70, 240],
    [500, 76, 160],
  ]
    .map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, ...uzak }), x, Z))
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 380" role="img" aria-label="Apartmanların önünde yoldan geçen, elinde çanta olan biri ve bir çocuk. Yanlarındaki yeşil alanda, ağacın yanındaki bankta bir kişi oturuyor.">
    ${bloklar}
    <rect fill="${RENK.kum}" x="0" y="${Z - 6}" width="560" height="46" rx="23"/>
    <rect fill="${RENK.golge}" x="150" y="${Z + 2}" width="390" height="28" rx="14"/>
    ${yerlestir(cali(), 500, Z + 12, 0.85, true)}
    ${yerlestir(agac(), 410, Z + 12, 0.82)}
    ${yerlestir(bank(), 290, Z + 16, 1.05)}
    ${yerlestir(oturanFigur({ kim: 'nine' }), 266, Z + 16, 1.02)}
    ${yerlestir(ayaktaFigur({ kim: 'calisan', esya: 'canta', esyaRenk: '#7C4A52' }), 70, Z + 18, 1.05)}
    ${yerlestir(`<g class="zipla">${cocukFigur({ kim: 'oglan' })}</g>`, 128, Z + 18, 1)}
  </svg>`;
}

// --- Park şeridi -------------------------------------------------------------------
// Neden? sayfasının son bölümü (12 Aralık 2026): iki ağaç, çalılar, bankta oturan biri,
// ayakta biri, çocuk ve tekerlekli sandalye kullanan biri. Süs; ekran okuyucudan gizli.
// Giysilerde kil yok. Dar ekranda CSS yüksekliği sabitlenir, kenarlar kırpılır (slice).
export function parkSeridi() {
  const Z = 262;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <rect fill="${RENK.kum}" x="-40" y="${Z - 6}" width="1040" height="60"/>
    <rect fill="${RENK.golge}" x="40" y="${Z + 2}" width="880" height="26" rx="13"/>
    ${yerlestir(cali(), 70, Z + 12, 0.9)}
    ${yerlestir(agac(), 210, Z + 12, 0.72)}
    ${yerlestir(ayaktaFigur({ kim: 'ortulu' }), 318, Z + 14, 0.7)}
    ${yerlestir(bank(), 470, Z + 16, 1.15)}
    ${yerlestir(oturanFigur({ kim: 'dede', ust: '#7F9DB3' }), 444, Z + 16, 1.0)}
    ${yerlestir(cocukFigur({ kim: 'kiz', ust: '#C9923F' }), 590, Z + 14, 0.85, true)}
    ${yerlestir(tekerlekliSandalyeFigur({ kim: 'erkek' }), 660, Z + 14, 0.78)}
    ${yerlestir(agac(), 790, Z + 12, 0.6)}
    ${yerlestir(cali(), 900, Z + 12, 0.75, true)}
  </svg>`;
}

// --- Mola paylaşımı ------------------------------------------------------------------
// Mola rehberi, üçüncü adım (12 Aralık 2026): telefon ekranında bir paylaşım.
// Ekranda kare bir mola sahnesi (güneş, ağaç, bankta oturan biri), altında etiket ve iki soluk satır;
// köşede konum işareti. Süs; ekran okuyucudan gizli. Giysilerde kil yok.
// etiket: HTML için kaçışlanmış metin (kur.mjs ayarlardan verir).
const konumIsareti = (renk = RENK.cinar) => `
    <path fill="${renk}" d="M0 0C-6-12-22-26-22-42A22 22 0 0 1 22-42C22-26 6-12 0 0Z"/>
    <circle fill="${RENK.krem}" cx="0" cy="-42" r="8.5"/>`;

function molaSahnesi(Z = 170) {
  return `
    <rect fill="${RENK.kum}" x="0" y="0" width="200" height="200"/>
    ${yerlestir(gunes({ yaricap: 16 }), 158, 54)}
    <rect fill="${RENK.golge}" x="0" y="${Z - 4}" width="200" height="40"/>
    ${yerlestir(agac(), 62, Z + 4, 0.42)}
    ${yerlestir(bank(), 134, Z + 6, 0.62)}
    ${yerlestir(oturanFigur({ kim: 'kadin', ust: RENK.cinar }), 120, Z + 6, 0.62)}
    ${yerlestir(cali(), 186, Z + 4, 0.4, true)}`;
}

export function molaPaylasimi({ etiket = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 420" aria-hidden="true" focusable="false">
    <rect fill="${RENK.golge}" opacity="0.35" x="14" y="300" width="232" height="96" rx="48"/>
    <rect fill="${RENK.murekkep}" x="40" y="10" width="180" height="370" rx="28"/>
    <rect fill="${RENK.krem}" x="50" y="28" width="160" height="334" rx="18"/>
    <rect fill="${RENK.murekkep}" opacity="0.85" x="108" y="18" width="44" height="6" rx="3"/>
    <circle fill="${RENK.golge}" cx="68" cy="52" r="9"/>
    <rect fill="${RENK.beton}" x="84" y="47" width="56" height="9" rx="4.5"/>
    <svg x="58" y="70" width="144" height="144" viewBox="0 0 200 200"><clipPath id="mola-paylasimi-kirp"><rect width="200" height="200" rx="10"/></clipPath><g clip-path="url(#mola-paylasimi-kirp)">${molaSahnesi()}</g></svg>
    <text class="mola-paylasimi__etiket" x="58" y="240" fill="${RENK.cinar}">${etiket}</text>
    <rect fill="${RENK.beton}" x="58" y="254" width="136" height="8" rx="4"/>
    <rect fill="${RENK.beton}" x="58" y="270" width="98" height="8" rx="4"/>
    ${yerlestir(konumIsareti(), 190, 120, 0.9)}
  </svg>`;
}

// --- Mola rehberi --------------------------------------------------------------------
// Dört adımın çizimleri (30 Aralık 2026). Hepsi 500 x 400, zemin çizgisi aynı yerde.
export function rehberCizimleri({ etiket = '' } = {}) {
  const Z = 330;
  const uzak = { renk: RENK.betonAcik, pencereGorunurluk: 0.45 };
  const bloklar = [[50, 80, 170], [135, 70, 230], [225, 84, 150], [318, 74, 210], [400, 72, 165], [470, 60, 240]]
    .map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, ...uzak }), x, Z)).join('');
  const sahne = (anlat, ic) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" role="img" aria-label="${anlat}">
    <rect fill="${RENK.kum}" width="500" height="400"/>${bloklar}
    <rect fill="${RENK.golge}" y="${Z - 4}" width="500" height="80"/>${ic}</svg>`;
  return {
    bul: sahne('Apartmanların arasında, büyük bir ağacı ve boş bir bankı olan yeşil alan.', `
      ${yerlestir(cali(), 60, Z + 12, 1)}${yerlestir(agac(), 190, Z + 18, 0.88)}${yerlestir(bank(), 365, Z + 24, 1.25)}`),
    otur: sahne('Ağacın yanındaki bankta tek başına oturan biri.', `
      ${yerlestir(agac(), 390, Z + 14, 0.78)}${yerlestir(bank(), 190, Z + 34, 1.75)}${yerlestir(oturanFigur({ kim: 'ogrenciKiz' }), 160, Z + 34, 1.7)}`),
    paylas: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" role="img" aria-label="Telefon ekranında, bankta oturan birinin göründüğü bir mola paylaşımı.">
    <rect fill="${RENK.kum}" width="500" height="400"/><svg x="134" y="12" width="232" height="376" viewBox="0 0 260 420">${molaPaylasimi({ etiket })}</svg></svg>`,
    birlikte: sahne('Bankta yan yana oturan iki kişi.', `
      ${yerlestir(agac(), 100, Z + 14, 0.78)}${yerlestir(cali(), 460, Z + 12, 0.9, true)}${yerlestir(bank(), 300, Z + 34, 1.75)}${yerlestir(oturanFigur({ kim: 'nine', kolUzanmis: false, sallar: true }), 262, Z + 34, 1.7)}${yerlestir(oturanFigur({ kim: 'dede', ust: '#7F9DB3', kolUzanmis: false }), 340, Z + 34, 1.7)}`),
  };
}

// --- Ağaç ve kalabalık ------------------------------------------------------------
// "Parkını kaç kişiyle paylaşıyorsun?" Ağaç ve çimen hep aynı boyda; yalnızca
// altındaki kalabalık değişir. Figürler ortadan dışa doğru, iki sıra halinde dizilir.
const ON_SIRA = [20, -20, 52, -52, 84, -84, 116, -116, 148, -148, 180, -180];
const ARKA_SIRA = [36, -36, 68, -68, 100, -100, 132, -132, 164, -164];
const YERLER = [];
for (let i = 0; i < ON_SIRA.length; i += 2) {
  YERLER.push({ x: ON_SIRA[i], onde: true }, { x: ON_SIRA[i + 1], onde: true });
  if (i < ARKA_SIRA.length) YERLER.push({ x: ARKA_SIRA[i], onde: false }, { x: ARKA_SIRA[i + 1], onde: false });
}
export const EN_COK_FIGUR = YERLER.length;

// Durum notunun dört kademesi ve her birinin çizimdeki kalabalığı.
export const KADEMELER = [
  { kisaAd: 'ferah', ad: 'Ferah', kisi: 4 },
  { kisaAd: 'orta', ad: 'Orta', kisi: 8 },
  { kisaAd: 'dar', ad: 'Dar', kisi: 13 },
  { kisaAd: 'sikisik', ad: 'Sıkışık', kisi: 20 },
];

// park: true ise ağacın sağına bir bank, çimenin iki ucuna çalı eklenir (12 Aralık 2026).
// Yalnızca İlçeni seç sayfasındaki "İlçende durum" bölümünde açık. Bank ve çalılar figürlerin
// arkasında kalır; kalabalık arttıkça bank kalabalığın arkasında görünmez olur.
const KALABALIK = ['kadin', 'erkek', 'ogrenciKiz', 'dede', 'ortulu', 'sporcu', 'calisan', 'ogrenci', 'nine'];
export function agacVeKalabalik({ kisi = 0, park = false } = {}) {
  const sayi = Math.max(0, Math.min(Math.round(kisi), EN_COK_FIGUR));
  const figurler = YERLER.slice(0, sayi)
    .map((yer, i) => {
      let cizim;
      if (i === 5) cizim = tekerlekliSandalyeFigur({ kim: 'erkek' });
      else if (i === 1 || i === 8 || i === 16) cizim = cocukFigur({ kim: i === 8 ? 'oglan' : 'kiz', sade: true });
      else cizim = ayaktaFigur({ kim: KALABALIK[i % KALABALIK.length], sade: true });
      const olcek = yer.onde ? 0.58 : 0.52;
      const y = yer.onde ? 12 : 2;
      return { onde: yer.onde, svg: `<g class="kisi" style="--sira:${i}">${yerlestir(cizim, yer.x, y, olcek, i % 2 === 1)}</g>` };
    })
    .sort((a, b) => Number(a.onde) - Number(b.onde))
    .map((f) => f.svg)
    .join('');

  const ek = park ? ', yanında bir bank ve çalılar' : '';
  const etiket = sayi === 0 ? `Bir ağaç${ek}; altında kimse yok.` : `Bir ağaç${ek}; altında ${sayi} figür.`;
  const parkOgeleri = park
    ? yerlestir(cali(), -132, 6, 0.55) + yerlestir(cali(), 136, 6, 0.48, true) + yerlestir(bank(), 74, 4, 0.62)
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-210 -306 420 330" role="img" aria-label="${etiket}">
    <rect fill="${RENK.golge}" x="-150" y="-8" width="300" height="28" rx="14"/>
    ${yerlestir(agac(), 0, 4, 0.9)}
    ${parkOgeleri}
    ${figurler}
  </svg>`;
}

// --- Beş karakter -------------------------------------------------------------------
// "Bir günün molası" ve hak kartlarındaki temsili karakterler.
export const KARAKTERLER = [
  { kisaAd: 'cocuk', ad: 'Çocuk', ciz: () => cocukFigur({ kim: 'kiz' }) },
  { kisaAd: 'ogrenci', ad: 'Öğrenci', ciz: () => ayaktaFigur({ kim: 'ogrenci', esya: 'sirtCantasi' }) },
  { kisaAd: 'calisan', ad: 'Çalışan', ciz: () => ayaktaFigur({ kim: 'calisan', esya: 'canta', esyaRenk: '#7C4A52' }) },
  { kisaAd: 'yasli', ad: 'Yaşlı', ciz: () => ayaktaFigur({ kim: 'dede', esya: 'baston', esyaRenk: '#4A3328' }) },
  { kisaAd: 'tekerlekli', ad: 'Tekerlekli sandalye kullanan', ciz: () => yerlestir(tekerlekliSandalyeFigur({ kim: 'gezgin' }), -8, 0) },
];

export function karakter(k) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -118 120 132" role="img" aria-label="${k.ad}.">
    <rect fill="${RENK.golge}" x="-50" y="-5" width="100" height="16" rx="8"/>
    ${k.ciz()}
  </svg>`;
}

// --- "Bir günün molası" sahneleri --------------------------------------------------------
// Beş karakterin her biri için aynı parçalarla dizilmiş, sade bir sahne.
// Sahneler temsilidir; bir kişiyi ya da bir yeri göstermez.
const SAHNE_ZEMIN = 160;
const SAHNE_DIZILIMI = {
  cocuk: () =>
    yerlestir(agac(), 66, SAHNE_ZEMIN, 0.42) +
    yerlestir(cocukFigur({ kim: 'kiz' }), 152, SAHNE_ZEMIN + 4, 1) +
    yerlestir(cali(), 212, SAHNE_ZEMIN + 2, 0.6),
  ogrenci: () =>
    yerlestir(agac(), 54, SAHNE_ZEMIN, 0.42) +
    yerlestir(bank(), 164, SAHNE_ZEMIN + 4, 0.95) +
    `<rect fill="${RENK.cinarKoyu}" x="186" y="${SAHNE_ZEMIN + 4 - 60}" width="24" height="26" rx="7"/>` +
    yerlestir(oturanFigur({ kim: 'ogrenci', kolUzanmis: false }), 146, SAHNE_ZEMIN + 4, 0.95),
  calisan: () =>
    yerlestir(blok({ genislik: 62, yukseklik: 118, renk: RENK.betonAcik }), 52, SAHNE_ZEMIN - 4) +
    yerlestir(bank(), 178, SAHNE_ZEMIN + 4, 0.9) +
    yerlestir(ayaktaFigur({ kim: 'calisan', esya: 'canta', esyaRenk: '#7C4A52' }), 104, SAHNE_ZEMIN + 5, 0.95),
  yasli: () =>
    yerlestir(bank(), 172, SAHNE_ZEMIN + 4, 0.9) +
    yerlestir(ayaktaFigur({ kim: 'dede', esya: 'baston', esyaRenk: '#4A3328' }), 82, SAHNE_ZEMIN + 5, 0.95) +
    yerlestir(cali(), 40, SAHNE_ZEMIN + 2, 0.55),
  tekerlekli: () =>
    yerlestir(agac(), 62, SAHNE_ZEMIN, 0.42) +
    yerlestir(tekerlekliSandalyeFigur({ kim: 'gezgin' }), 150, SAHNE_ZEMIN + 5, 0.95) +
    yerlestir(cali(), 218, SAHNE_ZEMIN + 2, 0.6, true),
};
const SAHNE_ANLATIMI = {
  cocuk: 'Küçük bir ağacın yanında, bir kolu havada bir çocuk.',
  ogrenci: 'Bir ağacın yanındaki bankta oturan bir öğrenci; çantası yanında.',
  calisan: 'Bir apartman bloğunun önünde, elinde çantasıyla ayakta duran biri; yanında boş bir bank.',
  yasli: 'Bastonuyla ayakta duran yaşlı biri; yanında boş bir bank.',
  tekerlekli: 'Bir ağacın yanında, tekerlekli sandalyesinde oturan biri.',
};

export function karakterSahnesi(kisaAd) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 182" role="img" aria-label="${SAHNE_ANLATIMI[kisaAd]}">
    <rect fill="${RENK.golge}" x="14" y="${SAHNE_ZEMIN - 6}" width="232" height="22" rx="11"/>
    ${SAHNE_DIZILIMI[kisaAd]()}
  </svg>`;
}

// --- Nefes çemberi -------------------------------------------------------------------
// 60 saniyelik mola. Hareketi sonradan eklenir; halkalar bunun için ayrı ayrı adlandırıldı.
export function nefesCemberi() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
    <circle class="nefes__halka nefes__halka--dis" fill="${RENK.golge}" opacity="0.22" r="96"/>
    <circle class="nefes__halka nefes__halka--orta" fill="${RENK.golge}" opacity="0.4" r="68"/>
    <circle class="nefes__halka nefes__halka--ic" fill="${RENK.golge}" r="40"/>
  </svg>`;
}

// --- İlçe haritası (şematik) ---------------------------------------------------------
// 11 merkez ilçe, körfezin çevresindeki konumlarına göre dizilmiş parçalar olarak.
// SINIRLAR GERÇEK DEĞİLDİR: parçaların biçimi ve büyüklüğü ilçelerin gerçek sınırını
// ya da alanını göstermez; yalnızca birbirlerine göre yerlerini gösterir.
// Her ilçe: [x, y, genişlik, yükseklik].
const HARITA_YERLERI = {
  cigli: [66, 20, 90, 64],
  karsiyaka: [162, 20, 90, 64],
  bayrakli: [258, 20, 84, 64],
  bornova: [306, 90, 88, 64],
  guzelbahce: [6, 158, 88, 64],
  narlidere: [100, 158, 80, 64],
  balcova: [186, 158, 72, 64],
  konak: [264, 158, 66, 64],
  buca: [336, 160, 58, 64],
  karabaglar: [150, 228, 104, 64],
  gaziemir: [260, 228, 92, 64],
};

// Durum notuna göre boya: yeşil alan arttıkça renk yeşile döner. Kırmızı-yeşil karne yok.
export const KADEME_RENGI = {
  ferah: { zemin: RENK.cinar, yazi: '#FFFFFF' },
  orta: { zemin: RENK.golge, yazi: RENK.murekkep },
  dar: { zemin: RENK.kum, yazi: RENK.murekkep },
  sikisik: { zemin: RENK.beton, yazi: RENK.murekkep },
};
const NOTSUZ = { zemin: '#FFFFFF', yazi: RENK.murekkep };

function ilceSematik({ ilceler, ornek = false }) {
  const parcalarSvg = ilceler
    .map((ilce) => {
      const yer = HARITA_YERLERI[ilce.kisaAd];
      if (!yer) return '';
      const [x, y, g, h] = yer;
      const notlu = ilce.saglama !== 'gecmedi' && KADEME_RENGI[ilce.not];
      const renk = notlu || NOTSUZ;
      const kenar = notlu ? '' : ` stroke="${RENK.beton}" stroke-width="2" stroke-dasharray="5 4"`;
      return `<g class="harita__ilce" data-ilce="${ilce.kisaAd}">
        <rect class="harita__parca" x="${x}" y="${y}" width="${g}" height="${h}" rx="12" fill="${renk.zemin}"${kenar}/>
        <text x="${x + g / 2}" y="${y + h / 2}" fill="${renk.yazi}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700">${ilce.ad}</text>
      </g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
    <rect fill="${RENK.betonAcik}" x="-30" y="92" width="324" height="58" rx="29"/>
    <text x="120" y="121" fill="${RENK.murekkep}" opacity="0.7" text-anchor="middle" dominant-baseline="central" font-size="13" font-style="italic">Körfez</text>
    ${parcalarSvg}
    ${ornek ? `<text x="6" y="286" fill="${RENK.murekkep}" opacity="0.7" font-size="12">örnek veri</text>` : ''}
  </svg>`;
}

// İlçe adının yeri ve boyu (11 Aralık 2026): ad, ilçenin sınırı içine tamamen sığacak şekilde yerleştirilir.
// İlçenin kutusu (kutu) değil gerçek şekli (d) kullanılır; dar ilçelerde (Balçova gibi) ad komşuya taşmaz.
// Yalnızca hesap yapar; document/window kullanmaz (bu dosya Node'da da çalışır).
const AD_EN_BUYUK = 12.5;
const AD_EN_KUCUK = 7;
const HARF_ORANI = 0.6; // DM Sans kalın: ortalama harf genişliği / yazı boyu (Türkçe harfler dahil, biraz cömert)

// "M x,y L x,y ... Z" yolunu halkalara (köşe listelerine) ayırır.
function yolHalkalari(d) {
  return d
    .split(/[Mm]/)
    .filter((parca) => parca.trim())
    .map((parca) =>
      parca
        .replace(/[Zz]/g, '')
        .split(/[Ll]/)
        .map((nokta) => nokta.trim().split(/[ ,]+/).map(Number))
        .filter((n) => n.length === 2 && n.every(Number.isFinite)),
    );
}

// Yatay bir çizginin (y) şeklin içinde kalan aralıkları: [[x0, x1], ...] (çift-tek kuralı).
function yatayKesit(halkalar, y) {
  const xler = [];
  for (const halka of halkalar) {
    for (let i = 0; i < halka.length; i++) {
      const [ax, ay] = halka[i];
      const [bx, by] = halka[(i + 1) % halka.length];
      if ((ay <= y && by > y) || (by <= y && ay > y)) xler.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
  }
  xler.sort((a, b) => a - b);
  const araliklar = [];
  for (let i = 0; i + 1 < xler.length; i += 2) araliklar.push([xler[i], xler[i + 1]]);
  return araliklar;
}

// İki aralık listesinin ortak kısmı.
function ortakAralik(a, b) {
  const sonuc = [];
  for (const [a0, a1] of a) {
    for (const [b0, b1] of b) {
      const s0 = Math.max(a0, b0);
      const s1 = Math.min(a1, b1);
      if (s1 > s0) sonuc.push([s0, s1]);
    }
  }
  return sonuc;
}

// Adın sığdığı en büyük boy ve o boyda ilçenin merkezine en yakın yer.
// secenek (mahalleler için, 14 Aralık 2026): enBuyuk/enKucuk boy, adim (boy ve tarama adımı).
// zorunlu: false ise ad hiçbir boyda sığmazsa null döner (ad yazılmaz).
function adYeri(yer, { enBuyuk = AD_EN_BUYUK, enKucuk = AD_EN_KUCUK, adim = 0.5, tarama = 1, zorunlu = true } = {}) {
  const halkalar = yolHalkalari(yer.d);
  // Aynı yükseklikteki kesit birçok kez sorulur; 0,25 birimlik ızgarada bir kez hesaplanır.
  const onbellek = new Map();
  const kesit = (y) => {
    const anahtar = Math.round(y * 4);
    if (!onbellek.has(anahtar)) onbellek.set(anahtar, yatayKesit(halkalar, anahtar / 4));
    return onbellek.get(anahtar);
  };
  let kutu = yer.kutu;
  let merkez = yer.merkez;
  if (!kutu) {
    const noktalar = halkalar.flat();
    const xs = noktalar.map((n) => n[0]);
    const ys = noktalar.map((n) => n[1]);
    kutu = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    merkez = [(kutu[0] + kutu[2]) / 2, (kutu[1] + kutu[3]) / 2];
  }
  const [, y0, , y1] = kutu;
  const [mx, my] = merkez;
  for (let boy = enBuyuk; boy >= enKucuk - 1e-9; boy -= adim) {
    const genislik = yer.ad.length * HARF_ORANI * boy + 4; // iki yanda 2 birim pay
    const yari = boy * 0.62; // yazının yarı yüksekliği (pay dahil)
    let en = null;
    for (let y = y0 + yari; y <= y1 - yari; y += tarama) {
      let aralik = kesit(y - yari);
      for (const dy of [-yari / 2, 0, yari / 2, yari]) aralik = ortakAralik(aralik, kesit(y + dy));
      for (const [a, b] of aralik) {
        if (b - a < genislik) continue;
        const x = Math.min(Math.max(mx, a + genislik / 2), b - genislik / 2);
        const uzaklik = (x - mx) ** 2 + (y - my) ** 2;
        if (!en || uzaklik < en.uzaklik) en = { x, y, uzaklik };
      }
    }
    if (en) return { x: en.x, y: en.y, boy };
  }
  return zorunlu ? { x: mx, y: my, boy: enKucuk } : null;
}

// Gerçek sınırlı ilçe haritası (7 Aralık 2026). `sinirlar`: veri/ilce-sinirlari.json (OSM, sadeleştirilmiş);
// yüklenemezse eski şematik harita çizilir. Katman sınıfları (harita__*) arşivdeki ilceni-sec.css ve hareket.css içindedir.
// Çevre katmanı (11 Aralık 2026): merkez dışındaki ilçeler ve deniz. Yalnız şekil; veri ve tıklama yok.
// Deniz: Buca ayrıntı haritasındaki su tonu (#9DB4C0). Kara: krem ile gölge yeşilinin karışımı (%30 gölge),
// "Ferah/Orta" yeşilleriyle karışmasın diye çok açık tutuldu. `cevre`: veri/ilce-cevresi.json (OSM).
const SU = '#9DB4C0';
function karisim(a, b, oran) {
  const kanal = (renk, i) => parseInt(renk.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(kanal(a, i) * (1 - oran) + kanal(b, i) * oran).toString(16).padStart(2, '0')).join('')}`;
}
function cevreKatmani(cevre) {
  if (!cevre) return '';
  const kara = karisim(RENK.krem, RENK.golge, 0.3);
  const sekiller = cevre.ilceler
    .map((c) => `<path d="${c.d}" fill="${kara}" stroke="${RENK.murekkep}" stroke-opacity="0.3" stroke-width="0.8" stroke-linejoin="round"/>`)
    .join('');
  const adlar = cevre.ilceler
    .filter((c) => c.adYeri)
    .map((c) => `<text x="${c.adYeri[0]}" y="${c.adYeri[1]}" fill="${RENK.murekkep}" opacity="0.55" text-anchor="middle" dominant-baseline="central" font-size="10" font-style="italic">${c.ad}</text>`)
    .join('');
  return `<g class="harita__cevre">${sekiller}${adlar}</g>`;
}

export function ilceHaritasi({ ilceler, ornek = false, sinirlar = null, cevre = null }) {
  if (!sinirlar) return ilceSematik({ ilceler, ornek });
  const [, , W, H] = sinirlar.viewBox;
  const parcalar = sinirlar.ilceler
    .map((yer, i) => {
      const ilce = ilceler.find((x) => x.kisaAd === yer.kisaAd);
      if (!ilce) return '';
      const notlu = ilce.saglama !== 'gecmedi' && KADEME_RENGI[ilce.not];
      const renk = notlu || NOTSUZ;
      const kesik = notlu ? '' : ` stroke="${RENK.beton}" stroke-dasharray="7 5"`;
      const ad = adYeri(yer);
      return `<g class="harita__ilce" data-ilce="${yer.kisaAd}" style="--i:${i}">
        <path class="harita__parca" d="${yer.d}" fill="${renk.zemin}" stroke="${RENK.krem}" stroke-width="2.5" stroke-linejoin="round"${kesik}/>
        <path class="harita__cerceve" d="${yer.d}" pathLength="1" fill="none" stroke="${RENK.murekkep}" stroke-width="1.4" stroke-linejoin="round"/>
        <text class="harita__ad" x="${ad.x.toFixed(1)}" y="${ad.y.toFixed(1)}" fill="${renk.yazi}" text-anchor="middle" dominant-baseline="central" font-size="${ad.boy.toFixed(1)}" font-weight="700">${yer.ad}</text>
      </g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
    <rect class="harita__zemin" x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="${cevre ? SU : RENK.betonAcik}" opacity="${cevre ? 0.6 : 0.5}"/>
    ${cevreKatmani(cevre)}
    ${sinirlar.korfez ? `<text class="harita__korfez" x="${sinirlar.korfez[0]}" y="${sinirlar.korfez[1]}" fill="${RENK.murekkep}" opacity="0.6" text-anchor="middle" font-size="14" font-style="italic">Körfez</text>` : ''}
    ${parcalar}
    ${ornek ? `<text x="8" y="${H - 8}" fill="${RENK.murekkep}" opacity="0.7" font-size="12">örnek veri</text>` : ''}
  </svg>`;
}

// --- Mahalle katmanı (14 Aralık 2026) ------------------------------------------------
// İlçeye yakınlaşınca seçilen ilçenin üstüne çizilir. `mahalleler`: veri/mahalle-sinirlari.json içindeki
// bir ilçenin listesi ({ id, ad, d }); `kademeler`: { id: 'ferah' | 'orta' | 'dar' | 'sikisik' } (şimdilik
// örnek veri). Kademesi olmayan mahalle "veri yetersiz" gibi çizilir (beyaz, kesik kenar).
// olcek: ekranda bir harita biriminin kaç piksel olduğu; adlar ekranda 9–13 px arasında kalsın diye.
// Adı sığmayan mahallenin adı yazılmaz (üzerine gelince ya da seçince görünür).
// Kenar çizgileri ekranda sabit kalınlıktadır (vector-effect, ilceni-sec.css).
export function mahalleKatmani({ mahalleler, kademeler = {}, olcek = 8 }) {
  const enBuyuk = 13 / olcek;
  const enKucuk = 9 / olcek;
  const parcalar = [];
  const adlar = [];
  for (const m of mahalleler) {
    const notlu = KADEME_RENGI[kademeler[m.id]];
    const renk = notlu || NOTSUZ;
    const kesik = notlu ? '' : ` stroke-dasharray="4 3"`;
    parcalar.push(`<path class="harita__mahalle" data-mahalle="${m.id}" d="${m.d}" fill="${renk.zemin}"${kesik}/>`);
    const ad = adYeri(m, { enBuyuk, enKucuk, adim: 1 / olcek, tarama: enKucuk / 3, zorunlu: false });
    if (ad) {
      adlar.push(`<text class="harita__mahalle-ad" data-mahalle="${m.id}" x="${ad.x.toFixed(2)}" y="${ad.y.toFixed(2)}" fill="${renk.yazi}" text-anchor="middle" dominant-baseline="central" font-size="${ad.boy.toFixed(2)}" font-weight="600">${m.ad}</text>`);
    }
  }
  return `<g class="harita__mahalleler">${parcalar.join('')}${adlar.join('')}</g>`;
}

// Buca ayrıntı haritası: mahalle sınırları ve B3 sınıfları (ÖN SONUÇ). Yalnız şekil; sayı yok.
export function bucaHaritasi(veri) {
  const [, , W, H] = veri.viewBox;
  const K = veri.katmanlar;
  const mahalle = veri.mahalle
    .map((m) => `<path class="buca__mahalle" d="${m.d}" fill="none" stroke="${RENK.murekkep}" stroke-width="1" stroke-dasharray="1.5 3.5" stroke-linecap="round" stroke-linejoin="round"><title>${m.ad}</title></path>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Buca haritası: park çizimleri ve sınıfları (ön sonuç). Ayrıntı için aşağıdaki açıklama listesine bak." focusable="false">
    <path class="buca__il" d="${veri.ilceSiniri}" fill="${RENK.krem}" stroke="${RENK.murekkep}" stroke-width="1.6" stroke-linejoin="round"/>
    <path class="buca__kat buca__kat--o" style="--s:1" d="${K.o}" fill="${RENK.golge}" fill-opacity="0.45" stroke="${RENK.cinar}" stroke-width="1" stroke-dasharray="6 3.5" fill-rule="evenodd"/>
    <path class="buca__kat buca__kat--g" style="--s:2" d="${K.g}" fill="${RENK.beton}" fill-opacity="0.7" stroke="${RENK.murekkep}" stroke-width="1" fill-rule="evenodd"/>
    <path class="buca__kat buca__kat--w" style="--s:3" d="${K.w}" fill="#9DB4C0" stroke="#6F8B99" stroke-width="0.8" fill-rule="evenodd"/>
    <path class="buca__kat buca__kat--s" style="--s:4" d="${K.s}" fill="${RENK.cinar}" fill-opacity="0.85" stroke="${RENK.cinarKoyu}" stroke-width="1" fill-rule="evenodd"/>
    <g class="buca__kat" style="--s:5">${mahalle}</g>
  </svg>`;
}

// --- Senin payın ------------------------------------------------------------------
// Kişi başına düşen alan, ayakta bir figürün yanında ölçekli bir kare olarak.
// Figür 1,7 metre sayılır; kare yere serilmiş gibi yandan görünür.
// enCokM2: çerçeve en büyük kareye göre ayarlanır; böylece ölçek bütün ilçelerde aynı kalır
// ve kareler birbiriyle karşılaştırılabilir.
export function payKaresi({ m2, enCokM2 = m2 }) {
  const METRE = 44;
  const kenar = Math.sqrt(Math.max(0, m2)) * METRE;
  const derinlik = kenar * 0.42;
  const kayma = derinlik * 0.7;
  const x0 = 96;
  const y0 = 196;
  const enBuyuk = Math.sqrt(Math.max(m2, enCokM2)) * METRE;
  const genislik = x0 + enBuyuk * (1 + 0.42 * 0.7) + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y0 - 92} ${Math.round(genislik)} 104" role="img" aria-label="Ayakta bir figür ve yanında yere serilmiş, ${Math.round(m2)} metrekarelik bir kare. Kare figürün boyuna göre ölçekli.">
    <path fill="${RENK.golge}" d="M${x0} ${y0}L${x0 + kenar} ${y0}L${x0 + kenar + kayma} ${y0 - derinlik}L${x0 + kayma} ${y0 - derinlik}Z"/>
    ${yerlestir(ayaktaFigur(), 52, y0, (1.7 * METRE) / 110)}
  </svg>`;
}

// --- Katalog --------------------------------------------------------------------
// Parça kutusu sayfası için: her parça tek başına, kendi çerçevesinde.
// kutu: [genişlik, yükseklik]; başlangıç noktası alt ortadadır.
export const KATALOG = [
  { ad: 'Ağaç', not: 'Yeşil alanı temsil eder.', kutu: [330, 340], ciz: () => agac() },
  { ad: 'Bank', not: 'Önden görünüş.', kutu: [140, 74], ciz: () => bank() },
  { ad: 'Oturan figür', not: 'Bankla birlikte kullanılır.', kutu: [140, 114], ciz: () => bank() + yerlestir(oturanFigur(), -26, 0) },
  { ad: 'Ayakta figür', not: 'Yüz, saç ve giysi kişiye göre değişir (kisiler.js).', kutu: [130, 114], ciz: () => yerlestir(ayaktaFigur(), -38, 0) + yerlestir(ayaktaFigur({ kim: 'erkek' }), 0, 0) + yerlestir(ayaktaFigur({ kim: 'nine' }), 38, 0) },
  { ad: 'Çocuk figürü', not: 'Bir kolu havada.', kutu: [60, 80], ciz: () => cocukFigur() },
  { ad: 'Tekerlekli sandalye kullanan figür', not: 'Yandan görünüş.', kutu: [80, 112], ciz: () => yerlestir(tekerlekliSandalyeFigur(), -8, 0) },
  { ad: 'Apartman bloğu', not: 'Yalnızca arka planda; boyu ve eni değişir.', kutu: [200, 240], ciz: () => yerlestir(blok({ genislik: 84, yukseklik: 230, renk: RENK.betonAcik }), -52, 0) + yerlestir(blok({ genislik: 72, yukseklik: 150 }), 56, 0) },
  { ad: 'Çalı', not: '', kutu: [90, 52], ciz: () => cali() },
  { ad: 'Güneş', not: 'Şeftali rengi yalnızca burada kullanılır.', kutu: [92, 92], ciz: () => gunes() },
  { ad: 'Boş etiket', not: 'Üstünde fiyat yazmayan etiket; etiketsiz bank sahnesinde.', kutu: [60, 88], ciz: () => yerlestir(bosEtiket(), -4, -84) },
  { ad: 'Çınar yaprağı', not: 'Beş dilimli; dalda ve rüzgârda.', kutu: [124, 64], ciz: () => yerlestir(cinarYapragi(), -30, -56) + yerlestir(cinarYapragi({ renk: RENK.cinar }), 32, -52, 0.85) },
  { ad: 'Yaprak', not: 'Rüzgârda süzülen yapraklar bundan çoğaltılır.', kutu: [80, 46], ciz: () => yerlestir(yaprak(), -18, 0) + yerlestir(yaprak({ renk: RENK.cinar, damar: RENK.golge }), 22, 0, 0.8, true) },
];

export function tekBasina(parca) {
  const [g, y] = parca.kutu;
  const bosluk = 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-g / 2 - bosluk} ${-y - bosluk} ${g + 2 * bosluk} ${y + 2 * bosluk}" role="img" aria-label="${parca.ad}">${parca.ciz()}</svg>`;
}
