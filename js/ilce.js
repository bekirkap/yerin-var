// Birkaç sayfanın ortak kullandığı küçük yardımcılar: sayı biçimi, metin kaçışı, veri okuma.
export const sayi = new Intl.NumberFormat('tr-TR');
export const kacis = (metin) => String(metin).replace(/[&<>"]/g, (h) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[h]);

export async function veriyiYukle(adres) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error(String(yanit.status));
  return yanit.json();
}
