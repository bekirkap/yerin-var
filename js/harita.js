// "Harita" sayfası: tam ekran harita, sağdaki bilgi paneli, aşağıdaki ayrıntılar.
// Dar ekranda panel haritanın üstünde değil altındadır; haritada yalnız "Detayları incele" düğmesi kalır.
// Harita sürüklenir ve yakınlaştırılır: parmakla, fareyle, düğmelerle (aşağıda "Elle gezinme").
//
// Adres seçimi taşır: #konak (ilçe), #konak/alsancak (mahalle). Geri tuşu çalışır.
// Haritadaki her seçim paneldeki listeden de yapılabilir (klavye ve ekran okuyucu için).
// Veri: veri/harita/ozet.json ve veri/harita/<ilçe>.json
// (üreten betik: hesap/betikler/site-harita-mahalle-veri.py).
// veri/harita/siralama.json: aynı verinin 11 ilçe için birleştirilmiş kısa özeti; kur.mjs üretir.
import { zeminDurumu, zeminSahnesi } from './harita-zemin.js';
import { agacBasinaKisi, kisiYazi, renk, PARKSIZ, golgeSahnesi, AGAC_M2, EN_COK_CIZILEN } from './harita-cizim.js';
import { KISILER, yeter, kisiSahnesi, kisiSimgesi, yuzKisi } from './harita-sahne.js';
import { veriyiYukle, sayi, kacis } from './ilce.js';
import { agac } from './parcalar.js';

const VERI = new URL('../veri/harita/', import.meta.url);
const bul = (ad) => document.querySelector(`[data-${ad}]`);
const sahne = bul('sahne');
const svg = bul('harita');
const panel = bul('panel');
const ipucu = bul('ipucu');
const durum = bul('durum');
const ayrinti = bul('ayrinti');
const sayim = bul('sayim');
const yakin = bul('yakin');
const serit = bul('serit');
const ust = document.querySelector('.ust');

const genis = window.matchMedia('(min-width: 56rem)');
const azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
// Panel geniş ekranda haritanın üstünde, dar ekranda haritanın altında durur.
const paneliYerlestir = () => (genis.matches ? sayim.after(panel) : bul('panel-yeri').append(panel));
paneliYerlestir();
const hareketsiz = () => azalt.matches || document.documentElement.classList.contains('ruzgar-durdu');

const ondalik = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const m2Yazi = (v) => (!v ? '0\u00a0m²' : v < 0.05 ? '0,1\u00a0m² altı' : `${ondalik.format(v)}\u00a0m²`);
const yuvarla = (n) => sayi.format(n >= 10000 ? Math.round(n / 1000) * 1000 : n >= 1000 ? Math.round(n / 100) * 100 : n);
const alanYazi = (m2) => `${sayi.format(m2 >= 10000 ? Math.round(m2 / 1000) * 1000 : Math.round(m2 / 100) * 100)} m²`;

// İki sayım: ana (yalnız parklar) ve ikincil (yürüyerek gitmesi zor yeşil alanlar da). Veride ikincil
// değerler her kaydın "ik" alanında durur; seçilince aynı adlı ana değerlerin yerine geçer.
let ikincil = false;
const ham = { ilce: new Map() };
const gorunum = (o) => (ikincil ? { ...o, ...o.ik, ana: o } : o);

let ozet;
let cevre = null;
let dagilim; // yeşil alanın on eşit nüfus grubuna yüzde dağılımı; kur.mjs üretir
let siralama; // { mahalleler: [{ad, ilce, m2, kb}] (çoktan aza), yardim: [1.000 kişide kayıt, beş grup] }
let bakan = 'hep'; // ilk açılışta "Hep birlikte"; ayrıntıda seçili kişi; yer değişince de aynı kalır
const ilceVerisi = new Map();
let secim = { ilce: null, mahalle: null };
let mahalleTabani = 1; // en sondaki (parkı bulunamayan) mahallelerin sırası

const ilceBilgi = (id) => ozet.ilceler.find((i) => i.id === id);
const ilceTonu = (i) => (i.sira - 1) / (ozet.ilceler.length - 1);
// Mahallenin durumu (veriden): sirali | az (nüfusu 1.000'in altında) | dis (uydudan taranmadı) | bos (kayıtlı nüfus yok).
// Taranan her mahalle, nüfusu ne olursa olsun değerine göre boyanır; park bulunamayan düz gridir.
const tarandi = (m) => m.durum === 'sirali' || m.durum === 'az';
const mahalleTonu = (m) => Math.min(1, (m.konum - 1) / (mahalleTabani - 2));
const mahalleDolgu = (m) => (m.durum === 'dis' ? 'url(#taranmadi)' : m.durum === 'bos' ? '#F3EDDF' : m.m2 ? renk(mahalleTonu(m)) : PARKSIZ);

async function ilceYukle(id) {
  if (!ham.ilce.has(id)) ham.ilce.set(id, await veriyiYukle(new URL(`${id}.json`, VERI)));
  if (!ilceVerisi.has(id)) ilceVerisi.set(id, ilceGorunumu(ham.ilce.get(id)));
  return ilceVerisi.get(id);
}
const ilceGorunumu = (v) => ({ ...v, mahalleler: v.mahalleler.map(gorunum) });

function gorunumuKur() {
  ozet = { ...gorunum(ham.ozet), ilceler: ham.ozet.ilceler.map(gorunum) };
  siralama = { ...ham.siralama, mahalleler: ham.siralama.mahalleler.map(gorunum) };
  if (ikincil) siralama.mahalleler.sort((a, b) => b.kb - a.kb);
  ozet.enIyiMahalle = siralama.mahalleler[0];
  ozet.parksizMahalle = siralama.mahalleler.filter((m) => !m.m2).length;
  mahalleTabani = ozet.mahalleTabani;
  for (const [id, v] of ham.ilce) ilceVerisi.set(id, ilceGorunumu(v));
}

// --- Kamera ------------------------------------------------------------------------------
// Görüntü alanı ekranla aynı orandadır; "birim" bir pikselin harita birimi karşılığıdır.
let kamera = null;
let kare = 0;

function kameraHesapla([x0, y0, x1, y1], doluluk = 0.92) {
  const s = sahne.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  const q = sayim.getBoundingClientRect();
  const [kutuSag, kutuAlt] = [q.right - s.left + 8, q.bottom - s.top + 8];
  const sagPay = genis.matches ? s.right - p.left : 0;
  const altPay = genis.matches ? 16 : s.bottom - serit.getBoundingClientRect().top + 8;
  const yerlestir = (solPay, ustPay) => {
    const en = Math.max(80, s.width - sagPay - solPay);
    const boy = Math.max(80, s.height - ustPay - altPay);
    const birim = Math.max((x1 - x0) / en, (y1 - y0) / boy) / doluluk;
    return { birim, x: (x0 + x1) / 2 - birim * (solPay + en / 2), y: (y0 + y1) / 2 - birim * (ustPay + boy / 2), en: s.width, boy: s.height };
  };
  if (!genis.matches) return yerlestir(0, kutuAlt);
  const bas = ust.offsetHeight + 8;
  const k = yerlestir(0, bas);
  // Seçilen yer sol üstteki kutunun altında kalıyorsa harita kutunun altına ya da sağına kayar.
  if ((x0 - k.x) / k.birim >= kutuSag || (y0 - k.y) / k.birim >= kutuAlt) return k;
  const [alta, saga] = [yerlestir(0, kutuAlt), yerlestir(kutuSag, bas)];
  return alta.birim <= saga.birim ? alta : saga;
}

function kamerayiUygula(k) {
  kamera = k;
  svg.setAttribute('viewBox', `${k.x} ${k.y} ${k.en * k.birim} ${k.boy * k.birim}`);
  svg.style.setProperty('--b', k.birim);
  // Desenin çizgi aralığı ekranda sabit kalır.
  svg.querySelector('#taranmadi').setAttribute('patternTransform', `scale(${k.birim * 1.3}) rotate(45)`);
}

// İlçeye yaklaşınca sıralanan mahalleler çerçevelenir; geniş kırsal mahalleler kenardan taşabilir.
function ilceKutusu(id) {
  const k = ilceVerisi.get(id).mahalleler.filter((m) => m.durum === 'sirali').map((m) => m.k);
  return [Math.min(...k.map((x) => x[0])), Math.min(...k.map((x) => x[1])), Math.max(...k.map((x) => x[2])), Math.max(...k.map((x) => x[3]))];
}

function hedefKutu() {
  if (!secim.ilce) return [ozet.kutu, 0.94];
  if (!secim.mahalle) return [ilceKutusu(secim.ilce), 0.88];
  const m = ilceVerisi.get(secim.ilce).mahalleler.find((x) => x.id === secim.mahalle);
  return [m.k, genis.matches ? 0.5 : 0.6];
}

function git(aninda = false) {
  elleGezildi(false);
  ucur(kameraHesapla(...hedefKutu()), aninda);
}

