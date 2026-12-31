// Sayfanın arkasında duran çizimler: kayan park (ana sayfa), yaprak gölgesi (Hikâyeler),
// sohbet (Hikâyeni paylaş) ve çimen (Mola rehberi).
// Üretim betiği (kur.mjs) SVG'yi sayfaya yazar; kaydırma hareketi arka-plan.js, yerleşim arka-plan.css içinde.
//
// Kurallar:
// - Yazının altına geldiği için bütün renkler açık: koyu yazıyla karşıtlık en az 4,5:1.
// - Ağaçlar kenarda durur. Telefon çiziminde bina yok, ağaçlar yarı yarıya ekranın dışında.
import { agac, bank, cali, blok, cinarYapragi, oturanFigur, yerlestir } from './parcalar.js';

export const ARKA_RENK = {
  uzakCim: '#E1E8D9',
  yakinCim: '#D5E0CE',
  yol: '#EFE7D5',
  bina: '#EAE6DC',
  govde: '#BABDAD',
  esya: '#AEC0AC',
  // Uzaktan yakına ağaç tonları: [koyu, açık]
  agaclar: [['#C6D4C2', '#D3DFCF'], ['#BACBB7', '#CBD9C7'], ['#B1C4AF', '#C2D2BF'], ['#A9BEA8', '#BBCDB8']],
};

const svg = (sinif, en, boy, icerik) =>
  `<svg class="${sinif}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${en} ${boy}" preserveAspectRatio="xMidYMin slice" focusable="false">${icerik}</svg>`;

// Yukarıdan aşağı: uzakta şehir, sonra ağaç sırası, patika ve en altta yakındaki ağaçlar.
function parkCizimi({ sinif, en, boy, binalar, agaclar, calilar, banklar }) {
  const R = ARKA_RENK;
  const tepe = (y, kabarma, renk) =>
    `<path fill="${renk}" d="M0 ${y}C${en * 0.25} ${y - kabarma} ${en * 0.45} ${y + kabarma * 0.6} ${en * 0.65} ${y - kabarma * 0.2}S${en * 0.9} ${y - kabarma} ${en} ${y - kabarma * 0.3}V${boy}H0Z"/>`;
  const agacKoy = ([x, y, olcek, ton]) =>
    yerlestir(agac({ koyu: R.agaclar[ton][0], acik: R.agaclar[ton][1], govde: R.govde }), x * en, y * boy, olcek);
  const [cizgi, yer] = [(x) => (x * en).toFixed(0), (y) => (y * boy).toFixed(0)];
  const patika = `<path fill="${R.yol}" d="M${cizgi(0.6)} ${yer(0.35)}C${cizgi(0.75)} ${yer(0.46)} ${cizgi(0.18)} ${yer(0.5)} ${cizgi(0.22)} ${yer(0.62)}S${cizgi(0.9)} ${yer(0.75)} ${cizgi(0.55)} ${boy}H${cizgi(0.95)}C${cizgi(1.15)} ${yer(0.76)} ${cizgi(0.36)} ${yer(0.72)} ${cizgi(0.36)} ${yer(0.62)}S${cizgi(0.86)} ${yer(0.46)} ${cizgi(0.625)} ${yer(0.35)}Z"/>`;
  const uzak = agaclar.filter((a) => a[3] === 0);
  const yakin = agaclar.filter((a) => a[3] > 0);
  return svg(sinif, en, boy, [
    ...binalar.map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, renk: R.bina, pencereGorunurluk: 0.7 }), x * en, boy * 0.235)),
    tepe(boy * 0.225, 24, R.uzakCim),
    ...uzak.map(agacKoy),
    tepe(boy * 0.36, en < 800 ? 20 : 46, R.yakinCim),
    patika,
    ...calilar.map(([x, y, olcek]) => yerlestir(cali({ renk: R.agaclar[1][1], koyu: R.agaclar[1][0] }), x * en, y * boy, olcek)),
    ...yakin.map(agacKoy),
    ...banklar.map(([x, y, olcek]) => yerlestir(bank({ renk: R.esya }), x * en, y * boy, olcek)),
  ].join(''));
}

