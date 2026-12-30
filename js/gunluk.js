// "Neler oldu?": kampanyanın haftalık günlüğü. Takvim ve girdiler veri/gunluk.json içinde.
// Haftalar üç evreye göre gruplanır; her haftaya bir girdi eklenir.
import { veriyiYukle, kacis } from './ilce.js';

const bolum = document.querySelector('[data-gunluk]');
if (bolum) kur();

const GUN = 24 * 60 * 60 * 1000;
const tarihe = (metin) => new Date(`${metin}T00:00:00`);
const gunAy = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
const tamTarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

async function kur() {
  const liste = bolum.querySelector('[data-gunluk-listesi]');
  let veri;
  try {
    veri = await veriyiYukle(bolum.dataset.gunluk);
  } catch {
    liste.innerHTML = '<p>Günlük yüklenemedi. Sayfayı yenilemeyi dene.</p>';
    return;
  }

  const baslangic = tarihe(veri.baslangic);
  const bitis = tarihe(veri.bitis);
  const bugun = new Date();
  if (bugun < baslangic) {
    bolum.querySelector('[data-gunluk-giris]').textContent = `Kampanya ${tamTarih.format(baslangic)} tarihinde başlıyor. İlk haftanın notu o hafta burada olacak.`;
  }

  const haftalar = Array.from({ length: veri.haftaSayisi }, (_, i) => {
    const ilkGun = new Date(baslangic.getTime() + i * 7 * GUN);
    const sonGun = new Date(Math.min(ilkGun.getTime() + 6 * GUN, bitis.getTime()));
    return { no: i + 1, ilkGun, sonGun, girdi: veri.girdiler.find((g) => g.hafta === i + 1) };
  });

  liste.innerHTML = veri.evreler
    .map((evre) => {
      const evreBasi = tarihe(evre.baslangic);
      const evreSonu = tarihe(evre.bitis);
      const evreHaftalari = haftalar.filter((h) => h.ilkGun >= evreBasi && h.ilkGun <= evreSonu);
      return `<section class="evre" aria-label="${kacis(evre.ad)} evresi">
        <h2>${kacis(evre.ad)} <span class="evre__tarih">${gunAy.format(evreBasi)} – ${gunAy.format(evreSonu)}</span></h2>
        <ol class="haftalar">${evreHaftalari.map((h) => haftaHtml(h, bugun)).join('')}</ol>
      </section>`;
    })
    .join('');
}

function haftaHtml(hafta, bugun) {
  const { no, ilkGun, sonGun, girdi } = hafta;
  const simdi = bugun >= ilkGun && bugun < new Date(sonGun.getTime() + GUN);
  const gecti = bugun >= new Date(sonGun.getTime() + GUN);
  let icerik = '';
  if (girdi) {
    icerik = `
      ${girdi.ornek ? '<p class="rozet">Örnek girdi</p>' : ''}
      <p>${kacis(girdi.metin)}</p>
      ${girdi.video ? `<p><a class="baglanti" href="${kacis(girdi.video)}" rel="noopener">Haftanın videosunu izle</a></p>` : ''}`;
  } else if (gecti) {
    icerik = '<p class="hafta__bos">Bu haftanın notu eklenmedi.</p>';
  }
  return `<li class="kart hafta${simdi ? ' hafta--simdi' : ''}${girdi ? '' : ' hafta--bos'}" value="${no}">
    <h3>${no}. hafta <span class="hafta__tarih">${gunAy.format(ilkGun)} – ${gunAy.format(sonGun)}</span>${simdi ? ' <span class="rozet">Bu hafta</span>' : ''}</h3>
    ${icerik}
  </li>`;
}
