// Ana sayfa: bir dakikalık mola sayacı (6. bölüm), bölümlerin belirmesi.
import './arka-plan.js';

molaSayaci();
belirme();

function molaSayaci() {
  const dugme = document.querySelector('[data-mola-dugme]');
  const sayac = document.querySelector('[data-mola-sayac]');
  const duyuru = document.querySelector('[data-mola-duyuru]');
  if (!dugme || !sayac || !duyuru) return;

  const SURE = 60;
  // Nefes ritmi hareket.css içindeki çemberle aynı: 10 saniyelik tur, ilk 4 saniyesi nefes alma.
  const TUR = 10;
  const ALMA = 4;
  const bolum = dugme.closest('.mola');
  const ilkMetin = dugme.textContent;
  let zamanlayici = null;

  const bitir = (mesaj) => {
    clearInterval(zamanlayici);
    zamanlayici = null;
    bolum.classList.remove('mola--calisiyor');
    dugme.textContent = ilkMetin;
    sayac.textContent = mesaj;
    duyuru.textContent = mesaj;
  };

  dugme.addEventListener('click', () => {
    if (zamanlayici) {
      bitir('');
      return;
    }
    // Bitiş anına göre sayar; sekme arka plana geçse de süre şaşmaz.
    const bitis = Date.now() + SURE * 1000;
    dugme.textContent = 'Durdur';
    sayac.textContent = `Nefes al · ${SURE} saniye`;
    bolum.classList.add('mola--calisiyor');
    duyuru.textContent = 'Bir dakika başladı.';
    zamanlayici = setInterval(() => {
      const kalan = Math.ceil((bitis - Date.now()) / 1000);
      if (kalan <= 0) bitir('Bir dakika doldu.');
      else {
        const gecen = SURE - (bitis - Date.now()) / 1000;
        sayac.textContent = `${gecen % TUR < ALMA ? 'Nefes al' : 'Nefes ver'} · ${kalan} saniye`;
      }
    }, 250);
  });
}

// Bölümler kaydırırken yumuşakça belirir. Hareketi azaltmayı seçenlerde hiç devreye girmez;
// betik çalışmazsa da içerik görünür kalır, çünkü gizleyen sınıfı burası ekler.
function belirme() {
  const ogeler = document.querySelectorAll('[data-belir]');
  if (!ogeler.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gozlemci = new IntersectionObserver(
    (kayitlar) => {
      for (const kayit of kayitlar) {
        if (!kayit.isIntersecting) continue;
        kayit.target.classList.add('gorundu');
        gozlemci.unobserve(kayit.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  document.documentElement.classList.add('belirme');
  for (const oge of ogeler) gozlemci.observe(oge);
}
