// Hikâyeler sayfası. Üç kaynak: Google tablosunda "onay" kutusu işaretlenen hikâyeler,
// elle eklenenler ve temsilî olanlar (veri/hikayeler.json). Gerçek hikâye geldikçe temsilîler azalır.
import { veriyiYukle } from './ilce.js';
import { formAyarlari } from './anket.js';
import { hikayeSatiri } from './hikaye-satiri.js';
import './arka-plan.js';

const bolum = document.querySelector('[data-hikayeler]');
if (bolum) kur();

const EN_AZ_HIKAYE = 5;

async function kur() {
  const adres = formAyarlari().formlar.hikaye?.gonderimAdresi;
  let gorunen = '[]';
  let yenileniyor = false;
  const dosya = veriyiYukle(bolum.dataset.hikayeler).then((v) => v.hikayeler || []).catch(() => []);

  // Onaylı hikâyeleri alır; liste değişmediyse sayfaya dokunmaz.
  async function yenile() {
    if (!adres || yenileniyor) return;
    yenileniyor = true;
    try {
      const gelenler = (await oku(`${adres}?liste=1`)).hikayeler || [];
      if (JSON.stringify(gelenler) === gorunen) return;
      gorunen = JSON.stringify(gelenler);
      goster([...gelenler, ...(await dosya)]);
      await fotograflar(adres);
    } catch {
      // Google'a ulaşılamazsa sayfadaki hikâyeler olduğu gibi kalır.
    } finally {
      yenileniyor = false;
    }
  }

  const ilk = yenile();
  dosya.then((yerel) => {
    if (gorunen === '[]') goster(yerel);
  });
  await ilk;
  // Tablodan ya da başka bir sekmeden dönünce liste tazelenir.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) yenile();
  });
  window.addEventListener('focus', yenile);
}

async function fotograflar(adres) {
  for (const kutu of bolum.querySelectorAll('[data-foto-kimligi]')) {
    const { foto } = await oku(`${adres}?foto=${encodeURIComponent(kutu.dataset.fotoKimligi)}`).catch(() => ({}));
    if (!/^data:image\//.test(foto || '')) {
      kutu.remove();
      continue;
    }
    const resim = new Image();
    resim.alt = 'Hikâyeyi anlatanın eklediği fotoğraf.';
    resim.src = foto;
    kutu.replaceChildren(resim);
  }
}

function goster(hikayeler) {
  const gercek = hikayeler.filter((h) => !h.temsili);
  const temsili = hikayeler.filter((h) => h.temsili).slice(0, Math.max(0, EN_AZ_HIKAYE - gercek.length));
  const kok = bolum.dataset.kok;
  bolum.querySelector('[data-hikaye-listesi]').innerHTML = `<ul class="hikaye-listesi">${[...gercek, ...temsili].map((h) => hikayeSatiri(h, { kok })).join('')}</ul>`;
}

async function oku(adres) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error('okunamadı');
  return yanit.json();
}
