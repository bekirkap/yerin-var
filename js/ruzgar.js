// Arka planda hafif rüzgâr: usulca süzülen yapraklar.
//
// Kurallar (Web Sitesi Kararları.md, bölüm 14.9):
// - Seyrek, yavaş, soluk; içeriğin arkasında.
// - Yalnızca data-ruzgar taşıyan bölümlerde: "belirgin" ya da "seyrek".
//   Veri bölümlerinde ve formlarda yok.
// - "Hareketi durdur" düğmesi; tercih bu cihazda hatırlanır.
// - Hareketi azaltmayı seçmiş cihazlarda hiç başlamaz.
// - Sekme arka plandayken ve bölüm ekranda değilken durur.
// - Hiçbir şey ses çıkarmaz.
import { yaprak, cinarYapragi, RENK } from './parcalar.js';

const SEVIYE = {
  belirgin: { enCok: 6, bekleme: [1500, 4000] },
  seyrek: { enCok: 2, bekleme: [6000, 12000] },
};
const ANAHTAR = 'ruzgar';
const azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
const arasi = (enAz, enCok) => enAz + Math.random() * (enCok - enAz);

const bolumler = [...document.querySelectorAll('[data-ruzgar]')].filter((b) => SEVIYE[b.dataset.ruzgar]);
let katmanlar = [];
let dugme = null;

function tercih() {
  try {
    return localStorage.getItem(ANAHTAR);
  } catch {
    return null;
  }
}
function tercihiYaz(deger) {
  try {
    if (deger) localStorage.setItem(ANAHTAR, deger);
    else localStorage.removeItem(ANAHTAR);
  } catch {
    // Saklanamıyorsa tercih yalnızca bu sayfa için geçerli olur.
  }
}

let durdu = tercih() === 'durdu';

function yaprakEkle(katman, ortadanBasla = false) {
  const koyuZemin = katman.bolum.classList.contains('bant--cinar');
  const sure = arasi(15, 20);
  const yol = document.createElement('span');
  yol.className = 'yaprak-yol';
  yol.style.setProperty('--y', `${arasi(4, 78).toFixed(1)}%`);
  yol.style.setProperty('--sure', `${sure.toFixed(1)}s`);
  yol.style.setProperty('--dusus', `${arasi(20, 110).toFixed(0)}px`);
  // İlk yapraklar yolun ortasından başlar; sayfa açıldığında gök boş görünmesin.
  if (ortadanBasla) yol.style.animationDelay = `-${arasi(2, sure * 0.6).toFixed(1)}s`;

  const renk = koyuZemin || Math.random() < 0.6 ? RENK.golge : RENK.cinar;
  const salinim = document.createElement('span');
  salinim.className = 'yaprak-salinim';
  salinim.style.setProperty('--boy', `${arasi(22, 38).toFixed(0)}px`);
  salinim.style.setProperty('--salinim', `${arasi(3.2, 5.5).toFixed(1)}s`);
  salinim.style.setProperty('--aci', `${arasi(0, 360).toFixed(0)}deg`);
  // Çoğu çınar yaprağı, arada sade yaprak.
  salinim.innerHTML =
    Math.random() < 0.65
      ? `<svg viewBox="-30 -8 60 62" focusable="false">${cinarYapragi({ renk })}</svg>`
      : `<svg viewBox="-20 -42 42 44" focusable="false">${yaprak({ renk, damar: renk })}</svg>`;
  yol.append(salinim);

  yol.addEventListener('animationend', (olay) => {
    if (olay.target !== yol) return;
    yol.remove();
    katman.sayi -= 1;
    sirayaKoy(katman);
  });
  katman.el.append(yol);
  katman.sayi += 1;
}

function sirayaKoy(katman) {
  clearTimeout(katman.zamanlayici);
  if (!katman.calisiyor) return;
  const { enCok, bekleme } = SEVIYE[katman.bolum.dataset.ruzgar];
  if (katman.sayi >= enCok) return;
  katman.zamanlayici = setTimeout(() => {
    if (!katman.calisiyor) return;
    yaprakEkle(katman);
    sirayaKoy(katman);
  }, arasi(...bekleme));
}

