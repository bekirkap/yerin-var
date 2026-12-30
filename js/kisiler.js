// Kişiler: yüzü, saçı ve yaşına göre giysisi olan figürler. Yalnızca metin (SVG) üretir.
//
// Her figürün (0, 0) noktası ayaklarının bastığı yerdir; yetişkin yaklaşık 113 birim boyunda.
// "kim" bir kişiyi adıyla seçer (KIMLER). ust verilirse yalnız üst giysinin rengi değişir.
// "sade" kalabalıkta kullanılır: küçük çizilen figürde görünmeyecek ayrıntılar atlanır.
// Kişiler temsilidir; gerçek birini göstermez.

const KIL = '#A9552F';
const CINAR = '#2F4A3A';
const CINAR_KOYU = '#243A2D';
const KOYU = '#1F2A24';
const ACIK = '#F7F3EA';
const TEN = { acik: '#EFC8A5', bugday: '#DCA77C', esmer: '#B98058', koyu: '#8D5C3F' };
const SAC = { siyah: '#2A211E', kahve: '#54362A', kumral: '#8A5D3B', kir: '#C4C0B6' };
const KOT = '#56708C';

export const KIMLER = {
  kiz: { yas: 'cocuk', ten: TEN.acik, sac: SAC.kahve, sacTip: 'orgu', giysi: 'elbise', ust: KIL, alt: '#6E8299', ayakkabi: KOYU },
  oglan: { yas: 'cocuk', ten: TEN.bugday, sac: SAC.siyah, sacTip: 'daginik', giysi: 'cizgili', ust: '#C9923F', alt: KOT, altTip: 'sort', ayakkabi: ACIK },
  ogrenci: { yas: 'genc', ten: TEN.bugday, sac: SAC.kahve, sacTip: 'daginik', giysi: 'kapuson', ust: KIL, alt: KOT, ayakkabi: ACIK },
  ogrenciKiz: { yas: 'genc', ten: TEN.acik, sac: SAC.kumral, sacTip: 'atkuyrugu', giysi: 'kapuson', ust: '#C9923F', alt: KOT, ayakkabi: ACIK },
  kadin: { yas: 'yetiskin', ten: TEN.bugday, sac: SAC.siyah, sacTip: 'uzun', giysi: 'tisort', ust: KIL, alt: '#3E4F5E', ayakkabi: KOYU },
  erkek: { yas: 'yetiskin', ten: TEN.esmer, sac: SAC.siyah, sacTip: 'kisa', sakal: 'kisa', giysi: 'gomlek', ust: '#7F9DB3', alt: '#4B4A46', ayakkabi: KOYU },
  calisan: { yas: 'yetiskin', ten: TEN.acik, sac: SAC.kahve, sacTip: 'kut', giysi: 'ceket', ust: CINAR, alt: '#3A3F42', altTip: 'etek', ayakkabi: KOYU },
  ortulu: { yas: 'yetiskin', ten: TEN.acik, sac: '#7C4A52', sacTip: 'ortu', giysi: 'hirka', ust: '#8FAE92', alt: '#4B4A46', altTip: 'uzunEtek', ayakkabi: KOYU },
  dede: { yas: 'yasli', ten: TEN.acik, sac: SAC.kir, sacTip: 'seyrek', sakal: 'uzun', giysi: 'hirka', ust: KIL, alt: '#77736A', ayakkabi: '#4A3328' },
  nine: { yas: 'yasli', ten: TEN.bugday, sac: SAC.kir, sacTip: 'topuz', gozluk: true, giysi: 'hirka', ust: '#7C4A52', alt: '#5A5F57', altTip: 'uzunEtek', ayakkabi: KOYU },
  gezgin: { yas: 'yetiskin', ten: TEN.esmer, sac: SAC.siyah, sacTip: 'uzun', giysi: 'gomlek', ust: KIL, alt: KOT, ayakkabi: ACIK },
  sporcu: { yas: 'genc', ten: TEN.koyu, sac: SAC.siyah, sacTip: 'kisa', giysi: 'tisort', ust: '#C9923F', alt: '#3E4F5E', ayakkabi: ACIK },
};
const kimdir = (kim, ust) => ({ ...KIMLER[kim], ...(ust ? { ust } : {}) });
const golge = (d, o = 0.16) => `<path fill="#000" opacity="${o}" d="${d}"/>`;
const cizgi = (d, renk, en) => `<path fill="none" stroke="${renk}" stroke-width="${en}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

// --- Baş: merkez (0, 0), yarıçap 11 -----------------------------------------------------
// Gövdenin arkasında kalan saç.
function arkaSac(k) {
  const d = {
    uzun: 'M-12.5-3C-13-15 13-15 12.5-3L14.5 16C9 21-9 21-14.5 16Z',
    kut: 'M-13-3C-13.5-15 13.5-15 13-3L13.5 8C8 11.5-8 11.5-13.5 8Z',
    atkuyrugu: 'M4-11C18-13 21 3 15 14C11 11 13 2 6-1Z',
    ortu: 'M-13.5-1C-14-16 14-16 13.5-1C13.5 8 17 13 16 18C8 23-8 23-16 18C-17 13-13.5 8-13.5-1Z',
  }[k.sacTip];
  if (d) return `<path fill="${k.sac}" d="${d}"/>`;
  if (k.sacTip === 'topuz') return `<circle fill="${k.sac}" cx="0" cy="-15.5" r="5.5"/>`;
  if (k.sacTip === 'orgu') return `<g fill="${k.sac}"><ellipse cx="-14.5" cy="5" rx="4.2" ry="8.5" transform="rotate(14 -14.5 5)"/><ellipse cx="14.5" cy="5" rx="4.2" ry="8.5" transform="rotate(-14 14.5 5)"/></g><circle fill="${k.ust}" cx="-12.6" cy="-2" r="2.6"/><circle fill="${k.ust}" cx="12.6" cy="-2" r="2.6"/>`;
  return '';
}
const ORTADAN = 'M-11.6 1C-13.2-12-6-14.5 0-14.5C7-14.5 13.2-12 11.6 1C10.5-4 7-8 0-10C-7-8-10.5-4-11.6 1Z';
const KAKUL = 'M-11.6 1C-13.2-12-6-14.5 0-14.5C7-14.5 13.2-12 11.6 1C10-1 9.5-3 9-4.6C3-3.6-3-3.6-9-4.6C-9.5-3-10-1-11.6 1Z';
const ONSAC = {
  uzun: ORTADAN, atkuyrugu: ORTADAN, topuz: ORTADAN, kut: KAKUL, orgu: KAKUL,
  kisa: 'M-11.4-1C-12.5-12-6-14.5 0-14.5C7-14.5 12.5-12 11.4-1C10-4 9-6 7-8C2-6-5-6.5-8-8.3C-9.5-6-10.5-4-11.4-1Z',
  daginik: 'M-11.5-1C-13.5-8-10.5-13-6.5-13L-5.5-16L-1-14.3L3-17L5-13.8L10-13.5L9.7-10C12-8 12.6-4 11.5-1C10-3.5 9-5.5 8-6.5L3.5-4.5L2-7L-3-4.5L-4.5-7L-8-5.5C-9.5-4.5-10.5-3-11.5-1Z',
  ortu: 'M-11.8 6C-15-13-6-15.5 0-15.5C6-15.5 15-13 11.8 6C10 11 5 13.5 0 13.5C-5 13.5-10 11-11.8 6ZM-8.6 1C-8.6 7-4.5 10.5 0 10.5C4.5 10.5 8.6 7 8.6 1C8.6-5.5 5-8.5 0-8.5C-5-8.5-8.6-5.5-8.6 1Z',
};
function yuz(k, sade) {
  const yasli = k.yas === 'yasli';
  const genc = k.yas === 'cocuk' || k.yas === 'genc';
  const goz = k.yas === 'cocuk' ? 1.75 : genc ? 1.5 : yasli ? 1.15 : 1.35;
  const gy = k.yas === 'cocuk' ? 1 : -0.5;
  const kulak = k.sacTip === 'ortu' ? '' : `<circle cx="-10.8" cy="1" r="2.4"/><circle cx="10.8" cy="1" r="2.4"/>`;
  const sac = k.sacTip === 'seyrek'
    ? `<g fill="${k.sac}"><path d="M-9.5-7C-13.5-5-13 1-10.5 3.5C-9.8 0-9.5-3-9.5-7Z"/><path d="M9.5-7C13.5-5 13 1 10.5 3.5C9.8 0 9.5-3 9.5-7Z"/></g>`
    : `<path fill="${k.sac}" fill-rule="evenodd" d="${ONSAC[k.sacTip]}"/>`;
  const sakal = { uzun: '<path fill="#E2DED4" d="M-10.8 1C-11.5 10-7 17.5 0 17.5C7 17.5 11.5 10 10.8 1C9 3.6 6 4 3.4 3.4C1.5 2.6-1.5 2.6-3.4 3.4C-6 4-9 3.6-10.8 1Z"/>', kisa: `<path fill="${k.sac}" opacity="0.82" d="M-10.8 1C-11 8.5-6 12 0 12C6 12 11 8.5 10.8 1C9 4.5 6 4.5 3.5 4C1.5 3.4-1.5 3.4-3.5 4C-6 4.5-9 4.5-10.8 1Z"/>` }[k.sakal] || '';
  const agiz = k.sakal ? cizgi('M-2.6 6.6Q0 8.4 2.6 6.6', k.sakal === 'uzun' ? '#A4584A' : '#E8B9A0', 1.3) : cizgi(genc ? 'M-3.4 5Q0 8.6 3.4 5' : 'M-3 5.6Q0 7.8 3 5.6', '#8E3F33', 1.2);
  const kas = yasli ? '#C6C2B8' : k.sacTip === 'ortu' ? '#54362A' : k.sac;
  const ayrinti = sade ? '' : `
    ${cizgi(genc ? `M-5.8 ${gy - 3.8}Q-4.2 ${gy - 4.8}-2.6 ${gy - 3.9}M2.6 ${gy - 3.9}Q4.2 ${gy - 4.8} 5.8 ${gy - 3.8}` : 'M-6.2-3.8Q-4.4-5-2.4-4M2.4-4Q4.4-5 6.2-3.8', kas, yasli ? 1.5 : 1.1)}
    ${genc ? '<g fill="#D9705A" opacity="0.35"><circle cx="-6.8" cy="3.9" r="2"/><circle cx="6.8" cy="3.9" r="2"/></g>' : cizgi('M0 0.4L-0.9 2.7L0.5 2.8', '#000" opacity="0.28', 0.9)}
    ${yasli ? cizgi('M-3.6-7.6Q0-8.6 3.6-7.6M-8.4-1.6L-7.2-0.8M8.4-1.6L7.2-0.8', '#000" opacity="0.25', 0.8) : ''}
    ${k.gozluk ? `<g fill="none" stroke="${KOYU}" stroke-width="0.9"><circle cx="-4.2" cy="-0.4" r="3.3"/><circle cx="4.2" cy="-0.4" r="3.3"/><path d="M-0.9-0.4H0.9"/></g>` : ''}`;
  return `<g fill="${k.ten}">${kulak}<ellipse rx="10.8" ry="11.4"/></g>${sakal}${sac}
    <g fill="${KOYU}"><circle cx="-4.2" cy="${gy}" r="${goz}"/><circle cx="4.2" cy="${gy}" r="${goz}"/></g>${agiz}${ayrinti}`;
}
const bas = (k, y, sade, olcek = 1) => `<g transform="translate(0 ${y}) scale(${olcek})">${yuz(k, sade)}</g>`;
const basArka = (k, y, olcek = 1) => { const s = arkaSac(k); return s ? `<g transform="translate(0 ${y}) scale(${olcek})">${s}</g>` : ''; };

// Yandan baş (sağa bakar) ve arkadan baş: yalnız tekerlekli sandalyede.
function yuzYan(k) {
  const uzun = ['uzun', 'atkuyrugu', 'ortu'].includes(k.sacTip) ? `<path fill="${k.sac}" d="M-11.5-4C-15 6-15 15-11 20C-5 19-3 10-4 2Z"/>` : '';
  const sakal = k.sakal ? `<path fill="${k.sac}" opacity="0.85" d="M-3 2C-2 9 2 12 6 11.5C10 10.5 11 7 10 4.5C7 5.5 3 5-3 2Z"/>` : '';
  return `${uzun}<g fill="${k.ten}"><circle r="11"/><path d="M10-1L13.4 2.6L10 4Z"/></g>${sakal}
    <path fill="${k.sac}" d="M4-14C-9-17-15-8-12.4 2C-11.6 6-9 8.5-7 7C-6.4 3-6.5 0-4.5-3C1-3.6 6-6 9.4-7.4C8.4-11 7-13 4-14Z"/>
    <circle fill="${k.ten}" cx="-3.6" cy="1.4" r="2.4"/><circle fill="${KOYU}" cx="6" cy="-0.8" r="1.45"/>
    ${cizgi('M4.2-4.4Q6-5.4 7.8-4.3', k.sac, 1.1)}${cizgi('M5 5.6Q7.4 6.8 9 5', '#8E3F33', 1.2)}`;
}
const yuzArka = (k) => `<circle fill="${k.sac}" r="12"/>${['uzun', 'atkuyrugu', 'ortu'].includes(k.sacTip) ? `<path fill="${k.sac}" d="M-12-2L-13.5 17C-8 21 8 21 13.5 17L12-2Z"/>` : `<rect fill="${k.ten}" x="-4" y="9" width="8" height="6"/>`}`;

// --- Kollar -----------------------------------------------------------------------------
const kisaKollu = (k) => k.giysi === 'tisort' || k.giysi === 'cizgili' || k.giysi === 'elbise';
// Omuzdan ele düz kol; ucunda el. Kısa kolluda alt yarı ten rengi.
function kol(k, [x1, y1, x2, y2], en = 8) {
  const [ox, oy] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return `${kisaKollu(k) ? cizgi(`M${ox} ${oy}L${x2} ${y2}`, k.ten, en * 0.8) + cizgi(`M${x1} ${y1}L${ox} ${oy}`, k.ust, en) : cizgi(`M${x1} ${y1}L${x2} ${y2}`, k.ust, en)}<circle fill="${k.ten}" cx="${(x2 + (x2 - x1) * 0.1).toFixed(1)}" cy="${(y2 + (y2 - y1) * 0.1).toFixed(1)}" r="${en * 0.48}"/>`;
}
// Hareketli kol: dururken yandadır, hareket açıkken kalkar (hareket.css: kol, kol__on).
// (x, y) omuz, (dx, dy) omuzdan ele. tur: 'salla' (el sallar) ya da 'gerin' (iki kol birlikte kalkar).
export function hareketliKol(k, { x, y, dx, dy, tur = 'salla', ayna = false, en = 8 }) {
  const [hx, hy] = [dx / 2, dy / 2];
  const kisa = kisaKollu(k);
  return `<g transform="translate(${x} ${y})${ayna ? ' scale(-1 1)' : ''}"><g class="kol kol--${tur}"><g transform="translate(${hx} ${hy})"><g class="kol__on">${cizgi(`M0 0L${hx} ${hy}`, kisa ? k.ten : k.ust, kisa ? en * 0.8 : en)}<circle fill="${k.ten}" cx="${(hx * 1.2).toFixed(1)}" cy="${(hy * 1.2).toFixed(1)}" r="${en * 0.5}"/></g></g>${cizgi(`M0 0L${hx} ${hy}`, k.ust, en)}</g></g>`;
}

// --- Giysi ------------------------------------------------------------------------------
// Gövdenin üstündeki ayrıntı. ust: omuz çizgisi, boy: gövde boyu (yetişkin 46, çocuk 32), g: yarı en.
function giysi(k, ust, boy, g) {
  const y = (v) => (ust + v).toFixed(1);
  const alt = ust + boy;
  switch (k.giysi) {
    case 'kapuson':
      return `${golge(`M${-g * 0.62} ${alt - 17}H${g * 0.62}L${g * 0.75} ${alt - 6}H${-g * 0.75}Z`)}${golge(`M-9 ${y(0.5)}Q0 ${y(11)} 9 ${y(0.5)}Q0 ${y(5)}-9 ${y(0.5)}Z`, 0.25)}${cizgi(`M-3 ${y(6)}V${y(14)}M3 ${y(6)}V${y(13)}`, ACIK, 1.3)}`;
    case 'hirka':
      return `<path fill="${ACIK}" d="M-5.5 ${y(0)}H5.5L1.6 ${y(20)}H-1.6Z"/>${golge(`M-0.6 ${y(19)}H0.6V${alt}H-0.6Z`, 0.4)}<g fill="${ACIK}"><circle cx="3.4" cy="${y(24)}" r="1.2"/><circle cx="3.4" cy="${y(31)}" r="1.2"/><circle cx="3.4" cy="${y(38)}" r="1.2"/></g>`;
    case 'ceket':
      return `<path fill="${ACIK}" d="M-6 ${y(0)}H6L0 ${y(19)}Z"/>${golge(`M-6 ${y(0)}L-9 ${y(9)}L0 ${y(20)}L9 ${y(9)}L6 ${y(0)}L0 ${y(18)}Z`, 0.25)}${golge(`M-0.6 ${y(19)}H0.6V${alt}H-0.6Z`, 0.35)}`;
    case 'gomlek':
      return `<path fill="${ACIK}" d="M-6.5 ${y(0)}L0 ${y(6.5)}L6.5 ${y(0)}L4.5 ${y(9)}L0 ${y(6.5)}L-4.5 ${y(9)}Z"/>${golge(`M-0.5 ${y(8)}H0.5V${alt - 2}H-0.5Z`, 0.35)}`;
    case 'cizgili':
      return `<path fill="${k.ten}" d="M-4.5 ${y(0)}A4.5 4 0 0 0 4.5 ${y(0)}Z"/>${cizgi([9, 16, 23].map((v) => `M${-g + 1.5} ${y(v)}H${g - 1.5}`).join(''), ACIK, 2.4)}`;
    case 'elbise':
      return `<path fill="${ACIK}" d="M-6 ${y(0)}Q0 ${y(8)} 6 ${y(0)}L4 ${y(-0.5)}H-4Z"/>${golge(`M${-g} ${alt - 13}H${g}V${alt - 10.5}H${-g}Z`, 0.25)}`;
    default:
      return `<path fill="${k.ten}" d="M-5.5 ${y(0)}A5.5 5 0 0 0 5.5 ${y(0)}Z"/>`;
  }
}
const boyun = (k, y) => `<rect fill="${k.ten}" x="-4" y="${y}" width="8" height="8"/>`;

// --- Figürler ---------------------------------------------------------------------------
function ayaktaBacak(k) {
  const etekli = k.altTip === 'etek' || k.altTip === 'uzunEtek';
  const bacak = etekli
    ? `<g fill="${k.ten}"><rect x="-9.5" y="-44" width="6.5" height="42" rx="3"/><rect x="3" y="-44" width="6.5" height="42" rx="3"/></g>`
    : `<g fill="${k.alt}"><rect x="-11.5" y="-50" width="10" height="48" rx="4"/><rect x="1.5" y="-50" width="10" height="48" rx="4"/></g>`;
  const etek = { etek: `<path fill="${k.alt}" d="M-12-48H12L15-23Q0-20-15-23Z"/>`, uzunEtek: `<path fill="${k.alt}" d="M-12-48H12L17-9Q0-5-17-9Z"/>` }[k.altTip] || '';
  return `${bacak}<g fill="${k.ayakkabi}"><rect x="-13.5" y="-6" width="12.5" height="6.5" rx="3.2"/><rect x="1" y="-6" width="12.5" height="6.5" rx="3.2"/></g>${etek}`;
}

// Ayakta figür. esya: '' | 'sirtCantasi' | 'canta' | 'baston'. sallar: sol kol el sallar.
export function ayaktaFigur({ kim = 'kadin', ust, esya = '', esyaRenk = CINAR_KOYU, sallar = false, sade = false } = {}) {
  const k = kimdir(kim, ust);
  const arkada = esya === 'sirtCantasi' ? `<rect fill="${esyaRenk}" x="-18.5" y="-87" width="37" height="34" rx="9"/>` : '';
  const onde = {
    sirtCantasi: cizgi('M-8.5-87L-8.5-60M8.5-87L8.5-60', esyaRenk, 3.5),
    canta: `${cizgi('M14.5-49L14.5-41M21.5-49L21.5-41', esyaRenk, 2.5)}<rect fill="${esyaRenk}" x="8" y="-42" width="20" height="16" rx="3"/>`,
    baston: cizgi('M14-53L20-53L27-1', esyaRenk, 3.5),
  }[esya] || '';
  return `${arkada}${basArka(k, -101)}${ayaktaBacak(k)}
    <rect fill="${k.ust}" x="-14" y="-88" width="28" height="46" rx="10"/>${boyun(k, -93)}${sade ? '' : giysi(k, -88, 46, 14)}
    ${sallar ? '' : kol(k, [-14, -80, -18.5, -52])}${esya === 'canta' ? '' : onde}${kol(k, [14, -80, 18.5, -52])}${esya === 'canta' ? onde : ''}
    ${bas(k, -101, sade)}${sallar ? hareketliKol(k, { x: -14, y: -80, dx: -5, dy: 28 }) : ''}`;
}

// Bankta oturan figür, önden; bir kolu arkalığa uzanabilir.
export function oturanFigur({ kim = 'kadin', ust, kolUzanmis = true, sallar = false, sade = false } = {}) {
  const k = kimdir(kim, ust);
  const etekli = k.altTip === 'etek' || k.altTip === 'uzunEtek';
  const bacak = `<g fill="${etekli ? k.ten : k.alt}"><rect x="-12" y="-42" width="10" height="40" rx="4"/><rect x="2" y="-42" width="10" height="40" rx="4"/></g>
    <g fill="${k.ayakkabi}"><rect x="-13.5" y="-6" width="12.5" height="6.5" rx="3.2"/><rect x="1" y="-6" width="12.5" height="6.5" rx="3.2"/></g>
    ${etekli ? `<path fill="${k.alt}" d="M-15-47H15L17 ${k.altTip === 'etek' ? -26 : -11}H-17Z"/>` : `<rect fill="${k.alt}" x="-15" y="-47" width="30" height="13" rx="6"/>`}`;
  return `${basArka(k, -101)}${bacak}
    ${kolUzanmis ? kol(k, [13, -79, 43, -64]) : ''}
    <rect fill="${k.ust}" x="-14" y="-88" width="28" height="46" rx="10"/>${boyun(k, -93)}${sade ? '' : giysi(k, -88, 46, 14)}
    ${sallar ? '' : kol(k, [-14, -80, -18, -54])}${kolUzanmis ? '' : kol(k, [14, -80, 18, -54])}
    ${bas(k, -101, sade)}${sallar ? hareketliKol(k, { x: -14, y: -80, dx: -5, dy: 27 }) : ''}`;
}

// Çocuk. kollar: iki kolun [omuz x, y, el x, y] noktaları; verilmezse bir kolu havada.
export function cocukFigur({ kim = 'kiz', ust, kollar = [[-10, -50, -15, -32], [10, -50, 26, -60]], sade = false } = {}) {
  const k = kimdir(kim, ust);
  const sort = k.altTip === 'sort';
  return `${basArka(k, -67)}
    <g fill="${sort ? k.ten : k.alt}"><rect x="-8.5" y="-30" width="7" height="28" rx="3"/><rect x="1.5" y="-30" width="7" height="28" rx="3"/></g>
    ${sort ? `<path fill="${k.alt}" d="M-10-30H10V-15H1V-21H-1V-15H-10Z"/>` : ''}
    <g fill="${k.ayakkabi}"><rect x="-10.5" y="-5" width="9.5" height="5.5" rx="2.7"/><rect x="1" y="-5" width="9.5" height="5.5" rx="2.7"/></g>
    <rect fill="${k.ust}" x="-11" y="-57" width="22" height="33" rx="8"/>${k.giysi === 'elbise' ? `<path fill="${k.ust}" d="M-11-37H11L16-17Q0-13-16-17Z"/>` : ''}
    ${boyun(k, -61)}${sade ? '' : giysi(k, -57, 32, 11)}${kollar.map((n) => kol(k, n, 6.5)).join('')}${bas(k, -67, sade)}`;
}

// Yerde bağdaş kurmuş oturan öğrenci; kolları gerinirken kalkar, çantası yanında.
export function oturanOgrenci({ kim = 'ogrenci', ust } = {}) {
  const k = kimdir(kim, ust);
  return `<rect fill="${CINAR_KOYU}" x="27" y="-25" width="21" height="25" rx="7"/>${golge('M31-13H44V-5H31Z', 0.3)}${basArka(k, -71)}
    ${cizgi('M-24-6L8-13M24-6L-8-13', k.alt, 10)}<g fill="${k.ayakkabi}"><ellipse cx="-11" cy="-3" rx="6.5" ry="3.6"/><ellipse cx="11" cy="-3" rx="6.5" ry="3.6"/></g>
    <rect fill="${k.ust}" x="-14" y="-58" width="28" height="46" rx="10"/>${boyun(k, -63)}${giysi(k, -58, 46, 14)}${bas(k, -71)}
    ${hareketliKol(k, { x: -14, y: -50, dx: -6, dy: 29, tur: 'gerin' })}${hareketliKol(k, { x: 14, y: -50, dx: -6, dy: 29, tur: 'gerin', ayna: true })}`;
}

// Tekerlekli sandalye kullanan, yandan (sağa bakar).
export function tekerlekliSandalyeFigur({ kim = 'gezgin', ust, sandalye = CINAR_KOYU } = {}) {
  const k = kimdir(kim, ust);
  return `<g fill="none" stroke="${sandalye}" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="5" d="M-22-74L-13-72L-11-34L22-34L33-12L43-12"/><circle stroke-width="4.5" cx="0" cy="-24" r="21.5"/><path stroke-width="1.2" d="M0-45V-3M-21-24H21M-15-39L15-9M15-39L-15-9"/></g>
    <circle fill="${sandalye}" cx="0" cy="-24" r="4.5"/><circle fill="${sandalye}" cx="31" cy="-6" r="6"/>
    ${cizgi('M0-44L24-44L32-18', k.alt, 11)}<path fill="${k.ayakkabi}" d="M28-19H36C41-19 44-17 44-13H28Z"/>
    <rect fill="${k.ust}" x="-15" y="-87" width="25" height="47" rx="10"/><rect fill="${k.ten}" x="-6" y="-92" width="8" height="8"/>
    ${kol(k, [-2, -77, 14, -54])}<g transform="translate(-1 -100)">${yuzYan(k)}</g>`;
}

// Kendi çevresinde dönen tekerlekli sandalye: dört yandan görünüş sırayla görünür (hareket.css: donus).
// Hareket kapalıyken yalnız ilk görünüş, yani yandan çizim durur. Dönüş ekseni x = 0.
export function donenSandalye({ kim = 'gezgin', ust, sandalye = CINAR_KOYU } = {}) {
  const k = kimdir(kim, ust);
  const yan = `<g transform="translate(-6 0)">${tekerlekliSandalyeFigur({ kim, ust, sandalye })}</g>`;
  const tekerler = `<g fill="${sandalye}"><rect x="-25" y="-46" width="6" height="46" rx="3"/><rect x="19" y="-46" width="6" height="46" rx="3"/><rect x="-15" y="-12" width="5" height="12" rx="2.5"/><rect x="10" y="-12" width="5" height="12" rx="2.5"/></g>`;
  const govde = `<rect fill="${k.ust}" x="-14" y="-87" width="28" height="47" rx="10"/>`;
  const kollar = kol(k, [-14, -78, -20, -54]) + kol(k, [14, -78, 20, -54]);
  const on = `${cizgi('M-17-74L-17-40M17-74L17-40', sandalye, 5)}${basArka(k, -100)}${tekerler}${govde}${boyun(k, -92)}${giysi(k, -87, 46, 14)}
    <g fill="${k.alt}"><rect x="-13" y="-48" width="26" height="12" rx="6"/><rect x="-12" y="-44" width="10" height="34" rx="4"/><rect x="2" y="-44" width="10" height="34" rx="4"/></g>
    <g fill="${k.ayakkabi}"><rect x="-13" y="-14" width="12" height="6.5" rx="3"/><rect x="1" y="-14" width="12" height="6.5" rx="3"/></g><rect fill="${sandalye}" x="-14" y="-8" width="28" height="4" rx="2"/>${kollar}${bas(k, -100)}`;
  const arka = `${govde}${kollar}${tekerler}<rect fill="${sandalye}" x="-16" y="-68" width="32" height="34" rx="4"/>${cizgi('M-16-74L-16-40M16-74L16-40', sandalye, 5)}<g transform="translate(0 -100)">${yuzArka(k)}</g>`;
  return [yan, on, `<g transform="scale(-1 1)">${yan}</g>`, arka]
    .map((ic, i) => `<g class="donus donus--${i + 1}"${i ? ' opacity="0"' : ''}>${ic}</g>`).join('');
}
