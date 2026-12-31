// "Hikâyeni paylaş" formu: isim ve iletişim istemez. Gönderene, hikâyesini sonradan
// geri çekebilmesi için rastgele bir kod gösterilir; kod hikâyeyle birlikte gönderilir.
// Fotoğraf tarayıcıda küçültülüp yeniden kaydedilir; konum gibi gizli bilgiler böylece dosyadan çıkar.
import { formAyarlari } from './anket.js';
import { veriyiYukle, kacis } from './ilce.js';
import { hikayeSatiri } from './hikaye-satiri.js';
import './arka-plan.js';

const EN_UZUN_KENAR = 1600;
const EN_BUYUK_DOSYA = 20 * 1024 * 1024;

const formEl = document.querySelector('[data-hikaye-formu]');
if (formEl) kur();

function kur() {
  const { formlar, eposta } = formAyarlari();
  const adres = formlar.hikaye?.gonderimAdresi;
  document.querySelector('[data-deneme-uyarisi]').hidden = Boolean(adres);

  mahalleSecimi();
  const fotograf = fotografSecimi();

  // 18 yaşından küçükse veli bilgisi sorulur ve zorunludur.
  const veliAlani = document.querySelector('[data-veli-alani]');
  const veliKutusu = veliAlani.querySelector('input');
  const kucukMu = () => formEl.elements.yas.value === '18 yaşından küçük';
  formEl.addEventListener('change', () => {
    veliAlani.hidden = !kucukMu();
    veliKutusu.required = kucukMu();
    if (!kucukMu()) veliKutusu.checked = false;
  });

  const metin = formEl.elements.deneyim;
  const sayac = document.querySelector('[data-sayac]');
  const sayi = new Intl.NumberFormat('tr-TR');
  metin.addEventListener('input', () => {
    sayac.textContent = `${sayi.format(metin.value.length)} / ${sayi.format(metin.maxLength)}`;
  });

  const hata = document.querySelector('[data-form-hata]');
  formEl.addEventListener('submit', async (olay) => {
    olay.preventDefault();
    hata.hidden = true;
    if (!formEl.reportValidity()) return;

    const dugme = formEl.querySelector('[type="submit"]');
    dugme.disabled = true;
    const kod = kodUret();
    const hikaye = {
      ilce: formEl.elements.ilce.value,
      mahalle: formEl.elements.mahalle.value,
      yas: formEl.elements.yas.value,
      veliBilgisi: veliKutusu.checked ? veliKutusu.value : '',
      deneyim: metin.value.trim(),
      yayinIzni: formEl.elements.yayinIzni.value,
      kod,
    };
    try {
      if (adres) await gonder(adres, { ...hikaye, foto: await fotograf.metin() });
    } catch {
      dugme.disabled = false;
      hata.textContent = 'Hikâyen gönderilemedi. Bağlantını kontrol edip yeniden dene.';
      hata.hidden = false;
      return;
    }

    document.querySelector('[data-hikaye-alani]').hidden = true;
    document.querySelector('[data-kod]').textContent = kod;
    document.querySelector('[data-tesekkur-deneme]').hidden = Boolean(adres);
    document.querySelector('[data-geri-cekme]').textContent = eposta
      ? `Geri çekmek için kodu ${eposta} adresine yazman yeterli.`
      : 'Geri çekmek için yazacağın adres yakında burada olacak.';
    if (hikaye.yayinIzni === 'İsimsiz yayımlanabilir') {
      document.querySelector('[data-onizleme-alani]').hidden = false;
      document.querySelector('[data-onizleme]').innerHTML = hikayeSatiri(
        { alinti: hikaye.deneyim, ilce: hikaye.ilce === 'Başka bir ilçe' ? 'İzmir' : hikaye.ilce, mahalle: hikaye.mahalle, foto: fotograf.adres() },
        { etiket: 'div' },
      );
    }
    const tesekkur = document.querySelector('[data-tesekkur]');
    tesekkur.hidden = false;
    tesekkur.querySelector('[data-tesekkur-baslik]').focus();
  });
}

// Alıcı: araclar/hikaye-alici.gs. Düz metin olarak gider; yanıt okunur, sorun varsa ziyaretçi öğrenir.
async function gonder(adres, veri) {
  const yanit = await fetch(adres, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(veri) });
  if (!yanit.ok || !(await yanit.json()).tamam) throw new Error('gönderilemedi');
}