function durumuGuncelle(katman) {
  const calissin = !durdu && katman.gorunur && !document.hidden;
  if (calissin === katman.calisiyor) return;
  katman.calisiyor = calissin;
  katman.el.classList.toggle('ruzgar-katman--bekliyor', !calissin);
  if (calissin) {
    if (!katman.basladi) {
      katman.basladi = true;
      const ilk = katman.bolum.dataset.ruzgar === 'belirgin' ? 3 : 1;
      for (let i = 0; i < ilk; i++) yaprakEkle(katman, true);
    }
    sirayaKoy(katman);
  } else {
    clearTimeout(katman.zamanlayici);
  }
}

const gozlemci = new IntersectionObserver((kayitlar) => {
  for (const kayit of kayitlar) {
    const katman = katmanlar.find((k) => k.bolum === kayit.target);
    if (!katman) continue;
    katman.gorunur = kayit.isIntersecting;
    durumuGuncelle(katman);
  }
});

function baslat() {
  if (katmanlar.length) return;
  katmanlar = bolumler.map((bolum) => {
    const el = document.createElement('div');
    el.className = 'ruzgar-katman';
    el.setAttribute('aria-hidden', 'true');
    bolum.prepend(el);
    return { bolum, el, sayi: 0, gorunur: false, calisiyor: false, basladi: false, zamanlayici: null };
  });
  for (const katman of katmanlar) gozlemci.observe(katman.bolum);
}

function durdur() {
  for (const katman of katmanlar) {
    clearTimeout(katman.zamanlayici);
    gozlemci.unobserve(katman.bolum);
    katman.el.remove();
  }
  katmanlar = [];
}

function uygula() {
  // Ağacın salınımı gibi diğer arka plan hareketleri bu sınıfa bakar (hareket.css).
  document.documentElement.classList.toggle('ruzgar-durdu', durdu || azalt.matches);
  document.documentElement.classList.toggle('ruzgar-var', !azalt.matches);
  if (dugme) {
    dugme.hidden = azalt.matches;
    dugme.querySelector('span').textContent = durdu ? 'Hareketi başlat' : 'Hareketi durdur';
  }
  if (durdu || azalt.matches) durdur();
  else baslat();
}

function dugmeyiKur() {
  dugme = document.createElement('button');
  dugme.type = 'button';
  dugme.className = 'ruzgar-dugme';
  dugme.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 9h10a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h7"/></svg><span></span>';
  dugme.addEventListener('click', () => {
    durdu = !durdu;
    tercihiYaz(durdu ? 'durdu' : null);
    uygula();
  });
  // Klavyeyle gezenler düğmeye içerikten önce ulaşsın.
  const icerik = document.getElementById('icerik');
  icerik.parentNode.insertBefore(dugme, icerik);
  // Haritanın paneli ekranın altına kadar iner: harita oradayken düğme gizli, çizimlere inince görünür.
  const harita = document.querySelector('[data-ruzgar-dugme]');
  if (harita) {
    dugme.classList.add('ruzgar-dugme--gizli');
    new IntersectionObserver(([k]) => dugme.classList.toggle('ruzgar-dugme--gizli', k.isIntersecting), { rootMargin: '-85% 0px 0px 0px' }).observe(harita);
  }
}

// Yaprak uçmayan ama çizimleri rüzgârda salınan sayfalar data-ruzgar-dugme taşır (Harita);
// arka planı kayan sayfalar data-arka (ana sayfa, Hikâyeler).
if (bolumler.length || document.querySelector('[data-ruzgar-dugme], [data-arka]')) {
  dugmeyiKur();
  uygula();
  azalt.addEventListener('change', uygula);
  document.addEventListener('visibilitychange', () => katmanlar.forEach(durumuGuncelle));
}
