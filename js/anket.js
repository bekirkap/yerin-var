// Site içi kısa anket: üç çoktan seçmeli soru, gönderim, özetin okunması ve eşik kuralı.
//
// Kurallar (Web Sitesi Kararları.md, bölüm 14.6):
// - Serbest metin yok; isim ve iletişim bilgisi yok.
// - Sonuç "yanıt veren N ziyaretçi" diye sunulur; temsili istatistik gibi değil.
// - İlçede eşik (30 yanıt) dolmadıysa merkez ilçelerin geneli gösterilir.
// - Site yalnızca ilçe toplamlarını içeren özet dosyasını okur; tek tek yanıtlar siteye girmez.
import { sayi, kacis } from './ilce.js';

// Form adresleri sayfaya üretim sırasında yazılır (ayarlar.json).
export function formAyarlari() {
  try {
    return JSON.parse(document.querySelector('[data-form-ayarlari]').textContent);
  } catch {
    return { formlar: {}, eposta: '' };
  }
}

// Yanıtı Google Forms'a gönderir. Form adresi boşsa DENEME KİPİDİR: hiçbir şey gönderilmez.
// Not: yanıtın ulaşıp ulaşmadığı tarayıcıdan görülemez; bu yüzden her formda
// "doğrudan Google Forms'ta doldur" bağlantısı da bulunur.
export async function formuGonder(form, degerler) {
  if (!form || !form.gonderimAdresi) return 'deneme';
  const govde = new URLSearchParams();
  for (const [alan, deger] of Object.entries(degerler)) {
    const ad = form.alanlar && form.alanlar[alan];
    if (ad && deger != null && deger !== '') govde.append(ad, deger);
  }
  try {
    await fetch(form.gonderimAdresi, { method: 'POST', mode: 'no-cors', body: govde });
    return 'gonderildi';
  } catch {
    return 'hata';
  }
}

// --- Anket adımı ---------------------------------------------------------------

const ANAHTAR = 'anket';
let buAcilista = false; // bu sayfa açıkken yanıtlandı ya da geçildi

// Aynı kişi aynı soruları tekrar tekrar görmesin. Kayıt yalnızca "yanıtladı" bilgisidir.
export function anketSorulsunMu() {
  if (buAcilista) return false;
  try {
    return localStorage.getItem(ANAHTAR) !== 'yanitlandi';
  } catch {
    return true;
  }
}

