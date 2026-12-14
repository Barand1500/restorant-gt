export interface GorevKaydi {
  id: string;
  baslik: string;
  baslangicTarih?: string;
  bitisTarih?: string;
  etiket?: string;
  onemli: boolean;
  tamamlandi: boolean;
  olusturan?: string;
  olusturanAd?: string;
  olusturma: string;
}

export function basHarflerOlustur(ad?: string): string {
  const temiz = (ad ?? '').trim();
  if (!temiz) return 'KL';
  const parcalar = temiz.split(/\s+/).filter(Boolean);
  if (parcalar.length >= 2) {
    return `${parcalar[0].charAt(0)}${parcalar[parcalar.length - 1].charAt(0)}`.toLocaleUpperCase('tr-TR');
  }
  const ilk = parcalar[0];
  if (ilk.includes('@')) {
    const yerel = ilk.split('@')[0];
    return yerel.slice(0, 2).toLocaleUpperCase('tr-TR') || 'KL';
  }
  return ilk.slice(0, 2).toLocaleUpperCase('tr-TR');
}

const GOREV_DEPO_ANAHTARI = 'ap-yapilacaklar-gorevler-v1';
const ETIKET_DEPO_ANAHTARI = 'ap-yapilacaklar-etiketler-v1';

export const TAKVIM_AYLAR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

export const TAKVIM_GUNLER_PAZAR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] as const;
export const TAKVIM_GUNLER_PAZARTESI = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'] as const;

export function gorevleriOku(): GorevKaydi[] {
  try {
    const raw = localStorage.getItem(GOREV_DEPO_ANAHTARI);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function gorevleriKaydet(liste: GorevKaydi[]): void {
  try {
    localStorage.setItem(GOREV_DEPO_ANAHTARI, JSON.stringify(liste));
  } catch {
    /* yoksay */
  }
}

export function etiketleriOku(): string[] {
  try {
    const raw = localStorage.getItem(ETIKET_DEPO_ANAHTARI);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function etiketleriKaydet(etiketler: string[]): void {
  try {
    localStorage.setItem(ETIKET_DEPO_ANAHTARI, JSON.stringify(etiketler));
  } catch {
    /* yoksay */
  }
}

export function tarihAnahtariOlustur(yil: number, ay0Tabanli: number, gun: number): string {
  const m = String(ay0Tabanli + 1).padStart(2, '0');
  const d = String(gun).padStart(2, '0');
  return `${yil}-${m}-${d}`;
}

export function tarihAraligindaMi(tarih: string, baslangic?: string, bitis?: string): boolean {
  if (!baslangic) return false;
  const son = bitis || baslangic;
  const [minT, maxT] = baslangic <= son ? [baslangic, son] : [son, baslangic];
  return tarih >= minT && tarih <= maxT;
}

export function kisaTarihEtiketi(anahtar: string): string {
  const [y, m, d] = anahtar.split('-').map(Number);
  if (!y || !m || !d) return anahtar;
  return `${d} ${TAKVIM_AYLAR[m - 1] ?? ''}`;
}

export function gorevTarihMetni(gorev: GorevKaydi): string {
  if (!gorev.baslangicTarih) return '';
  if (!gorev.bitisTarih || gorev.bitisTarih === gorev.baslangicTarih) {
    return kisaTarihEtiketi(gorev.baslangicTarih);
  }
  return `${kisaTarihEtiketi(gorev.baslangicTarih)} – ${kisaTarihEtiketi(gorev.bitisTarih)}`;
}

export interface TakvimHucresi {
  anahtar: string;
  yil: number;
  ay: number;
  gun: number;
  ayIcinde: boolean;
}

export function aylikTakvimIzgarasi(yil: number, ay0Tabanli: number, haftaninIlkGunu: 'pazar' | 'pazartesi'): TakvimHucresi[] {
  const ilkTarih = new Date(yil, ay0Tabanli, 1);
  const ilkHaftaGunu = ilkTarih.getDay();
  const geriKayma = haftaninIlkGunu === 'pazar' ? ilkHaftaGunu : ilkHaftaGunu === 0 ? 6 : ilkHaftaGunu - 1;
  const hucreSayisi = 42;
  const baslangic = new Date(yil, ay0Tabanli, 1 - geriKayma);

  const hucreler: TakvimHucresi[] = [];
  for (let i = 0; i < hucreSayisi; i++) {
    const d = new Date(baslangic.getFullYear(), baslangic.getMonth(), baslangic.getDate() + i);
    const hy = d.getFullYear();
    const ha = d.getMonth();
    const hg = d.getDate();
    hucreler.push({
      anahtar: tarihAnahtariOlustur(hy, ha, hg),
      yil: hy,
      ay: ha,
      gun: hg,
      ayIcinde: hy === yil && ha === ay0Tabanli,
    });
  }
  return hucreler;
}