function ucur(h, aninda = false, sure = 1100) {
  cancelAnimationFrame(kare);
  bekleyenKamera = null;
  etiketleriSec(h.birim);
  cevreAdlariniSec(h);
  if (aninda || !kamera || hareketsiz()) {
    kamerayiUygula(h);
    return;
  }
  const b = kamera;
  const basla = performance.now();
  const orta = (k) => [k.x + (k.en * k.birim) / 2, k.y + (k.boy * k.birim) / 2];
  const [bx, by] = orta(b);
  const [hx, hy] = orta(h);
  const oran = Math.log(h.birim / b.birim);
  const adim = (an) => {
    const t = Math.min(1, (an - basla) / sure);
    const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    if (t === 1) {
      kamerayiUygula(h);
      return;
    }
    const birim = b.birim * Math.exp(oran * e);
    // Merkez yakınlaşmayla birlikte ilerler: hedef ekranda düz bir çizgide yaklaşır.
    const y = Math.abs(oran) < 0.02 ? e : (birim - b.birim) / (h.birim - b.birim);
    kamerayiUygula({ birim, en: h.en, boy: h.boy, x: bx + (hx - bx) * y - (h.en * birim) / 2, y: by + (hy - by) * y - (h.boy * birim) / 2 });
    kare = requestAnimationFrame(adim);
  };
  kare = requestAnimationFrame(adim);
}

// --- Elle gezinme ---------------------------------------------------------------------------
// Tek parmak ya da fare sürükler, iki parmak yakınlaştırır. Bilgisayarda fare tekerleği sayfayı kaydırmaya
// devam eder; Ctrl/⌘ ile tekerlek ya da dokunmatik yüzeyde iki parmak haritayı yakınlaştırır.
const EN_YAKIN = 40; // bütün haritanın sığdığı ölçeğe göre en çok yakınlaşma
let gezildi = false;
let etiketBirimi = 0;

function elleGezildi(deger) {
  gezildi = deger;
  yakin.querySelector('[data-sigdir]').hidden = !deger;
}

// Ölçek ve merkez sınırda tutulur: harita ekrandan tümüyle çıkamaz.
function sinirla(k) {
  const [x0, y0, x1, y1] = ozet.kutu;
  const [en, boy] = [(k.en * k.birim) / 2, (k.boy * k.birim) / 2];
  const arasi = (v, a, b) => Math.min(b, Math.max(a, v));
  return { ...k, x: arasi(k.x + en, x0, x1) - en, y: arasi(k.y + boy, y0, y1) - boy };
}
function birimSinirla(birim) {
  const enUzak = kameraHesapla(ozet.kutu, 0.94).birim;
  return Math.min(enUzak, Math.max(enUzak / EN_YAKIN, birim));
}
// (px, py): ekranda yerinde kalan nokta, haritanın sol üst köşesine göre piksel.
function yakinlasmis(k, birim, px, py) {
  return sinirla({ ...k, birim, x: k.x + px * (k.birim - birim), y: k.y + py * (k.birim - birim) });
}

function etiketleriYenile() {
  etiketBirimi = kamera.birim;
  etiketleriSec(kamera.birim);
  cevreAdlariniSec(kamera);
}
// Bir karede birden çok parmak olayı gelebilir; harita karede bir kez çizilir.
let bekleyenKamera = null;
function elleUygula(k) {
  if (!gezildi) elleGezildi(true);
  if (!bekleyenKamera) {
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(() => {
      const yeni = bekleyenKamera;
      bekleyenKamera = null;
      kamerayiUygula(yeni);
      if (Math.abs(Math.log(yeni.birim / etiketBirimi)) > 0.12) etiketleriYenile();
    });
  }
  bekleyenKamera = k;
}
function elleBitir() {
  if (bekleyenKamera) {
    cancelAnimationFrame(kare);
    kamerayiUygula(bekleyenKamera);
    bekleyenKamera = null;
  }
  etiketleriYenile();
}