export function arkaPark() {
  const genis = parkCizimi({
    sinif: 'arka__genis', en: 1440, boy: 2070,
    binalar: Array.from({ length: 15 }, (_, i) => [(i + 0.5) / 15, 78, 80 + ((i * 53) % 110)]),
    agaclar: [
      [0.05, 0.25, 0.5, 0], [0.5, 0.262, 0.42, 0], [0.71, 0.25, 0.5, 0], [0.93, 0.258, 0.55, 0],
      [0.02, 0.42, 0.9, 1], [0.975, 0.405, 0.95, 1],
      [0.995, 0.6, 1.15, 2], [0.005, 0.7, 1.15, 2],
      [0.99, 0.93, 1.3, 3], [0.01, 0.965, 1.3, 3],
    ],
    calilar: [[0.09, 0.5, 1.5], [0.93, 0.76, 1.8]],
    banklar: [[0.935, 0.655, 1.05], [0.13, 0.86, 1.2]],
  });
  const dar = parkCizimi({
    sinif: 'arka__dar', en: 390, boy: 1940,
    binalar: [],
    agaclar: [
      [0.02, 0.245, 0.3, 0], [0.97, 0.25, 0.34, 0],
      [-0.02, 0.4, 0.44, 1], [1.03, 0.44, 0.46, 1],
      [-0.03, 0.6, 0.5, 2], [1.04, 0.68, 0.52, 2],
      [-0.03, 0.83, 0.54, 3], [1.03, 0.95, 0.56, 3],
    ],
    calilar: [[0.97, 0.55, 0.8], [0.03, 0.72, 0.8]],
    banklar: [],
  });
  return genis + dar;
}

// Çınarın altındaymışsın gibi: kenarlardan içeri düşen soluk yaprak gölgeleri.
export function arkaGolge() {
  const cizim = (sinif, en, boy, kume, enAz, enCok) => {
    let tohum = 7;
    const rasgele = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647; // her üretimde aynı çizim
    const yapraklar = kume.flatMap(([mx, my, adet, yayilma]) =>
      Array.from({ length: adet }, () => {
        const aci = rasgele() * Math.PI * 2;
        const uzaklik = Math.sqrt(rasgele()) * yayilma * en;
        const x = mx * en + Math.cos(aci) * uzaklik;
        const y = my * boy + Math.sin(aci) * uzaklik;
        const donus = rasgele() * 360;
        const olcek = enAz + rasgele() * (enCok - enAz);
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${donus.toFixed(0)}) scale(${olcek.toFixed(2)})">${cinarYapragi({ renk: 'currentColor' })}</g>`;
      }),
    );
    return svg(sinif, en, boy, yapraklar.join(''));
  };
  return (
    cizim('arka__genis', 1440, 1350, [[1, 0.06, 30, 0.3], [0, 0.45, 24, 0.22], [1, 0.9, 26, 0.26]], 2.4, 4.2) +
    cizim('arka__dar', 390, 1260, [[1, 0.05, 20, 0.42], [0, 0.42, 14, 0.32], [1, 0.8, 18, 0.4]], 1.1, 2)
  );
}

// Hikâyeni paylaş: bankta biri oturuyor, yanı boş. Konuşma balonları kaydırdıkça yükselir, bank yerinde durur.
export function arkaSohbet() {
  const [ACIK, KOYU] = ['#EDE4D0', '#DDE6D7'];
  const IZ = '#C9CFBD';
  const icler = {
    yazi: `<g fill="${IZ}"><rect x="-52" y="-22" width="104" height="9" rx="4.5"/><rect x="-52" y="-4" width="84" height="9" rx="4.5"/><rect x="-52" y="14" width="58" height="9" rx="4.5"/></g>`,
    agac: yerlestir(agac({ koyu: '#B4C6B1', acik: '#C9D7C5', govde: IZ }), 0, 34, 0.21),
    bank: yerlestir(bank({ renk: '#B4C6B1' }), 0, 26, 0.72),
    top: `<circle r="22" fill="#E3BFA8"/><path d="M-22 0Q0-12 22 0M0-22Q12 0 0 22" fill="none" stroke="#F3E3D6" stroke-width="4"/>`,
  };
  const balon = ([x, y, olcek, ic, sag]) =>
    yerlestir(`<path fill="${sag ? KOYU : ACIK}" d="M${sag ? 34 : -34} 40l${sag ? 14 : -14} 34l${sag ? -46 : 46}-30Z"/><rect x="-80" y="-48" width="160" height="96" rx="30" fill="${sag ? KOYU : ACIK}"/>${icler[ic]}`, x, y, olcek);
  const balonlar = (sinif, en, boy, liste) => svg(sinif, en, boy, liste.map(balon).join(''));
  const [koyu, acik] = ARKA_RENK.agaclar[2];

  const kayan =
    balonlar('arka__genis', 1440, 1500, [
      [1010, 210, 1, 'yazi', false], [1290, 330, 1.15, 'agac', true], [1030, 470, 0.9, 'top', true], [1330, 640, 0.95, 'yazi', false],
      [1010, 800, 1.1, 'bank', false], [1300, 960, 1, 'yazi', true], [1040, 1130, 0.95, 'agac', true], [1310, 1290, 1.1, 'top', false],
    ]) +
    balonlar('arka__dar', 390, 1300, [
      [372, 250, 0.62, 'yazi', true], [350, 520, 0.6, 'agac', false], [18, 700, 0.55, 'yazi', false], [362, 860, 0.62, 'bank', true], [368, 1130, 0.6, 'yazi', false],
    ]);

  const sahne = (sinif, en, boy, icerik) => svg(sinif, en, boy, icerik).replace('xMidYMin', 'xMaxYMax');
  const duran =
    sahne('arka__genis', 1440, 900, `
      <path fill="${ARKA_RENK.uzakCim}" d="M0 850C420 800 760 850 1040 790S1340 750 1440 765V900H0Z"/>
      ${yerlestir(agac({ koyu: '#A9BEA8', acik: '#C2D2BF', govde: '#A8AC9A' }), 1290, 850, 1.45)}
      <path fill="${ARKA_RENK.yakinCim}" d="M0 885C400 850 800 880 1080 842S1360 830 1440 838V900H0Z"/>
      ${yerlestir(bank({ renk: '#7F9A84' }), 1110, 862, 1.55)}
      ${yerlestir(oturanFigur({ kim: 'kadin' }), 1066, 862, 1.55)}`) +
    sahne('arka__dar', 390, 844, `
      ${yerlestir(agac({ koyu, acik, govde: ARKA_RENK.govde }), 400, 815, 0.6)}
      <path fill="${ARKA_RENK.yakinCim}" d="M0 815C110 795 230 822 390 796V844H0Z"/>`);
  return { kayan, duran };
}

