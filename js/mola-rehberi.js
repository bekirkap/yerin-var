// Mola rehberi: bingo kutuları. İşaretler yalnızca sayfa açıkken durur; hiçbir yere kaydedilmez.
import { veriyiYukle, kacis } from './ilce.js';
import './arka-plan.js';

const SIRALAR = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

const bolum = document.querySelector('[data-bingo]');
if (bolum) kur();

async function kur() {
  const liste = bolum.querySelector('[data-bingo-liste]');
  const durum = bolum.querySelector('[data-bingo-durum]');
  try {
    const { kutular } = await veriyiYukle(bolum.dataset.bingo);
    liste.innerHTML = kutular.map((k) => `<button class="bingo__kutu" type="button" aria-pressed="false">${kacis(k)}</button>`).join('');
  } catch {
    liste.innerHTML = '<p>Bingo kutuları yüklenemedi.</p>';
    return;
  }
  const dugmeler = [...liste.children];
  liste.addEventListener('click', (olay) => {
    const dugme = olay.target.closest('button');
    if (!dugme) return;
    dugme.setAttribute('aria-pressed', dugme.getAttribute('aria-pressed') !== 'true');
    const secili = dugmeler.map((d) => d.getAttribute('aria-pressed') === 'true');
    durum.textContent = SIRALAR.some((s) => s.every((i) => secili[i])) ? 'Bingo!' : '';
  });
}