// İlçe seçilince o ilçenin mahalleleri gelir. Mahalle seçmek zorunlu değildir.
async function mahalleSecimi() {
  const { ilce, mahalle } = formEl.elements;
  const alan = document.querySelector('[data-mahalle-alani]');
  let adlar = {};
  const doldur = () => {
    const liste = adlar[ilce.value];
    alan.hidden = !liste;
    mahalle.innerHTML = `<option value="">Belirtmek istemiyorum</option>${(liste || []).map((ad) => `<option>${kacis(ad)}</option>`).join('')}`;
  };
  ilce.addEventListener('change', doldur);
  adlar = await veriyiYukle(formEl.dataset.mahalleler).catch(() => ({}));
  // Haritadaki "Burayı anlat" düğmesinden gelindiyse yer seçili açılır: #ilçe/mahalle
  let gelen = [];
  try {
    gelen = location.hash.slice(1).split('/').map(decodeURIComponent);
  } catch {
    // Bozuk adres: form boş açılır.
  }
  const secili = adlar[gelen[0]] && !ilce.value;
  if (secili) ilce.value = gelen[0];
  const onceki = mahalle.value;
  doldur();
  if (secili && adlar[gelen[0]].includes(gelen[1])) mahalle.value = gelen[1];
  else if (onceki) mahalle.value = onceki;
}

function fotografSecimi() {
  const girdi = formEl.elements.foto;
  const onizleme = document.querySelector('[data-foto-onizleme]');
  const izinAlani = document.querySelector('[data-foto-izni]');
  const izin = izinAlani.querySelector('input');
  const hata = document.querySelector('[data-foto-hata]');
  let dosya = null;
  let adres = '';
  let sira = 0;

  const goster = (yeni) => {
    if (adres) URL.revokeObjectURL(adres);
    dosya = yeni;
    adres = yeni ? URL.createObjectURL(yeni) : '';
    onizleme.hidden = !yeni;
    if (yeni) onizleme.querySelector('img').src = adres;
    izinAlani.hidden = !yeni;
    izin.required = Boolean(yeni);
    izin.checked = false;
  };

  girdi.addEventListener('change', async () => {
    const secilen = girdi.files[0];
    const bu = ++sira;
    hata.hidden = true;
    if (!secilen) return;
    try {
      if (secilen.size > EN_BUYUK_DOSYA) throw new Error('Bu dosya çok büyük. En fazla 20 MB olabilir.');
      const hazir = await kucult(secilen);
      if (bu === sira) goster(hazir);
    } catch (e) {
      if (bu !== sira) return;
      goster(null);
      girdi.value = '';
      hata.textContent = e.message;
      hata.hidden = false;
    }
  });
  document.querySelector('[data-foto-kaldir]').addEventListener('click', () => {
    sira += 1;
    goster(null);
    girdi.value = '';
    girdi.focus();
  });

  return {
    adres: () => adres,
    metin: () =>
      dosya
        ? new Promise((tamam, olmadi) => {
            const okuyucu = new FileReader();
            okuyucu.onload = () => tamam(okuyucu.result);
            okuyucu.onerror = olmadi;
            okuyucu.readAsDataURL(dosya);
          })
        : '',
  };
}

async function kucult(dosya) {
  let resim;
  try {
    resim = await createImageBitmap(dosya, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Bu dosyayı açamadık. JPG ya da PNG bir fotoğraf dene.');
  }
  const oran = Math.min(1, EN_UZUN_KENAR / Math.max(resim.width, resim.height));
  const tuval = document.createElement('canvas');
  tuval.width = Math.round(resim.width * oran);
  tuval.height = Math.round(resim.height * oran);
  const c = tuval.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, tuval.width, tuval.height);
  c.drawImage(resim, 0, 0, tuval.width, tuval.height);
  resim.close();
  const sonuc = await new Promise((tamam) => tuval.toBlob(tamam, 'image/jpeg', 0.82));
  if (!sonuc) throw new Error('Fotoğrafı hazırlayamadık. Başka bir fotoğraf dene.');
  return sonuc;
}

// Karıştırılabilen harfler (0/O, 1/I/L) yok.
function kodUret() {
  const harfler = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const rastgele = crypto.getRandomValues(new Uint8Array(8));
  const kod = [...rastgele].map((b) => harfler[b % harfler.length]).join('');
  return `${kod.slice(0, 4)}-${kod.slice(4)}`;
}
