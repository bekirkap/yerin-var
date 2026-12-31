// Arka plan çizimi (data-arka): sayfa kaydıkça ondan yavaş kayar.
// "Hareketi durdur" açıkken ve hareketi azaltmayı seçmiş cihazlarda olduğu yerde durur:
// ikisi de <html>'deki "ruzgar-durdu" sınıfından anlaşılır (ruzgar.js).
const katman = document.querySelector('[data-arka]');
if (katman) kur();

function kur() {
  const EN_COK_HIZ = 0.35; // sayfanın hızına oranı
  const kok = document.documentElement;
  const ic = katman.firstElementChild;
  let yol = 0;
  let sayfa = 1;
  let bekliyor = false;

  const olc = () => {
    sayfa = Math.max(1, kok.scrollHeight - window.innerHeight);
    yol = Math.max(0, Math.min(ic.offsetHeight - katman.offsetHeight, sayfa * EN_COK_HIZ));
  };
  const ciz = () => {
    bekliyor = false;
    if (kok.classList.contains('ruzgar-durdu')) return;
    const oran = Math.min(1, Math.max(0, window.scrollY / sayfa));
    ic.style.transform = `translate3d(0, ${(-oran * yol).toFixed(1)}px, 0)`;
  };
  const iste = () => {
    if (bekliyor) return;
    bekliyor = true;
    requestAnimationFrame(ciz);
  };

  olc();
  ciz();
  window.addEventListener('scroll', iste, { passive: true });
  // Hikâyeler sonradan gelir, yazı tipi sayfayı uzatır: boy değişince yeniden ölç.
  new ResizeObserver(() => { olc(); iste(); }).observe(document.body);
  new MutationObserver(iste).observe(kok, { attributes: true, attributeFilter: ['class'] });
}
