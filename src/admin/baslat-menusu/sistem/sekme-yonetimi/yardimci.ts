export type SekmeYukseklik = 'kucuk' | 'orta' | 'buyuk';
export type VarsayilanAcilis = 'tek-sekme' | 'yeni-sekme';
export type SekmeGorunumModu = 'isim' | 'ikon' | 'ikon-isim';
export type SekmeYerlesim = 'dikdortgen' | 'kare';

export type SekmeAramaGorunum = 'ikon' | 'input';
export type BaslatMenuTasarim = 'klasik' | 'modern';
export type BaslatMenuKategoriGorunum = 'kare' | 'dikdortgen';
export type BaslatMenuKutuBoyutu = 'kucuk' | 'orta' | 'buyuk';

export interface SekmePanelAyarlari {
  sekmeYukseklik: SekmeYukseklik;
  hoverOnizleme: boolean;
  varsayilanAcilis: VarsayilanAcilis;
  yanYanaAcilabilir: boolean;
  surukleAyirPencere: boolean;
  sekmeGorunumModu: SekmeGorunumModu;
  sekmeYerlesim: SekmeYerlesim;
  sekmeAramaAktif: boolean;
  sekmeAramaGorunum: SekmeAramaGorunum;
  baslatMenuTasarim: BaslatMenuTasarim;
  baslatMenuKategoriGorunum: BaslatMenuKategoriGorunum;
  baslatMenuKutuBoyutu: BaslatMenuKutuBoyutu;
}

export const VARSAYILAN_SEKME_AYARLARI: SekmePanelAyarlari = {
  sekmeYukseklik: 'orta',
  hoverOnizleme: false,
  varsayilanAcilis: 'yeni-sekme',
  yanYanaAcilabilir: true,
  surukleAyirPencere: true,
  sekmeGorunumModu: 'ikon-isim',
  sekmeYerlesim: 'dikdortgen',
  sekmeAramaAktif: false,
  sekmeAramaGorunum: 'ikon',
  baslatMenuTasarim: 'klasik',
  baslatMenuKategoriGorunum: 'kare',
  baslatMenuKutuBoyutu: 'orta',
};

const STORAGE_KEY = 'ap-sekme-panel-ayarlari';

let aktifKullaniciId: string | null = null;

export function sekmeAyarlariKullaniciAyarla(kullaniciId: string | number) {
  aktifKullaniciId = String(kullaniciId);
  eskiAnahtardanTasi();
}

function depolamaAnahtari() {
  return aktifKullaniciId ? `${STORAGE_KEY}_${aktifKullaniciId}` : STORAGE_KEY;
}

function eskiAnahtardanTasi() {
  if (!aktifKullaniciId) return;
  const yeni = depolamaAnahtari();
  if (localStorage.getItem(yeni)) return;
  const eski = localStorage.getItem(STORAGE_KEY);
  if (eski) localStorage.setItem(yeni, eski);
}

/** Birleştirilmiş sekmeler için Chrome tarzı yan yana split (en fazla 2 panel). */
export function splitSekmeleriHesapla<T extends { id: string; grupId?: string }>(
  sekmeler: T[],
  aktifSekme: T | undefined,
  yanYanaAcilabilir: boolean
): T[] | null {
  if (!yanYanaAcilabilir || !aktifSekme?.grupId) return null;

  const sirali = sekmeler.filter((s) => s.grupId === aktifSekme.grupId);
  if (sirali.length < 2) return null;
  if (sirali.length === 2) return sirali;

  const aktifIdx = sirali.findIndex((s) => s.id === aktifSekme.id);
  if (aktifIdx < 0) return sirali.slice(0, 2);

  const komsuIdx = aktifIdx === 0 ? 1 : aktifIdx - 1;
  return [sirali[aktifIdx], sirali[komsuIdx]];
}

export function sekmeAyarlariOku(): SekmePanelAyarlari {
  try {
    eskiAnahtardanTasi();
    const ham = localStorage.getItem(depolamaAnahtari());
    if (!ham) return { ...VARSAYILAN_SEKME_AYARLARI };
    const parsed = JSON.parse(ham) as Partial<SekmePanelAyarlari> & { grupDavranisi?: string };
    const { grupDavranisi: _eski, ...gerisi } = parsed;
    return { ...VARSAYILAN_SEKME_AYARLARI, ...gerisi, hoverOnizleme: false };
  } catch {
    return { ...VARSAYILAN_SEKME_AYARLARI };
  }
}

export function sekmeAyarlariKaydet(ayarlar: SekmePanelAyarlari, sunucuya = false) {
  localStorage.setItem(depolamaAnahtari(), JSON.stringify(ayarlar));
  if (sunucuya) {
    void import('@/admin/ortak/api/kullaniciAyarlariApi')
      .then(({ sekmeAyarlariKaydetApi }) => sekmeAyarlariKaydetApi(ayarlar))
      .catch(() => {});
  }
}

export function sekmeAyarlariLogOzeti(ayarlar: SekmePanelAyarlari): string {
  const gorunum: Record<SekmeGorunumModu, string> = {
    'ikon-isim': 'İkon + İsim',
    isim: 'Sadece İsim',
    ikon: 'Sadece İkon',
  };
  const boyut: Record<SekmeYukseklik, string> = {
    kucuk: 'Küçük',
    orta: 'Orta',
    buyuk: 'Büyük',
  };
  const acilis =
    ayarlar.varsayilanAcilis === 'yeni-sekme'
      ? 'her seferinde yeni sekme aç'
      : 'aynı modülde mevcut sekmeyi kullan';
  const yerlesim = ayarlar.sekmeYerlesim === 'kare' ? 'kare (dikey)' : 'dikdörtgen (üst çubuk)';
  const parcalar = [
    `görünüm: ${gorunum[ayarlar.sekmeGorunumModu]}`,
    `yerleşim: ${yerlesim}`,
    `boyut: ${boyut[ayarlar.sekmeYukseklik]}`,
    `varsayılan açılış: ${acilis}`,
    ayarlar.yanYanaAcilabilir ? 'yan yana sekme açık' : 'yan yana sekme kapalı',
    ayarlar.surukleAyirPencere ? 'sürükleyerek ayırma açık' : 'sürükleyerek ayırma kapalı',
    ayarlar.sekmeAramaAktif ? 'sekme araması açık' : 'sekme araması kapalı',
  ];
  return `Sekme Yönetimi sayfasında sekme paneli ayarlarını kaydetti (${parcalar.join(', ')})`;
}

export function sekmeYukseklikCss(ayar: SekmeYukseklik) {
  switch (ayar) {
    case 'kucuk':
      return { height: '1.75rem', fontSize: '0.6875rem', padding: '0.25rem 0.5rem' };
    case 'buyuk':
      return { height: '2.5rem', fontSize: '0.875rem', padding: '0.5rem 0.875rem' };
    default:
      return { height: '2rem', fontSize: '0.75rem', padding: '0.375rem 0.75rem' };
  }
}