export function anketAdimi({ yazi, ilce, anket, form, devam }) {
  const deneme = !form || !form.gonderimAdresi;
  yazi.innerHTML = `
    <p class="etiket">${kacis(ilce.ad)}</p>
    <form class="anket" data-anket novalidate>
      <h3 class="tahmin__soru">Bu ilçede mi yaşıyorsun? Üç kısa soru.</h3>
      <p class="kucuk-not">Yanıtların isimsizdir; sitede yalnızca ilçe toplamı olarak görünür.</p>
      ${deneme ? '<p class="uyari">Deneme: anket henüz bağlanmadı; yanıtın kaydedilmiyor.</p>' : ''}
      ${anket.sorular
        .map(
          (soru) => `<fieldset class="anket__soru">
            <legend>${kacis(soru.soru)}</legend>
            <div class="ilceler__liste">
              ${soru.secenekler
                .map((s) => `<label class="ilce"><input type="radio" name="${kacis(soru.kisaAd)}" value="${kacis(s.ad)}"><span>${kacis(s.ad)}</span></label>`)
                .join('')}
            </div>
          </fieldset>`,
        )
        .join('')}
      <p class="form-hata" role="alert" hidden>En az bir soruyu yanıtla ya da soruları geç.</p>
      <div class="dugmeler">
        <button class="dugme dugme--cinar" type="submit">Yanıtla ve devam et</button>
        <button class="baglanti dugme-sade" type="button" data-gec>Bu soruları geç</button>
      </div>
      ${!deneme && form.dogrudanAdres ? `<p class="kucuk-not">Gönderemezsen <a href="${kacis(form.dogrudanAdres)}" rel="noopener">anketi doğrudan Google Forms'ta doldurabilirsin</a>.</p>` : ''}
    </form>`;

  const formEl = yazi.querySelector('[data-anket]');
  const hata = formEl.querySelector('.form-hata');

  formEl.querySelector('[data-gec]').addEventListener('click', () => {
    buAcilista = true;
    devam();
  });

  formEl.addEventListener('submit', async (olay) => {
    olay.preventDefault();
    const degerler = { ilce: ilce.ad };
    let yanitli = 0;
    for (const soru of anket.sorular) {
      const secili = formEl.querySelector(`input[name="${CSS.escape(soru.kisaAd)}"]:checked`);
      if (secili) {
        degerler[soru.kisaAd] = secili.value;
        yanitli += 1;
      }
    }
    if (!yanitli) {
      hata.hidden = false;
      return;
    }
    formEl.querySelector('[type="submit"]').disabled = true;
    const sonuc = await formuGonder(form, degerler);
    buAcilista = true;
    if (sonuc === 'gonderildi') {
      try {
        localStorage.setItem(ANAHTAR, 'yanitlandi');
      } catch {
        // Saklanamıyorsa anket bir sonraki ziyarette yeniden sorulur.
      }
    }
    devam();
  });
}

// --- Özet ve eşik kuralı -----------------------------------------------------------

function topla(ozet, sorular) {
  const genel = { yanit: 0 };
  for (const ilceOzeti of Object.values(ozet.ilceler)) {
    genel.yanit += ilceOzeti.yanit || 0;
    for (const soru of sorular) {
      genel[soru.kisaAd] ??= {};
      for (const [secenek, adet] of Object.entries(ilceOzeti[soru.kisaAd] || {})) {
        genel[soru.kisaAd][secenek] = (genel[soru.kisaAd][secenek] || 0) + adet;
      }
    }
  }
  return genel;
}

// kapsam: 'ilce' (eşik doldu), 'genel' (ilçe dolmadı, merkez ilçeler geneli doldu), 'yok'.
export function ozetBul({ ozet, anket, kisaAd }) {
  const ilceOzeti = ozet.ilceler[kisaAd];
  if (ilceOzeti && ilceOzeti.yanit >= anket.esik) return { kapsam: 'ilce', veri: ilceOzeti };
  const genel = topla(ozet, anket.sorular);
  if (genel.yanit >= anket.esik) return { kapsam: 'genel', veri: genel };
  return { kapsam: 'yok', veri: null };
}

// Yüzdeler tam sayıya yuvarlanır ve toplamları her zaman 100 eder:
// artan puanlar, küsuratı en büyük olan seçeneklere verilir.
export function yuzdeyeCevir(adetler) {
  const toplam = adetler.reduce((t, a) => t + a, 0);
  if (!toplam) return adetler.map(() => 0);
  const ham = adetler.map((a) => (a / toplam) * 100);
  const yuzdeler = ham.map(Math.floor);
  let kalan = 100 - yuzdeler.reduce((t, y) => t + y, 0);
  const sira = ham.map((h, i) => [h - Math.floor(h), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; kalan > 0; k++, kalan--) yuzdeler[sira[k % sira.length][1]] += 1;
  return yuzdeler;
}

export function yasananHtml({ ozet, anket, ilce }) {
  const ek = ozet.ornek !== false ? ' (örnek)' : '';
  const { kapsam, veri } = ozetBul({ ozet, anket, kisaAd: ilce.kisaAd });
  const bos = '<p class="giris">Bu ilçeden henüz yeterli yanıt yok. İlk sen anlat.</p>';
  if (kapsam === 'yok') return bos;

  const baslik =
    kapsam === 'ilce'
      ? `<p class="giris">${kacis(ilce.ad)} için yanıt veren ${sayi.format(veri.yanit)} ziyaretçi${ek}.</p>`
      : `${bos}<p>Şimdilik merkez ilçelerin geneli: yanıt veren ${sayi.format(veri.yanit)} ziyaretçi${ek}.</p>`;

  const sorular = anket.sorular
    .map((soru) => {
      const adetler = veri[soru.kisaAd] || {};
      const toplam = soru.secenekler.reduce((t, s) => t + (adetler[s.kisaAd] || 0), 0);
      if (!toplam) return '';
      const yuzdeler = yuzdeyeCevir(soru.secenekler.map((s) => adetler[s.kisaAd] || 0));
      const satirlar = soru.secenekler
        .map((s, i) => {
          const yuzde = yuzdeler[i];
          return `<li class="cubuk">
            <span class="cubuk__ad">${kacis(s.ad)}</span>
            <span class="cubuk__iz" aria-hidden="true"><span class="cubuk__dolu" style="width:${yuzde}%"></span></span>
            <span class="cubuk__deger">%${yuzde}</span>
          </li>`;
        })
        .join('');
      return `<div class="kart yasanan__soru"><h3>${kacis(soru.soru)}</h3><ul class="cubuklar">${satirlar}</ul></div>`;
    })
    .join('');

  return `${baslik}<div class="yasanan__sorular">${sorular}</div>`;
}
