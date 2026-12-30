// Telefonda açılır menü. Betik çalışmazsa menü zaten açık görünür (yerlesim.css).
(() => {
  const dugme = document.querySelector('.menu-dugme');
  const menu = document.getElementById('menu');
  if (!dugme || !menu) return;

  const acikMi = () => dugme.getAttribute('aria-expanded') === 'true';
  const ayarla = (acik) => {
    dugme.setAttribute('aria-expanded', String(acik));
    menu.classList.toggle('menu--acik', acik);
  };

  dugme.addEventListener('click', () => ayarla(!acikMi()));

  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && acikMi()) {
      ayarla(false);
      dugme.focus();
    }
  });

  // Geniş ekrana geçince telefon menüsü açık kalmasın.
  window.matchMedia('(min-width: 56rem)').addEventListener('change', () => ayarla(false));
})();