function gezinmeyiKur() {
  const parmaklar = new Map();
  let bas = null; // hareketin başındaki kamera ve parmakların ortası, arası
  let surukleniyor = false;
  const olcu = () => {
    const s = svg.getBoundingClientRect();
    const [a, b = a] = [...parmaklar.values()];
    return { x: (a.x + b.x) / 2 - s.left, y: (a.y + b.y) / 2 - s.top, ara: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const basla = () => {
    elleBitir();
    bas = { ...olcu(), kamera };
  };

  svg.addEventListener('pointerdown', (olay) => {
    if (!kamera || (olay.pointerType === 'mouse' && olay.button !== 0) || parmaklar.size === 2) return;
    if (!parmaklar.size) surukleniyor = false;
    cancelAnimationFrame(kare); // süren uçuş durur
    parmaklar.set(olay.pointerId, { x: olay.clientX, y: olay.clientY });
    basla();
  });
  svg.addEventListener('pointermove', (olay) => {
    if (!parmaklar.has(olay.pointerId)) return;
    parmaklar.set(olay.pointerId, { x: olay.clientX, y: olay.clientY });
    const o = olcu();
    if (!surukleniyor) {
      // Küçük titreme dokunuş sayılır; yoksa yer seçmek zorlaşır.
      if (parmaklar.size < 2 && Math.hypot(o.x - bas.x, o.y - bas.y) < (olay.pointerType === 'mouse' ? 4 : 9)) return;
      surukleniyor = true;
      svg.classList.add('hrt--surukle');
      for (const id of parmaklar.keys()) svg.setPointerCapture(id);
    }
    const k = bas.kamera;
    const birim = parmaklar.size === 2 && bas.ara > 0 ? birimSinirla((k.birim * bas.ara) / Math.max(1, o.ara)) : k.birim;
    elleUygula(sinirla({ ...k, birim, x: k.x + bas.x * k.birim - o.x * birim, y: k.y + bas.y * k.birim - o.y * birim }));
  });
  const birak = (olay) => {
    if (!parmaklar.delete(olay.pointerId)) return;
    if (parmaklar.size) basla(); // iki parmaktan biri kalktı: öbürüyle sürüklemeye devam
    else {
      elleBitir();
      svg.classList.remove('hrt--surukle');
    }
  };
  for (const ad of ['pointerup', 'pointercancel']) window.addEventListener(ad, birak);
  // Sürüklemenin sonundaki tıklama yer seçmez.
  svg.addEventListener('click', (olay) => {
    if (surukleniyor) olay.stopImmediatePropagation();
    surukleniyor = false;
  }, true);

  let tekerSonu = 0;
  svg.addEventListener('wheel', (olay) => {
    if (!olay.ctrlKey && !olay.metaKey) return;
    olay.preventDefault();
    const s = svg.getBoundingClientRect();
    const k = bekleyenKamera || kamera;
    const delta = olay.deltaMode === 1 ? olay.deltaY * 16 : olay.deltaY;
    const carpan = Math.exp(Math.max(-0.4, Math.min(0.4, delta * 0.01)));
    elleUygula(yakinlasmis(k, birimSinirla(k.birim * carpan), olay.clientX - s.left, olay.clientY - s.top));
    clearTimeout(tekerSonu);
    tekerSonu = setTimeout(elleBitir, 160);
  }, { passive: false });
  // Safari'de dokunmatik yüzey hareketi sayfanın tamamını büyütmesin.
  for (const ad of ['gesturestart', 'gesturechange']) svg.addEventListener(ad, (olay) => olay.preventDefault());

  // Düğmeler, haritanın açıkta kalan bölümünün ortasına göre çalışır.
  let hedef = null;
  let hedefSonu = 0;
  yakin.addEventListener('click', (olay) => {
    const d = olay.target.closest('button');
    if (!d) return;
    if (d.dataset.sigdir != null) {
      hedef = null;
      yakin.querySelector('[data-yakinlas]').focus({ preventScroll: true });
      git();
      return;
    }
    // Art arda basınca yarıda kalan uçuşun hedefinden devam edilir.
    const k = hedef && performance.now() < hedefSonu ? hedef : kamera;
    const ust = sahne.getBoundingClientRect().top;
    const [px, py] = genis.matches
      ? [panel.getBoundingClientRect().left / 2, k.boy / 2]
      : [k.en / 2, (sayim.getBoundingClientRect().bottom + serit.getBoundingClientRect().top) / 2 - ust];
    hedef = yakinlasmis(k, birimSinirla(k.birim / Number(d.dataset.yakinlas)), px, py);
    hedefSonu = performance.now() + 300;
    elleGezildi(true);
    ucur(hedef, false, 300);
  });
}

// --- Harita çizimi ------------------------------------------------------------------------
// Haritada yalnızca yer adları yazar (kullanıcı kararı); bütün bilgiler yan pencerede ve ayrıntıda.
const etiket = (o, sinif) =>
  `<g class="hrt__etiket ${sinif}" data-etiket="${o.id}" transform="translate(${o.c[0]} ${o.c[1]})"><text class="hrt__ad">${kacis(o.ad)}</text></g>`;

// Komşu ilçeler ve körfez: yalnız şekil ve ad; veri ve tıklama yok. Dosya açılamazsa harita çevresiz çizilir.
function cevreKatmani() {
  if (!cevre) return '';
  return `<g class="hrt__cevre" aria-hidden="true">${[...cevre.ilceler, ...ozet.ilceler].map((i) => `<path d="${i.d}"/>`).join('')}${cevre.ilceler
    .filter((i) => i.c)
    .map((i) => `<text x="${i.c[0]}" y="${i.c[1]}">${kacis(i.ad)}</text>`)
    .join('')}<text class="hrt__korfez" x="${cevre.korfez[0]}" y="${cevre.korfez[1]}">İzmir Körfezi</text></g>`;
}

function haritayiKur() {
  svg.innerHTML = `
    <defs>
      <pattern id="taranmadi" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#F3EDDF"/><path d="M0 0V7" stroke="#C9BFA6" stroke-width="2"/></pattern>
    </defs>
    ${cevreKatmani()}
    <g data-katman="ilce">${ozet.ilceler.map((i, n) => `<path class="hrt__ilce" style="--i:${n}" data-ilce="${i.id}" d="${i.d}" fill="${renk(ilceTonu(i))}"/>`).join('')}</g>
    <g data-katman="mahalle"></g>
    <g data-katman="ilce-ad">${ozet.ilceler.map((i) => etiket(i, 'hrt__etiket--ilce')).join('')}</g>
    <g data-katman="mahalle-ad"></g>`;
}

function mahalleleriCiz() {
  const alan = svg.querySelector('[data-katman="mahalle"]');
  const adlar = svg.querySelector('[data-katman="mahalle-ad"]');
  if (!secim.ilce) {
    alan.innerHTML = '';
    adlar.innerHTML = '';
    alan.dataset.kim = '';
  } else if (alan.dataset.kim !== secim.ilce) {
    const v = ilceVerisi.get(secim.ilce);
    alan.dataset.kim = secim.ilce;
    alan.innerHTML = `<g class="hrt__grup">
      ${v.mahalleler.map((m) => `<path class="hrt__mahalle" data-mahalle="${m.id}" d="${m.d}" fill="${mahalleDolgu(m)}"/>`).join('')}
      ${v.mahalleler.filter((m) => m.durum === 'az').map((m) => `<path class="hrt__az" d="${m.d}"/>`).join('')}
      <path class="hrt__orman hrt__orman--dis" d="${v.ormanDis || ''}"/>
      <path class="hrt__orman" d="${v.orman || ''}"/>
      <path class="hrt__park hrt__park--dis" d="${v.parklarDis || ''}"/>
      <path class="hrt__park" d="${v.parklar}"/>
      <path class="hrt__park hrt__park--liste" d="${v.parklarListe || ''}"/>
      <path class="hrt__sinir" d="${v.sinir}"/>
      <path class="hrt__secili" data-secili d=""/></g>`;
    adlar.innerHTML = v.mahalleler.map((m) => etiket(m, 'hrt__etiket--mahalle')).join('');
  }
  svg.classList.toggle('hrt--ilcede', Boolean(secim.ilce));
  for (const p of svg.querySelectorAll('.hrt__ilce')) p.classList.toggle('hrt__ilce--secili', p.dataset.ilce === secim.ilce);
  const secili = svg.querySelector('[data-secili]');
  if (secili) secili.setAttribute('d', secim.mahalle ? ilceVerisi.get(secim.ilce).mahalleler.find((m) => m.id === secim.mahalle).d : '');
}

// Sayım değişince harita yeniden boyanır; şekiller aynı kalır.
function boya() {
  svg.classList.toggle('hrt--ikincil', ikincil);
  for (const p of svg.querySelectorAll('.hrt__ilce')) p.setAttribute('fill', renk(ilceTonu(ilceBilgi(p.dataset.ilce))));
  const kim = svg.querySelector('[data-katman="mahalle"]').dataset.kim;
  if (!kim) return;
  const m = new Map(ilceVerisi.get(kim).mahalleler.map((x) => [x.id, x]));
  for (const p of svg.querySelectorAll('.hrt__mahalle')) p.setAttribute('fill', mahalleDolgu(m.get(p.dataset.mahalle)));
}

// Sığmayan ad yazılmaz; üzerine gelince ya da listeden okunur. Yerler çakışırsa nüfusu büyük olan kalır.
function etiketleriSec(birim) {
  const kutular = [];
  const yerles = (o, boyut, zorunlu) => {
    const en = o.ad.length * boyut * 0.56;
    const boy = boyut * 1.3;
    const [x, y] = [o.c[0] / birim, o.c[1] / birim];
    const k = [x - en / 2, y - boy / 2, x + en / 2, y + boy / 2];
    const sigar = zorunlu || ((o.k[2] - o.k[0]) / birim > en * 0.95 && (o.k[3] - o.k[1]) / birim > boy);
    if (!sigar || (!zorunlu && kutular.some((d) => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1]))) return false;
    kutular.push(k);
    return true;
  };
  for (const i of ozet.ilceler) {
    const e = svg.querySelector(`[data-katman="ilce-ad"] [data-etiket="${i.id}"]`);
    e.classList.toggle('gizli', i.id === secim.ilce);
    e.classList.toggle('sonuk', Boolean(secim.ilce));
  }
  if (!secim.ilce) return;
  const liste = ilceVerisi.get(secim.ilce).mahalleler.slice().sort((a, b) => (b.id === secim.mahalle) - (a.id === secim.mahalle) || b.nufus - a.nufus);
  for (const m of liste) {
    const e = svg.querySelector(`[data-katman="mahalle-ad"] [data-etiket="${m.id}"]`);
    const secili = m.id === secim.mahalle;
    e.classList.toggle('gizli', !yerles(m, 12.5, secili));
  }
}

// Komşu ilçe adı ekrana tam sığmıyorsa ya da üst bölümün, panelin, sol üst kutunun altında kalıyorsa yazılmaz.
function cevreAdlariniSec(k) {
  const s = sahne.getBoundingClientRect();
  const ortenler = [ust, panel, sayim, serit, yakin].map((o) => o.getBoundingClientRect());
  for (const e of svg.querySelectorAll('.hrt__cevre text')) {
    const x = s.left + (e.getAttribute('x') - k.x) / k.birim;
    const y = s.top + (e.getAttribute('y') - k.y) / k.birim;
    const yari = e.textContent.length * 3.6 + 6;
    const [x0, x1, y0, y1] = [x - yari, x + yari, y - 16, y + 8];
    const sigar = x0 >= s.left && x1 <= s.right && y0 >= s.top && y1 <= s.bottom
      && !ortenler.some((o) => x0 < o.right && x1 > o.left && y0 < o.bottom && y1 > o.top);
    e.classList.toggle('gizli', !sigar);
  }
}

// --- Yan panel ------------------------------------------------------------------------------
const ucIlce = (sira) => ozet.ilceler.find((i) => i.sira === sira);
const uclar = (cok, az) => `<p class="serit__uc"><span>En çok: <b>${kacis(cok.ad)}</b> ${m2Yazi(cok.kb)}</span><span>En az: ${az ? `<b>${az.ad}</b> ${m2Yazi(az.kb)}` : '<b>park yok</b>'}</span></p>`;
const siraSeridi = (secili) =>
  `<div class="serit" aria-hidden="true">${[...ozet.ilceler].sort((a, b) => a.sira - b.sira).map((i) => `<span class="${i.id === secili ? 'serit__ben' : ''}" style="background:${renk(ilceTonu(i))}"></span>`).join('')}</div>
   ${uclar(ucIlce(1), ucIlce(ozet.ilceler.length))}`;

const konumSeridi = (t) =>
  `<div class="serit serit--duz" aria-hidden="true" style="background:linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map(renk).join(',')})"><i style="left:${(t * 100).toFixed(1)}%"></i></div>
   ${uclar(ozet.enIyiMahalle, null)}`;

// Uzun açıklama yok: her bölüm Yöntem sayfasının ilgili başlığına bağlanır.
const atif = (bolum, metin) => `<a class="atif" href="../yontem/#${bolum}">${metin}</a>`;

const incele = '<div class="hrt-panel__alt"><button class="dugme dugme--kil" type="button" data-incele>Detaylı incele</button></div>';
const buyukSayi = (kb) => {
  const n = agacBasinaKisi(kb);
  return n == null
    ? '<p class="hrt-sayi hrt-sayi--yok">Park bulamadık</p><p class="hrt-sayi__alt">Mahallenin sınırları içinde.</p>'
    : `<p class="hrt-sayi">${sayi.format(n)} <small>kişi</small></p><p class="hrt-sayi__alt">${kb > AGAC_M2 ? 'ya da daha azı' : ''} bir ağacı paylaşıyor.</p>`;
};
const satir = (ad, deger) => `<div><dt>${ad}</dt><dd>${deger}</dd></div>`;
// Uzak yeşil alanlar da sayılırken: öbür sayımdaki değer hep yanında durur.
const anaSatiri = (o) => {
  if (!o.ana) return '';
  if (o.m2 - o.ana.m2 < 1) return satir('Burada eklenen uzak alan', 'yok');
  return satir('Yalnız parklar sayılınca', `${m2Yazi(o.ana.kb)}${o.ana.sira && o.ana.m2 ? `, ${o.ana.sira}. sıra` : ''}`);
};

function panelGenel() {
  return `
    <div class="hrt-panel__ust"><h2>Bir ağacı kaç kişi paylaşıyor?</h2></div>
    <p class="hrt-panel__giris">Haritadan ya da listeden bir ilçe seç. Yeşil alanı en çok olan en üstte.${ikincil ? ' Uzak yeşil alanlar da sayıldı.' : ''}</p>
    <ol class="hrt-liste">${[...ozet.ilceler]
      .sort((a, b) => a.sira - b.sira)
      .map((i) => `<li><button type="button" data-git="${i.id}"><span class="hrt-liste__sira">${i.sira}</span><i style="background:${renk(ilceTonu(i))}"></i><span class="hrt-liste__ad">${i.ad}</span><span>${kisiYazi(i.kb)}</span></button></li>`)
      .join('')}</ol>
    <p class="hrt-atif">${atif('agac', 'Bir ağaç ne demek?')} ${atif('yontem', 'Nasıl hesapladık?')}</p>
    ${incele}`;
}

function mahalleSecici(v) {
  return `<label class="hrt-secici"><span>Mahalle seç</span><select data-mahalle-sec><option value="">Bütün ilçe</option>${v.mahalleler
    .filter((m) => m.nufus)
    .map((m) => `<option value="${m.id}"${m.id === secim.mahalle ? ' selected' : ''}>${kacis(m.ad)}</option>`)
    .join('')}</select></label>`;
}

function panelIlce(i) {
  return `
    <button class="hrt-geri" type="button" data-git="">← Bütün ilçeler</button>
    <div class="hrt-panel__ust"><h2 tabindex="-1">${i.ad}</h2></div>
    ${buyukSayi(i.kb)}
    <p class="hrt-sira"><b>${i.sira}. sırada</b> <span>11 merkez ilçe içinde</span></p>
    ${siraSeridi(i.id)}
    <dl class="hrt-bilgi">
      <div class="hrt-bilgi__olcu"><dt>Kişi başına yeşil alan</dt><dd>${m2Yazi(i.kb)}</dd>
        <dd class="hrt-olcu">Karşılaştırma: imar planlarında en az 10&nbsp;m². ${atif('olcu', 'Ne anlatıyor?')}</dd></div>
      ${anaSatiri(i)}
      ${satir(i.dis ? 'Nüfus (taradığımız yerler)' : 'Nüfus', yuvarla(i.nufus))}
      ${satir('Taradığımız mahalle', i.dis ? `${i.mahalle} mahallede ${i.taranan}` : `${i.taranan}, hepsi`)}
      ${satir('Park bulamadığımız', i.parksiz ? `${i.parksiz} mahalle` : 'yok')}
      ${satir('Sosyal yardım kaydı', `1.000 kişide ${sayi.format(i.yb)}`)}
      ${satir('Yardım kaydı sırası', `${i.yardimSira}. en çok`)}
    </dl>
    ${mahalleSecici(ilceVerisi.get(i.id))}
    ${isaretler()}
    ${incele}`;
}

// Parkı bulunamayan mahalleler son sırayı paylaşır.
const siraYazi = (m, sira, ayni) => (m.m2 ? `<b>${sira}. sırada</b>` : `<b>${ayni > 1 ? `${ayni} mahalle birlikte son sırada` : 'Son sırada'}</b>`);

// Sayının neden olmadığı ya da neye dikkat edileceği: üç durum birbirinden ayrı yazılır.
const taranmadi = (m) => `Merkezin dışında kaldığı için uydu görüntülerinde taramadık. ${m.m2 ? `Yalnızca haritada çizili ${ikincil ? 'yeşil alanları' : 'parkları'} biliyoruz; başkaları da olabilir.` : 'Burada park var ya da yok diyemeyiz.'}`;
const azNufus = (m) => `Nüfusu 1.000'in altında: ${sayi.format(m.nufus)} kişi. Bu kadar az nüfusta sayı kolayca büyür ya da küçülür; o yüzden sıralamaya almadık.`;

function panelMahalle(i, m) {
  const bas = `
    <button class="hrt-geri" type="button" data-git="${i.id}">← ${i.ad}</button>
    <div class="hrt-panel__ust"><h2 tabindex="-1">${kacis(m.ad)}</h2></div>`;
  const yardim = satir('Sosyal yardım kaydı', m.yb == null ? 'veri yok' : `1.000 kişide ${sayi.format(m.yb)}`);
  const son = `${mahalleSecici(ilceVerisi.get(i.id))}
    ${isaretler()}
    ${incele}`;
  if (m.durum === 'dis') {
    return `${bas}
    <p class="hrt-sayi hrt-sayi--yok">Taramadık</p>
    <p class="hrt-sira">${taranmadi(m)}</p>
    <dl class="hrt-bilgi">
      ${satir(ikincil ? 'Haritada çizili yeşil alan' : 'Haritada çizili park', m.m2 ? alanYazi(m.m2) : 'yok')}
      ${satir('Nüfus', yuvarla(m.nufus))}
      ${yardim}
    </dl>
    ${son}`;
  }
  const sira = m.durum === 'sirali'
    ? `<p class="hrt-sira">${siraYazi(m, m.siraIlce, i.parksizSirali)} <span>${i.ad} içindeki ${i.siraliMahalle} mahallede</span></p>
       <p class="hrt-sira">${siraYazi(m, m.sira, ozet.siraliMahalle - mahalleTabani + 1)} <span>11 ilçenin ${ozet.siraliMahalle} mahallesinde</span></p>`
    : `<p class="hrt-sira">${azNufus(m)}</p>`;
  return `${bas}
    ${buyukSayi(m.kb)}
    ${sira}
    ${m.m2 ? konumSeridi(mahalleTonu(m)) : ''}
    <dl class="hrt-bilgi">
      ${satir('Kişi başına yeşil alan', m2Yazi(m.kb))}
      ${anaSatiri(m)}
      ${satir('300 metre çevresiyle birlikte', m2Yazi(Math.max(m.cevre, m.kb)))}
      ${satir('Nüfus', yuvarla(m.nufus))}
      ${yardim}
    </dl>
    ${son}`;
}

// Yalnızca seçilen ilçede bulunan işaretler açıklanır.
function isaretler() {
  const v = ilceVerisi.get(secim.ilce);
  const ml = v.mahalleler;
  const liste = [
    ['park', 'Park', true],
    ['orman', 'Uzak yeşil alan', ikincil && Boolean(v.orman)],
    ['ormandis', 'Saymadığımız uzak alan', ikincil && Boolean(v.ormanDis)],
    ['liste', 'Park, sınırını bilmiyoruz', Boolean(v.parklarListe)],
    ['parkdis', 'Saymadığımız park', Boolean(v.parklarDis)],
    ['yok', 'Taradık, park bulamadık', ml.some((m) => tarandi(m) && !m.m2)],
    ['dis', 'Taramadık', ml.some((m) => m.durum === 'dis')],
    ['az', "Nüfusu 1.000'in altında", ml.some((m) => m.durum === 'az')],
    ['bos', 'Kayıtlı nüfus yok', ml.some((m) => m.durum === 'bos')],
  ].filter((x) => x[2]);
  return `<ul class="hrt-isaret" aria-label="Haritadaki işaretler">${liste.map(([k, ad]) => `<li><i class="isaret isaret--${k}"></i>${ad}</li>`).join('')}</ul>
    <p class="hrt-atif">${atif('harita', 'Harita nasıl çizildi?')} ${atif('yontem', 'Nasıl hesapladık?')}</p>`;
}

// --- Ayrıntı bölümü ---------------------------------------------------------------------------
const kisiBul = () => KISILER.find((k) => k.id === bakan);
const alanKare = (k) => m2Yazi(k.kenar ** 2);

// Karşılaştırılan üç yer, yeşil alanı çoktan aza: şehrin iki ucu ve seçilen yer.
// Seçilen yer uçlardan biriyse ortaya ortalama girer.
function ucYer(yer) {
  const ben = { ad: yer.ad, kb: yer.kb, ben: yer.tur !== 'genel' };
  const ort = { ad: '11 ilçe ortalaması', kb: ozet.ortalama };
  if (yer.tur === 'mahalle') {
    const ilk = ozet.enIyiMahalle;
    const enIyi = { ad: `${ilk.ad}, ${ilk.ilce}`, kb: ilk.kb, uc: yer.durum === 'az' ? 'Sıralamada en çok' : 'Şehirde en çok' };
    const yok = { ad: `${ozet.parksizMahalle} mahalle`, kb: 0, uc: 'Park bulamadığımız' };
    if (yer.id === ilk.id && yer.ilce.ad === ilk.ilce) return [{ ...ben, uc: 'Şehirde en çok' }, ort, yok];
    return yer.m2 ? [enIyi, ben, yok] : [enIyi, ort, { ...ben, uc: 'Park bulamadık' }];
  }
  const [cok, az] = [ucIlce(1), ucIlce(ozet.ilceler.length)];
  return [
    { ad: cok.ad, kb: cok.kb, uc: 'Şehirde en çok', ben: yer.id === cok.id },
    yer.id === cok.id || yer.id === az.id || yer.tur === 'genel' ? ort : ben,
    { ad: az.ad, kb: az.kb, uc: 'Şehirde en az', ben: yer.id === az.id },
  ];
}

const sahneEtiketi = (kisi) => (kisi == null ? 'Kesik çizgiyle çizilmiş, olmayan bir ağaç ve çevresinde duran insanlar.' : `Bir ağaç ve gölgesinde duran ${Math.min(kisi, EN_COK_CIZILEN)} kişi.`);

function ucSahne(yer) {
  const k = kisiBul();
  return `<ol class="uclu sahne--canli" data-canli>${ucYer(yer)
    .map((y) => {
      const sonuc = k
        ? `<span class="yeter ${yeter(k, y.kb) ? '' : 'yeter--yok'}">${yeter(k, y.kb) ? 'Yer yetiyor' : 'Yer yetmiyor'}</span>`
        : `<span>${agacBasinaKisi(y.kb) == null ? 'paylaşılacak ağaç yok' : `bir ağaca ${kisiYazi(y.kb)}`}</span>`;
      const cizim = k ? kisiSahnesi({ kisi: k, m2: y.kb, yer: kacis(y.ad) }) : golgeSahnesi({ kisi: agacBasinaKisi(y.kb), etiket: sahneEtiketi(agacBasinaKisi(y.kb)) });
      return `<li class="uclu__oge ${y.ben ? 'uclu__oge--ben' : ''}"><span class="uclu__uc">${y.ben && y.uc ? `Burası · ${y.uc.toLocaleLowerCase('tr')}` : y.uc || (y.ben ? 'Burası' : 'Ortalama')}</span><b>${kacis(y.ad)}</b>${cizim}<span class="uclu__m2">${y.kb ? m2Yazi(y.kb) : '0 m²'}</span>${sonuc}</li>`;
    })
    .join('')}</ol>`;
}

function kisiKartlari(yer) {
  const kart = (id, simge, ad, is, sonuc, yok) =>
    `<button type="button" class="kisi-kart" data-bakan="${id}" aria-pressed="${id === bakan}">${simge}<span><b>${ad}</b>${is}<em class="${yok ? 'yok' : ''}">${sonuc}</em></span></button>`;
  const agacSimgesi = `<svg viewBox="-162 -340 324 350" aria-hidden="true">${agac()}</svg>`;
  return `<div class="kisi-kartlari" role="group" aria-label="Kimin gözünden bakalım?">${kart('hep', agacSimgesi, 'Hep birlikte', 'bir ağacı paylaşmak', kisiYazi(yer.kb), !yer.kb)}${KISILER.map((k) => kart(k.id, kisiSimgesi(k), k.ad, k.is, yeter(k, yer.kb) ? 'yer yetiyor' : 'yer yetmiyor', !yeter(k, yer.kb))).join('')}</div>`;
}

function kisiMetni() {
  const k = kisiBul();
  if (!k) return `<p>Yeşil alanı ${AGAC_M2} m²'lik ağaçlara böldük. Her ağacın altında, onu paylaşan kişiler var. ${atif('agac', 'Bir ağaç ne demek?')}</p>`;
  return `<p>${k.cumle} Bunun için yaklaşık ${alanKare(k)} gerekiyor: çizimdeki kesik çizgi. Yeşil kare, herkes aynı anda dışarı çıksa bir kişiye düşen yer. ${atif('kisiler', 'Bu ölçüler nereden?')}</p>`;
}

// Yer yetmeyen ilçe ve mahallede hikâye daveti. Form, adresin sonundaki yeri kendiliğinden seçer.
function hikayeDaveti(yer) {
  if (yer.tur === 'genel' || KISILER.every((k) => yeter(k, yer.kb))) return '';
  const secilen = yer.tur === 'mahalle' ? [yer.ilce.ad, yer.ad] : [yer.ad];
  return `<div class="davet">
      <p><b>${kacis(yer.ad)} senin ${yer.tur === 'mahalle' ? 'mahallen' : 'ilçen'} mi?</b> Dinlenecek, oynayacak yer bulmak nasıl, senden duymak istiyoruz.</p>
      <a class="dugme dugme--cinar" href="../hikayeni-paylas/#${secilen.map(encodeURIComponent).join('/')}">Burayı anlat</a>
    </div>`;
}

function bolumKisiler(yer) {
  const etiketSatiri = `<p class="etiket">${kacis(yer.ustAd)}${ikincil ? ' · uzak yeşil alanlar da sayıldı' : ''}</p>`;
  if (yer.durum === 'dis') {
    return `<section class="ayr-bolum">${etiketSatiri}
    <h2 id="ayrinti-baslik" tabindex="-1">${kacis(yer.ad)}: taramadığımız bir mahalle</h2>
    <p class="giris">${taranmadi(yer)}</p>
    <p>${yer.m2 ? `Haritada çizili ${alanYazi(yer.m2)} ${ikincil ? 'yeşil alan' : 'park'} var. Liste eksik olabileceği için kişi başına değer vermiyoruz.` : 'Haritada çizili park da yok, ama bu park olmadığını göstermez.'} ${atif('mahalleler', 'Hangi mahalleleri taradık?')}</p>
  </section>`;
  }
  const yetmeyen = KISILER.filter((k) => !yeter(k, yer.kb)).length;
  const ozetCumle = !yer.kb
    ? 'Mahallenin sınırları içinde park bulamadık. Dört kişinin hiçbirine yer düşmüyor.'
    : `Kişi başına ${m2Yazi(yer.kb)} yeşil alan düşüyor. ${yetmeyen === 0 ? 'Bu, aşağıdaki dört kişinin hepsine yetiyor.' : yetmeyen === KISILER.length ? 'Bu, aşağıdaki dört kişinin hiçbirine yetmiyor.' : `Bu, aşağıdaki dört kişiden ${yetmeyen} tanesine yetmiyor.`}`;
  const cevre = yer.kb || yer.tur !== 'mahalle' ? '' : `<p>${yer.cevre > 0 ? `Sınırın 300 metre çevresinde park var. Bunlar mahalleye yazılsa kişi başına ${m2Yazi(yer.cevre)} düşerdi. O parkları komşu mahalleler de kullanıyor.` : 'Sınırın 300 metre çevresinde de haritada çizili park yok.'} ${atif('mahalleler', '300 metreye neden bakıyoruz?')}</p>`;
  return `<section class="ayr-bolum">${etiketSatiri}
    <h2 id="ayrinti-baslik" tabindex="-1">${yer.tur === 'genel' ? 'Şehirde sana ne kadar yer düşüyor?' : `${kacis(yer.ad)}: sana ne kadar yer düşüyor?`}</h2>
    <p class="giris">${ozetCumle}</p>
    ${ikincil ? `<p>Bu sayıda kent ormanları gibi, yürüyerek gitmesi zor yerler de var. ${atif('ikincil', 'Neler eklendi?')}</p>` : ''}
    ${cevre}${yer.durum === 'az' ? `<p>${azNufus(yer)}</p>` : ''}
    ${kisiKartlari(yer)}
    <div data-uclu>${kisiMetni()}${ucSahne(yer)}</div>
    <p class="kucuk-not">Kişiler temsili; ilçelerde kaç çocuk, yaşlı ya da engelli yaşadığına bakmadık. ${yer.tur === 'mahalle' ? 'En büyük karelerin kenarları çizime sığmıyor.' : ''}</p>
    ${hikayeDaveti(yer)}
  </section>`;
}

function bolumIlceler(yer) {
  const secili = yer.id;
  const sirali = [...ozet.ilceler].sort((a, b) => a.sira - b.sira);
  const [cok, az] = [sirali[0], sirali.at(-1)];
  const enCok = cok.kb;
  const cumle =
    secili === cok.id ? `Şehirde kişi başına en çok yeşil alan burada. En az olan ${az.ad} ile arasındaki fark ${m2Yazi(cok.kb - az.kb)}.`
    : secili === az.id ? `Şehirde kişi başına en az yeşil alan burada. En çok olan ${cok.ad} ile arasındaki fark ${m2Yazi(cok.kb - az.kb)}.`
    : yer.tur === 'ilce' ? `11 ilçe içinde ${yer.sira}. sırada. En çok olan ${cok.ad} ile arasında ${m2Yazi(cok.kb - yer.kb)}, en az olan ${az.ad} ile arasında ${m2Yazi(yer.kb - az.kb)} fark var.`
    : `En çok ${cok.ad}, en az ${az.ad}: arada ${m2Yazi(cok.kb - az.kb)} fark var.`;
  return `<section class="ayr-bolum">
    <h2>${yer.tur === 'ilce' ? `${yer.ad} şehirde nerede duruyor?` : '11 ilçe yan yana'}</h2>
    <p class="giris">${cumle}</p>
    <p>Çubuk kişi başına yeşil alanı gösteriyor. Kesik çizgi 11 ilçenin ortalaması: ${m2Yazi(ozet.ortalama)}. ${atif('yontem', 'Nasıl hesapladık?')}</p>
    <ol class="cubuklar" style="--ort:${((ozet.ortalama / enCok) * 100).toFixed(1)}%">${sirali
      .map((i) => `<li><button type="button" data-git="${i.id}"${i.id === secili ? ' aria-current="true"' : ''}><span class="cubuk__ad">${i.sira}. ${i.ad}</span><span class="cubuk__yol"><i style="width:${((i.kb / enCok) * 100).toFixed(1)}%;background:${renk(ilceTonu(i))}"></i></span><span class="cubuk__deger">${m2Yazi(i.kb)}</span></button></li>`)
      .join('')}</ol>
  </section>`;
}

const TAVAN = 10;
// Mahallenin 11 ilçedeki yeri: sıralanan bütün mahalleler ince çubuklar olarak, çoktan aza.
function bolumSehirde(m) {
  if (m.durum === 'dis') return '';
  const l = siralama.mahalleler;
  const n = l.length;
  const cok = l.filter((x) => x.kb > m.kb).length;
  const az = l.filter((x) => x.kb < m.kb).length;
  const x = m.m2 ? Math.min(n - 0.5, m.konum - 0.5) : n - ozet.parksizMahalle / 2;
  const cumle = m.m2
    ? `11 ilçedeki ${n} mahallenin ${cok ? `${cok} tanesinde` : 'hiçbirinde'} kişi başına buradan çok, ${az} tanesinde buradan az yeşil alan var.`
    : `11 ilçedeki ${n} mahallenin ${ozet.parksizMahalle} tanesinde park bulamadık. ${m.durum === 'sirali' ? 'Burası onlardan biri.' : 'Burada da park bulamadık.'}`;
  const ben = `${kacis(m.ad)}: ${m2Yazi(m.kb)}`;
  const cubuklar = l.map((y, i) => `<rect x="${i}" y="${(100 - Math.max(1.5, Math.min(100, (y.kb / TAVAN) * 100))).toFixed(1)}" width="1.05" height="100" fill="${y.m2 ? renk(Math.min(1, i / (mahalleTabani - 2))) : PARKSIZ}"/>`).join('');
  return `<section class="ayr-bolum">
    <h2>${kacis(m.ad)} şehirde nerede duruyor?</h2>
    <p class="giris">${cumle}</p>
    <div class="ufuk" style="--yer:${((x / n) * 100).toFixed(2)}%">
      <p class="ufuk__ben ${x / n > 0.5 ? 'ufuk__ben--sag' : ''}"><b>${ben}</b></p>
      <svg viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-hidden="true">${cubuklar}</svg>
    </div>
    <p class="ufuk__uc"><span>En çok<br><b>${kacis(ozet.enIyiMahalle.ad)}, ${ozet.enIyiMahalle.ilce}</b><br>${m2Yazi(ozet.enIyiMahalle.kb)}</span><span>En az<br><b>${ozet.parksizMahalle} mahalle</b><br>park bulamadık</span></p>
    <p class="kucuk-not">Her ince çubuk bir mahalle. ${TAVAN} m² üstündekileri aynı boyda kestik. ${atif('siralama', 'Sıralama nasıl yapıldı?')}</p>
  </section>`;
}

function bolumMahalleler(i, v) {
  const liste = v.mahalleler.filter((m) => m.durum === 'sirali').sort((a, b) => b.kb - a.kb || a.ad.localeCompare(b.ad, 'tr'));
  const en = 100 / liste.length;
  const ilk = liste[0];
  const ada = (a, b) => a.ad.localeCompare(b.ad, 'tr');
  const hepsi = [...liste, ...v.mahalleler.filter((m) => m.durum === 'az').sort(ada), ...v.mahalleler.filter((m) => m.durum === 'dis').sort(ada)];
  return `<section class="ayr-bolum">
    <h2>${i.ad} içinde mahalleler</h2>
    <p>Her çubuk, nüfusu 1.000 ve üstü bir mahalle. ${ilk.kb >= 1 ? `En çok yeşil alan ${kacis(ilk.ad)} mahallesinde: kişi başına ${m2Yazi(ilk.kb)}.` : ''} ${i.parksiz ? `Taradığımız ${i.taranan} mahallenin ${i.parksiz} tanesinde park bulamadık; oralarda yaklaşık ${yuvarla(i.parksizNufus)} kişi yaşıyor.` : 'Taradığımız her mahallede en az bir park var.'}</p>
    <div class="dizi" data-dizi>
      <span class="dizi__cizgi" style="bottom:${ozet.ortalama * (100 / TAVAN)}%"><b>11 ilçe ortalaması ${m2Yazi(ozet.ortalama)}</b></span>
      ${liste.map((m) => `<button type="button" tabindex="-1" aria-hidden="true" data-git="${i.id}/${m.id}" data-ipucu-m="${m.id}" class="${m.id === secim.mahalle ? 'dizi__ben' : ''}" style="width:${en}%"><i style="height:${Math.max(1.2, Math.min(100, (m.kb / TAVAN) * 100)).toFixed(1)}%;background:${mahalleDolgu(m)}"${m.kb > TAVAN ? ' class="kesik"' : ''}></i></button>`).join('')}
    </div>
    <p class="kucuk-not">${liste.some((m) => m.kb > TAVAN) ? `${TAVAN} m² üstündeki çubukları kestik; tepeleri açık renk. ` : ''}${i.parksizSirali ? 'En sağdaki ince çizgiler park bulamadığımız mahalleler. ' : ''}Bir çubuğa dokununca o mahalle açılır. ${atif('mahalleler', 'Hangi mahalleleri taradık?')}</p>
    <details class="aciklama"><summary>Tablo olarak gör</summary>
      <div class="tablo-kap"><table class="hrt-tablo"><thead><tr><th scope="col">Sıra</th><th scope="col">Mahalle</th><th scope="col">Kişi başına</th><th scope="col">Bir ağacı paylaşan</th><th scope="col">Nüfus</th><th scope="col">Yardım kaydı (1.000 kişide)</th></tr></thead>
      <tbody>${hepsi.map((m) => `<tr${m.id === secim.mahalle ? ' class="ben"' : ''}><td>${m.siraIlce ?? (m.durum === 'az' ? 'nüfus az' : 'taranmadı')}</td><th scope="row"><a href="#${i.id}/${m.id}">${kacis(m.ad)}</a></th>${m.durum === 'dis' ? '<td>–</td><td>–</td>' : `<td>${m2Yazi(m.kb)}</td><td>${kisiYazi(m.kb)}</td>`}<td>${sayi.format(m.nufus)}</td><td>${m.yb == null ? 'veri yok' : sayi.format(m.yb)}</td></tr>`).join('')}</tbody></table></div>
    </details>
  </section>`;
}

// Nüfus on eşit grup: her grubun mahallelerinde toplam yeşil alanın yüzde kaçı var?
function bolumDagilim() {
  const d = dagilim[ikincil ? 'ik' : 'ana'];
  const enCok = Math.round(d.gruplar[9]);
  const yari = Math.round(d.gruplar.slice(0, 5).reduce((t, x) => t + x, 0));
  const tavan = d.gruplar[9];
  const yuzde = (x) => (x > 0 && x < 1 ? '%1 altı' : `%${Math.round(x)}`);
  return `<section class="ayr-bolum">
    <h2>Yeşil alanın yüzde ${enCok}'${ek(enCok)}, nüfusun yüzde 10'unun mahallesinde</h2>
    <p class="giris">Yeşili en az olan mahallelerde yaşayan yarıya ise yalnızca yüzde ${yari}'${ek(yari)} düşüyor.</p>
    <p>Taradığımız mahalleleri yeşili en azdan en çoğa dizdik, nüfusu eşit on gruba ayırdık. Her çubuk, bir grubun mahallelerindeki yeşil alanın payı. ${atif('dagilim', 'Nasıl hesapladık?')}</p>
    <ol class="onlu">${d.gruplar.map((x, n) => `<li><span class="gorunmez">${n + 1}. grup: </span><b>${yuzde(x)}</b><i style="height:${((x / tavan) * 100).toFixed(1)}%"></i></li>`).join('')}</ol>
    <p class="ufuk__uc"><span>Yeşili en az olan yüzde 10</span><span>Yeşili en çok olan yüzde 10</span></p>
    <p class="kucuk-not">Eşit dağılsaydı her gruba yüzde 10 düşerdi. Parklar herkese açık; bu, yeşil alanın kimin mahallesinde olduğunu gösterir. 11 merkez ilçe için.</p>
  </section>`;
}

const GRUP_AD = ['En az', '2. grup', '3. grup', '4. grup', 'En çok'];
// Yukarı yeşil alan, aşağı yardım kaydı: iki ayrı ölçek, ortak bir çizgi.
function bolumYardim(yer) {
  const g = ozet.yardimGruplari;
  const [ilk, son] = [g[0], g[4]];
  const yb = siralama.yardim;
  const toplam = g.reduce((t, x) => t + x.kb * x.nufus, 0);
  const pay = (x) => Math.round((100 * x.kb * x.nufus) / toplam);
  const enKb = Math.max(...g.map((x) => x.kb));
  const enYb = Math.max(...yb);
  let cumle = '';
  let isaret = 0;
  if (yer.tur === 'mahalle') {
    isaret = yer.yg || 0;
    cumle = isaret ? `<b>${kacis(yer.ad)}</b> ${isaret === 1 ? 'yardım kaydı en az olan grupta' : isaret === 5 ? 'yardım kaydı en çok olan grupta' : `${isaret}. grupta`}: 1.000 kişide ${sayi.format(yer.yb)} kayıt, kişi başına ${m2Yazi(yer.kb)} yeşil alan.` : yer.durum === 'dis' ? 'Taramadığımız mahalleler bu gruplarda yok.' : yer.durum === 'az' ? "Nüfusu 1.000'in altındaki mahalleler bu gruplarda yok." : 'Bu mahallenin yardım kaydını bulamadık.';
  } else if (yer.tur === 'ilce') {
    const ml = ilceVerisi.get(yer.id).mahalleler.filter((m) => m.yg);
    const top = ml.reduce((t, m) => t + m.nufus, 0);
    const besinci = ml.filter((m) => m.yg === 5).reduce((t, m) => t + m.nufus, 0);
    const yuzde = Math.round((100 * besinci) / top);
    cumle = yuzde ? `<b>${yer.ad}</b> nüfusunun yaklaşık yüzde ${yuzde}'${ek(yuzde)} yardım kaydının en çok olduğu grupta yaşıyor.` : `<b>${yer.ad}</b> ilçesinde en çok yardım kaydı olan gruba giren mahalle yok.`;
  }
  return `<section class="ayr-bolum">
    <h2>${ikincil ? 'Uzak alanlar eklenince de fark kapanmıyor' : 'Yardım kaydı arttıkça yeşil alan azalıyor'}</h2>
    <p class="giris">Sosyal yardımın en çok ulaştığı mahallelerde kişi başına ${m2Yazi(son.kb)} yeşil alan düşüyor. En az ulaştığı mahallelerde ${m2Yazi(ilk.kb)}.</p>
    <p>Bu, ekonomik bir eşitsizliğe işaret ediyor. Belediye desteğinin en çok ulaştığı mahallelerde, ücretsiz dinlenecek yer de az. Yardım kaydı en çok olan gruba yeşil alanın yüzde ${pay(son)}'${ek(pay(son))}, en az olan gruba yüzde ${pay(ilk)}'${ek(pay(ilk))} düşüyor.</p>
    <p>11 ilçenin mahallelerini yardım kaydına göre dizdik, nüfusu eşit beş gruba ayırdık. ${atif('yardim', 'Yardım kaydı nedir?')}</p>
    ${ikincil ? '<p>Bu sayımda düşüş her adımda sürmüyor: birkaç büyük alan, bulunduğu grubun sayısını yükseltiyor.</p>' : ''}
    ${cumle ? `<p class="makas-ben">${cumle}</p>` : ''}
    <div class="makas">
      <p class="makas__baslik makas__baslik--yesil">Kişi başına yeşil alan</p>
      <ol>${g.map((x, n) => `<li${x.grup === isaret ? ' class="makas__ben"' : ''}>
        <span class="makas__ust"><b>${m2Yazi(x.kb)}</b><i style="height:${((x.kb / enKb) * 100).toFixed(1)}%"></i></span>
        <span class="makas__ad">${GRUP_AD[n]}</span>
        <span class="makas__alt"><i style="height:${((yb[n] / enYb) * 100).toFixed(1)}%"></i><b>${sayi.format(yb[n])}</b></span></li>`).join('')}</ol>
      <p class="makas__baslik">1.000 kişiye düşen yardım kaydı</p>
    </div>
    <h3>Kaç kişinin mahallesinde park bulamadık?</h3>
    <div class="yuzler">
      <div><p><b>Yardım kaydı en az olan grup</b><br>${ilk.parksiz ? `100 kişiden ${ilk.parksiz} tanesi.` : '100 kişiden hiçbiri.'}</p>${yuzKisi(ilk.parksiz)}</div>
      <div><p><b>Yardım kaydı en çok olan grup</b><br>100 kişiden ${son.parksiz} tanesi.</p>${yuzKisi(son.parksiz)}</div>
    </div>
    <p class="yuz-anahtar"><span><i class="isaret isaret--park"></i>mahallesinde park var</span><span><i class="isaret isaret--bosluk"></i>mahallesinde park bulamadık</span></p>
    <p class="kucuk-not">İki eşitsizlik aynı mahallelerde buluşuyor; biri diğerine yol açıyor demek değil. Her ilçenin içinde de aynı ölçüde görülmüyor. ${atif('yardim', 'Ne demek, ne demek değil?')}</p>
  </section>`;
}
// Yüzdenin "-i/-ü/-u/-ı" eki, okunuşuna göre.
const ek = (n) => (n % 10 ? ['', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u'][n % 10] : { 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı', 70: 'i', 80: 'i', 90: 'ı', 100: 'ü' }[n] || 'ı');

function bolumParklar(yer) {
  if (!yer.parklar?.length) return '';
  const enCok = yer.parklar[0][1];
  return `<section class="ayr-bolum">
    <h2>${ikincil ? 'En büyük yeşil alanlar' : 'En büyük parklar'}</h2>
    <p>Karelerin büyüklüğü ${ikincil ? 'yerin' : 'parkın'} alanını gösteriyor${yer.tur === 'mahalle' ? '; yalnızca mahallenin içinde kalan kısmı' : ''}. ${atif('sayilan', 'Neyi park saydık?')}</p>
    <ul class="parklar">${yer.parklar.map(([ad, m2]) => `<li><span class="parklar__kare"><i style="width:${Math.max(6, Math.sqrt(m2 / enCok) * 100).toFixed(1)}%"></i></span><b>${kacis(ad)}</b><span>${alanYazi(m2)}</span></li>`).join('')}</ul>
  </section>`;
}

let sonYer = null;
// Arka plan seçilen yere göre değişir; durum aynı kaldıkça yeniden çizilmez.
const zemin = document.createElement('div');
zemin.className = 'ayr-zemin';
zemin.setAttribute('aria-hidden', 'true');
function zeminiYaz(yer) {
  const durum = zeminDurumu(yer);
  if (ayrinti.dataset.zemin !== durum) {
    ayrinti.dataset.zemin = durum;
    zemin.innerHTML = `<div class="ayr-zemin__sahne">${zeminSahnesi(durum)}</div>`;
  }
  ayrinti.prepend(zemin);
}

function ayrintiYaz() {
  const i = secim.ilce && ilceBilgi(secim.ilce);
  const v = i && ilceVerisi.get(i.id);
  const m = secim.mahalle && v.mahalleler.find((x) => x.id === secim.mahalle);
  const yer = m ? { ...m, tur: 'mahalle', ilce: i, ustAd: `${i.ad} · mahalle` } : i ? { ...i, tur: 'ilce', ustAd: 'İlçe' } : { tur: 'genel', id: '', ad: '11 merkez ilçe', kb: ozet.ortalama, ustAd: 'İzmir' };
  sonYer = yer;
  ayrinti.innerHTML = `<div class="kap">
    ${bolumKisiler(yer)}
    ${m ? bolumSehirde(m) : bolumIlceler(yer)}
    ${i ? bolumMahalleler(i, v) : ''}
    ${bolumDagilim()}
    ${bolumYardim(yer)}
    ${bolumParklar(yer)}
    <section class="ayr-bolum ayr-not">
      <h2>Bu sayılara ne kadar güvenebilirsin?</h2>
      <p>Sayıları açık verilerden ve uydu taramasından kendimiz hesapladık. Yerinde kontrol yapmadık. Bulamadığımız parklar olabilir; gerçek değer biraz daha yüksek olabilir.</p>
      <ul class="atiflar">${[['yontem', 'Nasıl hesapladık?'], ['sayilan', 'Neyi park saydık?'], ['harita', 'Harita nasıl çizildi?'], ['sinirlar', 'Bu sayılar neyi göstermez?'], ['kaynaklar', 'Bütün kaynaklar']].map(([b, ad]) => `<li>${atif(b, ad)}</li>`).join('')}</ul>
      <p class="kucuk-not">Veri tarihi: ${ozet.tarih}. Harita verisi © OpenStreetMap katkıcıları (ODbL).</p>
      <p><button class="dugme dugme--cerceve" type="button" data-yukari>Haritaya dön</button></p>
    </section>
  </div>`;
  zeminiYaz(yer);
  figurleriBekle();
}

// Figürler çizim ekrana girince birer birer gelir.
let gozlemci;
function figurleriBekle() {
  gozlemci?.disconnect();
  const c = ayrinti.querySelector('[data-canli]'); // taranmamış mahallede çizim yok
  if (!c || hareketsiz()) return;
  c.classList.add('bekliyor');
  gozlemci = new IntersectionObserver(([k]) => {
    if (!k.isIntersecting) return;
    c.classList.replace('bekliyor', 'geliyor');
    gozlemci.disconnect();
  }, { threshold: 0.35 });
  gozlemci.observe(c);
}

function panelYaz() {
  const i = secim.ilce && ilceBilgi(secim.ilce);
  const m = secim.mahalle && ilceVerisi.get(i.id).mahalleler.find((x) => x.id === secim.mahalle);
  return m ? panelMahalle(i, m) : i ? panelIlce(i) : panelGenel();
}

// Dar ekranda haritanın altındaki düğmeler: bir üst yere dönüş ve ayrıntılara geçiş.
function seridiYaz(i, m) {
  const geri = serit.querySelector('[data-git]');
  geri.hidden = !i;
  geri.dataset.git = m ? i.id : '';
  geri.textContent = `← ${m ? i.ad : 'Bütün ilçeler'}`;
  bul('serit-ad').textContent = (m || i)?.ad ?? '';
}

// --- Seçim -------------------------------------------------------------------------------------
let istek = 0;
let sonTiklanan = null;
function ayrintiyaGit() {
  ayrinti.scrollIntoView({ behavior: hareketsiz() ? 'auto' : 'smooth' });
  document.getElementById('ayrinti-baslik').focus({ preventScroll: true });
}
// Dar ekranda bilgiler haritanın hemen altında başlar.
function paneleGit() {
  panel.scrollIntoView({ behavior: hareketsiz() ? 'auto' : 'smooth' });
  const h = panel.querySelector('h2');
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}
async function adrestenOku({ ilk = false } = {}) {
  const ben = ++istek;
  let [ilce = '', mahalle = ''] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (!ilceBilgi(ilce)) ilce = '';
  if (ilce) {
    try {
      await ilceYukle(ilce);
    } catch {
      ilce = '';
      durum.textContent = 'İlçenin mahalleleri açılamadı. Biraz sonra yeniden dener misin?';
    }
    if (ben !== istek) return; // bu arada başka bir yer seçildi
  }
  if (!ilce || !ilceVerisi.get(ilce).mahalleler.some((m) => m.id === mahalle && m.nufus)) mahalle = '';
  secim = { ilce: ilce || null, mahalle: mahalle || null };
  ipucu.hidden = true;
  const i = ilce && ilceBilgi(ilce);
  const m = mahalle && ilceVerisi.get(ilce).mahalleler.find((x) => x.id === mahalle);
  const odak = panel.contains(document.activeElement);
  panel.innerHTML = panelYaz();
  panel.scrollTop = 0;
  seridiYaz(i, m);
  mahalleleriCiz();
  git(ilk);
  const asagida = ayrinti.contains(sonTiklanan);
  const panelden = odak && !genis.matches && panel.getBoundingClientRect().top < 0;
  sonTiklanan = null;
  ayrintiYaz();
  // Ayrıntıların içinden seçildiyse yeni yerin ayrıntısı baştan gösterilir.
  if (asagida) ayrintiyaGit();
  else if (panelden) panel.scrollIntoView();
  if (odak) panel.querySelector('h2[tabindex], button')?.focus({ preventScroll: true });
  const yer = m || i;
  if (yer && !ilk) durum.textContent = `${yer.ad} seçildi. ${yer.durum === 'dis' ? 'Bu mahalleyi taramadık.' : agacBasinaKisi(yer.kb) == null ? 'Sınırları içinde park bulamadık.' : `Bir ağacı ${kisiYazi(yer.kb)} paylaşıyor.`}`;
}

const sec = (hedef) => {
  if (decodeURIComponent(location.hash.slice(1)) === hedef) return;
  if (hedef) location.hash = hedef;
  else {
    history.pushState(null, '', location.pathname + location.search);
    adrestenOku();
  }
};

// Haritada yalnız ad; ayrıntıdaki çubuklarda bilgi de yazar.
function ipucuGoster(olay, o, ilceId, yalnizAd = false) {
  if (olay.pointerType === 'touch') return;
  const deger = agacBasinaKisi(o.kb) == null ? 'Taradık, park bulamadık' : `Bir ağacı ${kisiYazi(o.kb)} paylaşıyor`;
  const satirlar =
    o.durum === 'dis' ? ['Taramadık: merkezin dışında', `Nüfus ${sayi.format(o.nufus)}`]
    : o.durum === 'bos' ? ['Kayıtlı nüfus yok']
    : o.durum === 'az' ? [deger, `Nüfus ${sayi.format(o.nufus)}: sıralamada yok`]
    : [deger, ilceId ? `${ilceBilgi(ilceId).ad} içinde ${o.m2 ? `${o.siraIlce}. sırada` : 'son sırada'}` : `11 ilçe içinde ${o.sira}. sırada`];
  ipucu.innerHTML = `<b>${kacis(o.ad)}</b>${(yalnizAd ? [] : satirlar).map((x) => `<span>${x}</span>`).join('')}`;
  ipucu.hidden = false;
  const { width, height } = ipucu.getBoundingClientRect();
  ipucu.style.left = `${Math.min(window.innerWidth - width - 8, olay.clientX + 14)}px`;
  ipucu.style.top = `${Math.max(8, olay.clientY - height - 12)}px`;
}

function olaylariKur() {
  gezinmeyiKur();
  genis.addEventListener('change', () => {
    paneliYerlestir();
    git(true);
  });
  svg.addEventListener('click', (olay) => {
    const { ilce, mahalle } = olay.target.dataset;
    if (mahalle) {
      if (ilceVerisi.get(secim.ilce).mahalleler.find((m) => m.id === mahalle).nufus) sec(`${secim.ilce}/${mahalle}`);
    } else if (ilce) sec(ilce);
    else sec(secim.mahalle ? secim.ilce : '');
  });
  svg.addEventListener('pointermove', (olay) => {
    if (svg.classList.contains('hrt--surukle')) {
      ipucu.hidden = true;
      return;
    }
    const { ilce, mahalle } = olay.target.dataset;
    const m = mahalle && ilceVerisi.get(secim.ilce).mahalleler.find((x) => x.id === mahalle);
    if (m) ipucuGoster(olay, m, secim.ilce, true);
    else if (ilce) ipucuGoster(olay, ilceBilgi(ilce), null, true);
    else ipucu.hidden = true;
  });
  svg.addEventListener('pointerleave', () => (ipucu.hidden = true));
  ayrinti.addEventListener('pointermove', (olay) => {
    const c = olay.target.closest('[data-ipucu-m]');
    if (c) ipucuGoster(olay, ilceVerisi.get(secim.ilce).mahalleler.find((m) => m.id === c.dataset.ipucuM), secim.ilce);
    else ipucu.hidden = true;
  });
  ayrinti.addEventListener('pointerleave', () => (ipucu.hidden = true));
  document.addEventListener('click', (olay) => {
    const d = olay.target.closest('button, a');
    if (!d) return;
    sonTiklanan = d;
    if (d.dataset.bakan) {
      bakan = d.dataset.bakan;
      for (const b of ayrinti.querySelectorAll('[data-bakan]')) b.setAttribute('aria-pressed', String(b === d));
      ayrinti.querySelector('[data-uclu]').innerHTML = kisiMetni() + ucSahne(sonYer);
      durum.textContent = `${d.querySelector('b').textContent} seçildi. Karşılaştırma değişti.`;
    } else if (d.dataset.git != null) sec(d.dataset.git);
    else if (d.dataset.incele != null) serit.contains(d) ? paneleGit() : ayrintiyaGit();
    else if (d.dataset.yukari != null) window.scrollTo({ top: 0, behavior: hareketsiz() ? 'auto' : 'smooth' });
  });
  sayim.addEventListener('change', (olay) => {
    ikincil = olay.target.value === 'ikincil';
    bul('sayim-not').hidden = !ikincil;
    gorunumuKur();
    boya();
    const kaydirma = panel.scrollTop;
    panel.innerHTML = panelYaz();
    panel.scrollTop = kaydirma;
    ayrintiYaz();
    if (gezildi) etiketleriYenile(); // elle açılan görünüm bozulmaz
    else git();
    durum.textContent = ikincil ? 'Uzak yeşil alanlar da sayılıyor. Harita ve sıralama değişti.' : 'Yalnız parklar sayılıyor. Harita ve sıralama değişti.';
  });
  panel.addEventListener('change', (olay) => {
    if (olay.target.matches('[data-mahalle-sec]')) sec(olay.target.value ? `${secim.ilce}/${olay.target.value}` : secim.ilce);
  });
  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && secim.ilce && !olay.defaultPrevented && window.scrollY < window.innerHeight / 2) sec(secim.mahalle ? secim.ilce : '');
  });
  window.addEventListener('hashchange', () => adrestenOku());
  window.addEventListener('popstate', () => { if (!location.hash) adrestenOku(); });
  let boyut = '';
  new ResizeObserver(() => {
    const yeni = `${sahne.clientWidth}x${sahne.clientHeight}`;
    if (boyut && yeni !== boyut) git(true);
    boyut = yeni;
  }).observe(sahne);
}

try {
  [ham.ozet, ham.siralama, dagilim] = await Promise.all(['ozet.json', 'siralama.json', 'dagilim.json'].map((d) => veriyiYukle(new URL(d, VERI))));
  cevre = await veriyiYukle(new URL('cevre.json', VERI)).catch(() => null);
  sahne.classList.toggle('sahne-harita--cevreli', Boolean(cevre));
  gorunumuKur();
  for (const o of [sayim, yakin, serit]) o.hidden = false;
  haritayiKur();
  olaylariKur();
  await adrestenOku({ ilk: true });
  if (!hareketsiz()) svg.classList.add('hrt--acilis');
} catch (hata) {
  console.error(hata);
  panel.innerHTML = '<h2>Harita açılamadı</h2><p>Biraz sonra yeniden dener misin?</p>';
}
