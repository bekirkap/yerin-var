// Ayrıntı bölümünün arka planı: seçilen yerin durumuna göre park, karışık ya da beton. Yalnızca metin (SVG) üretir.
//
// park: dört kişinin hepsine yer yetiyor. karisik: bir kısmına yetiyor. beton: hiçbirine yetmiyor.
// Renkler bilerek soluk: üstündeki yazı her yerde okunur kalmalı. Süs; ekran okuyucudan gizli.
import { yerlestir, agac, blok, cali, bank } from './parcalar.js';
import { KISILER, yeter } from './harita-sahne.js';

export function zeminDurumu(yer) {
  if (yer.durum === 'dis') return ''; // taranmadı: durumunu bilmiyoruz
  const yeten = KISILER.filter((k) => yeter(k, yer.kb)).length;
  return yeten === KISILER.length ? 'park' : yeten ? 'karisik' : 'beton';
}

const Z = 800; // yerin çizgisi
const YESIL = { koyu: '#C3DAB7', acik: '#D5E6CC', govde: '#B9C9AC' };
const SOLUK = { koyu: '#CBD8BF', acik: '#DAE3D0', govde: '#C2C9B6' };
const agaclar = (liste, r) => liste.map(([x, y, o]) => yerlestir(agac(r), x, y, o)).join('');
const calilar = (liste, r) => liste.map(([x, y, o]) => yerlestir(cali({ renk: r.acik, koyu: r.koyu }), x, y, o)).join('');
const bloklar = (liste, renk, pencere) => liste.map(([x, g, y]) => yerlestir(blok({ genislik: g, yukseklik: y, renk, pencere, pencereGorunurluk: 1 }), x, Z)).join('');

const SAHNE = {
  park: () => `
    <path fill="#DFEDD6" d="M0 640C260 540 480 560 760 620C1040 680 1300 540 1600 610V900H0Z"/>
    ${agaclar([[330, 690, 0.7], [560, 670, 0.6], [1010, 690, 0.66], [1290, 660, 0.62]], { koyu: '#D0E3C6', acik: '#DDEBD5', govde: '#C6D6BB' })}
    <path fill="#CFE2C4" d="M0 ${Z - 40}C400 ${Z - 80} 1100 ${Z - 10} 1600 ${Z - 50}V900H0Z"/>
    <path fill="#E9E6D6" d="M640 900C700 860 900 850 880 815C860 785 760 780 770 762L800 763C800 780 930 785 945 818C960 855 860 870 850 900Z"/>
    ${agaclar([[120, 800, 1.5], [420, 830, 1.05], [1180, 830, 1.1], [1490, 800, 1.55]], YESIL)}
    ${yerlestir(bank({ renk: '#A9BE9B' }), 640, 830, 1.1)}${yerlestir(bank({ renk: '#A9BE9B' }), 985, 838, 1.1)}
    ${calilar([[250, 850, 1.3], [560, 860, 0.9], [1060, 868, 1], [1340, 850, 1.4]], YESIL)}`,
  karisik: () => `
    ${bloklar([[70, 150, 330], [260, 130, 430], [610, 140, 300], [800, 120, 380], [990, 140, 290], [1330, 130, 420], [1530, 150, 340]], '#DAD8CE', '#E8E6DC')}
    <rect fill="#D9DECB" y="${Z - 10}" width="1600" height="120"/>
    ${agaclar([[160, 820, 0.95], [700, 830, 0.7], [1150, 825, 0.85]], SOLUK)}
    ${yerlestir(bank({ renk: '#B4BAA6' }), 880, 838, 1)}${calilar([[420, 840, 0.9], [1440, 840, 1]], SOLUK)}`,
  beton: () => `
    ${bloklar([[40, 170, 430], [230, 150, 610], [410, 160, 500], [590, 150, 680], [770, 160, 560], [950, 150, 640], [1130, 160, 480], [1310, 150, 630], [1500, 180, 520]], '#D3D0C8', '#DDDAD3')}
    ${bloklar([[130, 150, 270], [330, 130, 350], [520, 150, 240], [700, 130, 330], [880, 150, 280], [1070, 140, 370], [1250, 140, 250], [1430, 150, 340]], '#C8C5BD', '#D6D3CB')}
    <rect fill="#BFBCB4" y="${Z - 6}" width="1600" height="110"/>
    <path fill="none" stroke="#CFCCC4" stroke-width="4" d="M0 ${Z + 34}H1600M160 ${Z - 6}L60 900M420 ${Z - 6}L370 900M680 ${Z - 6}L665 900M940 ${Z - 6}L955 900M1200 ${Z - 6}L1250 900M1460 ${Z - 6}L1560 900"/>`,
};

export const zeminSahnesi = (durum) =>
  durum ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" focusable="false">${SAHNE[durum]()}</svg>` : '';