// Mola rehberi: yukarıdan bakılan çimen. Seksek, piknik örtüsü, top, ip ve ağaçların tepesi.
export function arkaCimen() {
  const tac = ([x, y, r, ton]) => {
    const [koyu, acik] = ARKA_RENK.agaclar[ton];
    const daire = (dx, dy, k, renk) => `<circle cx="${(x + dx * r).toFixed(0)}" cy="${(y + dy * r).toFixed(0)}" r="${(k * r).toFixed(0)}" fill="${renk}"/>`;
    // Kenarı düzensiz, dolu bir taç: çevrede küçük kümeler, içeride açık yaprak öbekleri.
    const cevre = Array.from({ length: 11 }, (_, n) => {
      const aci = (n / 11) * Math.PI * 2 + 0.3;
      const uzak = 0.66 + ((n * 5) % 4) * 0.045;
      return [Math.cos(aci) * uzak, Math.sin(aci) * uzak, 0.27 + ((n * 7) % 3) * 0.035];
    });
    const ic = [[-0.36, -0.42, 0.2], [0.08, -0.5, 0.16], [0.42, -0.2, 0.2], [-0.1, -0.08, 0.24], [-0.52, 0.12, 0.17], [0.28, 0.3, 0.2], [-0.2, 0.46, 0.18], [0.62, 0.16, 0.12]];
    return daire(0.14, 0.18, 0.95, '#D0DCC9') + daire(0, 0, 0.8, koyu) + cevre.map((d) => daire(...d, koyu)).join('') + ic.map((d) => daire(...d, acik)).join('');
  };
  const TEBESIR = '#F4F3EA';
  // Seksek: tek ve çift kareler, tebeşir çizgisi.
  const seksek = (x, y, k, aci) => {
    const kareler = [[0, 0], [0, -1], [-0.5, -2], [0.5, -2], [0, -3], [-0.5, -4], [0.5, -4], [0, -5]];
    return `<g transform="translate(${x} ${y}) rotate(${aci})" fill="none" stroke="${TEBESIR}" stroke-width="${k * 0.08}" stroke-linejoin="round">${kareler
      .map(([kx, ky]) => `<rect x="${(kx - 0.5) * k}" y="${(ky - 1) * k}" width="${k}" height="${k}" rx="${k * 0.06}"/>`).join('')}<path d="M${-k * 0.5} ${-6 * k}A${k * 0.5} ${k * 0.5} 0 0 1 ${k * 0.5} ${-6 * k}"/><circle cx="0" cy="${-2.5 * k + k}" r="${k * 0.16}" fill="${ARKA_RENK.govde}" stroke="none"/></g>`;
  };
  const ortu = (x, y, k, aci) => {
    // Pötikare örtü, iki ucunda püskül, üstünde sepet.
    const b = k / 9;
    const serit = [1, 3, 5, 7].map((i) => `<rect x="${(-k / 2 + i * b).toFixed(1)}" y="${-k / 2}" width="${b.toFixed(1)}" height="${k}"/><rect x="${-k / 2}" y="${(-k / 2 + i * b).toFixed(1)}" width="${k}" height="${b.toFixed(1)}"/>`).join('');
    const puskul = Array.from({ length: 10 }, (_, i) => `M${(-k / 2 + (i * k) / 9).toFixed(1)} ${-k / 2 - b * 0.6}V${k / 2 + b * 0.6}`).join('');
    const sepet = `<g transform="translate(${k * 0.2} ${-k * 0.16}) scale(${k / 200})"><rect x="-34" y="-24" width="68" height="48" rx="14" fill="#D9C6A5"/><path d="M-34-6H34M-34 8H34M-12-24V24M12-24V24" stroke="#E9DCC3" stroke-width="4"/><path d="M0-34V34" stroke="#C9B48F" stroke-width="7" stroke-linecap="round"/></g>`;
    return `<g transform="translate(${x} ${y}) rotate(${aci})"><path d="${puskul}" stroke="#EAD3C2" stroke-width="${(b * 0.16).toFixed(1)}" stroke-linecap="round"/><rect x="${-k / 2}" y="${-k / 2}" width="${k}" height="${k}" rx="4" fill="#F7EEE5"/><g fill="#E6C3AC" opacity="0.5">${serit}</g>${sepet}</g>`;
  };
  const top = (x, y, r) => `<g transform="translate(${x} ${y})"><circle cx="${r * 0.2}" cy="${r * 0.25}" r="${r}" fill="#D0DCC9"/><circle r="${r}" fill="#EBCDB9"/><path d="M${-r} 0Q0 ${-r * 0.6} ${r} 0M0 ${-r}Q${r * 0.6} 0 0 ${r}" fill="none" stroke="#F7EBE1" stroke-width="${r * 0.16}"/></g>`;
  const ip = (x, y, k, aci) => `<g transform="translate(${x} ${y}) rotate(${aci}) scale(${k})" fill="none" stroke-linecap="round"><path d="M-70 0C-40-70-10 60 20-10S80-40 74 40" stroke="${TEBESIR}" stroke-width="6"/><path d="M-70 0l-10 24M74 40l6 24" stroke="#DDBBA4" stroke-width="11"/></g>`;
  const taslar = (liste, r) => liste.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${r * (1 + (i % 3) * 0.08)}" ry="${(r * 0.8).toFixed(0)}" transform="rotate(${(i * 37) % 60} ${x} ${y})" fill="#E9E6DA"/>`).join('');
  const cizim = (sinif, en, boy, ic) => svg(sinif, en, boy, `<rect width="${en}" height="${boy}" fill="${ARKA_RENK.uzakCim}"/>${ic}`);
  return (
    cizim('arka__genis', 1440, 2070,
      `<ellipse cx="1050" cy="420" rx="520" ry="260" fill="#DAE4D3"/><ellipse cx="330" cy="1250" rx="560" ry="300" fill="#DAE4D3"/>` +
      taslar([[640, 40], [690, 130], [712, 230], [700, 335], [655, 430], [610, 525], [596, 630], [625, 735], [685, 825], [745, 915], [780, 1015], [772, 1120], [728, 1215], [680, 1310], [662, 1415], [690, 1520], [740, 1610], [772, 1710], [760, 1815], [712, 1905], [676, 2000]], 34) +
      seksek(1040, 640, 74, 12) + ortu(255, 720, 190, -14) + top(415, 640, 30) + ip(1130, 960, 1.4, -18) +
      seksek(330, 1700, 74, -14) + ortu(1165, 1420, 200, 18) + top(1000, 1560, 32) + ip(420, 1130, 1.2, 24) + top(940, 1900, 28) +
      [[0, 330, 150, 1], [1440, 90, 170, 1], [1450, 900, 160, 2], [-10, 1060, 150, 2], [1440, 1760, 180, 3], [10, 1960, 170, 3]].map(tac).join('')) +
    cizim('arka__dar', 390, 1940,
      `<ellipse cx="300" cy="520" rx="260" ry="180" fill="#DAE4D3"/><ellipse cx="80" cy="1300" rx="260" ry="190" fill="#DAE4D3"/>` +
      seksek(300, 640, 38, 10) + ortu(70, 790, 100, -14) + top(150, 740, 15) + ip(290, 960, 0.75, -18) +
      seksek(90, 1450, 38, -12) + ortu(320, 1330, 104, 18) + top(240, 1400, 15) + ip(300, 1640, 0.75, 20) + top(120, 1780, 15) +
      [[-8, 260, 62, 1], [400, 130, 68, 1], [402, 800, 64, 2], [-10, 1080, 64, 2], [400, 1520, 70, 3], [-6, 1700, 68, 3]].map(tac).join(''))
  );
}
