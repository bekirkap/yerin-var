// Hikâye satırı: Hikâyeler sayfası ve formun sonundaki önizleme aynı satırı kullanır.
// h: { alinti, ilce, mahalle, tanim, foto, fotoAciklama, fotoKimligi, temsili }
import { kacis } from './ilce.js';

const UZUN = 220; // bundan uzun hikâye daha küçük yazıyla dizilir

export function hikayeSatiri(h, { kok = '', etiket = 'li' } = {}) {
  const foto = h.foto
    ? `<img src="${kacis(/^(blob:|data:image\/)/.test(h.foto) ? h.foto : kok + h.foto)}" alt="${kacis(h.fotoAciklama || 'Hikâyeyi anlatanın eklediği fotoğraf.')}">`
    : '';
  const yer = [h.mahalle && `${h.mahalle} Mahallesi`, h.ilce === 'Başka bir ilçe' ? 'İzmir' : h.ilce].filter(Boolean).join(', ');
  return `<${etiket} class="hikaye">
    <div class="hikaye__metin">
      <blockquote${h.alinti.length > UZUN ? ' class="hikaye__uzun"' : ''}>${kacis(h.alinti)}</blockquote>
      <p class="hikaye__kim"><b>${kacis(yer)}</b>${h.tanim ? `<span>${kacis(h.tanim)}</span>` : ''}${h.temsili ? '<span>Temsilî hikâye</span>' : ''}</p>
    </div>
    ${foto || h.fotoKimligi ? `<div class="hikaye__foto"${foto ? '' : ` data-foto-kimligi="${kacis(h.fotoKimligi)}"`}>${foto}</div>` : ''}
  </${etiket}>`;
}
