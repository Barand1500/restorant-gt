import { adminHeaders, adminJsonFetch } from '@/admin/ortak/api/adminFetch';

export type YetkiKodu =
  | 'goruntuleme'
  | 'ekleme'
  | 'duzenleme'
  | 'silme'
  | 'kullanici_yonetimi';

/** Eski sürümlerde kaldırılmış yetkiler — matriste gösterilmez */
const KALDIRILAN_YETKILER = new Set([
  'yayinlama',
  'dosya_yukleme',
  'seo_duzenleme',
  'tema_duzenleme',
]);

export const YETKI_ETIKETLERI: Record<YetkiKodu, string> = {
  goruntuleme: 'Görüntüleme',
  ekleme: 'Ekleme',
  duzenleme: 'Düzenleme',
  silme: 'Silme',
  kullanici_yonetimi: 'Kullanıcı Yönetimi',
};

const GECERLI_YETKI_KODLARI: YetkiKodu[] = [
  'goruntuleme',
  'ekleme',
  'duzenleme',
  'silme',
  'kullanici_yonetimi',
];

export const GECERLI_YETKI_LISTESI: YetkiTanimi[] = GECERLI_YETKI_KODLARI.map((kod) => ({
  kod,
  etiket: YETKI_ETIKETLERI[kod],
}));

export function gecerliYetkiMi(kod: string): kod is YetkiKodu {
  return GECERLI_YETKI_KODLARI.includes(kod as YetkiKodu);
}

export function rollerTemizle(roller: RolTanimi[]): RolTanimi[] {
  return roller.map((rol) => {
    let temizSayfalar: Record<string, YetkiKodu[]> | undefined;
    if (rol.sayfaYetkileri) {
      temizSayfalar = {};
      for (const [sayfaId, liste] of Object.entries(rol.sayfaYetkileri)) {
        temizSayfalar[sayfaId] = (liste ?? []).filter(
          (y) => !KALDIRILAN_YETKILER.has(y) && gecerliYetkiMi(y)
        );
      }
    }
    return {
      ...rol,
      yetkiler: rol.yetkiler.filter(
        (y) => !KALDIRILAN_YETKILER.has(y) && gecerliYetkiMi(y)
      ),
      ...(temizSayfalar ? { sayfaYetkileri: temizSayfalar } : {}),
    };
  });
}

export interface RolTanimi {
  kod: string;
  baslik: string;
  aciklama: string;
  yetkiler: YetkiKodu[];
  sayfaYetkileri?: Record<string, YetkiKodu[]>;
  sistemRolu?: boolean;
}

const SAYFA_YETKILERI_STORAGE_KEY = 'gt_admin_rol_sayfa_yetkileri';

export function sayfaYetkileriYukle(): Record<string, Record<string, YetkiKodu[]>> {
  try {
    const ham = localStorage.getItem(SAYFA_YETKILERI_STORAGE_KEY);
    if (!ham) return {};
    const veri = JSON.parse(ham) as unknown;
    return veri && typeof veri === 'object' ? (veri as Record<string, Record<string, YetkiKodu[]>>) : {};
  } catch {
    return {};
  }
}

export function sayfaYetkileriSakla(roller: RolTanimi[]) {
  try {
    const harita: Record<string, Record<string, YetkiKodu[]>> = {};
    for (const r of roller) {
      if (r.sayfaYetkileri) harita[r.kod] = r.sayfaYetkileri;
    }
    localStorage.setItem(SAYFA_YETKILERI_STORAGE_KEY, JSON.stringify(harita));
  } catch {
    // depolama hatası akışı bozmasın
  }
}

export interface YetkiTanimi {
  kod: YetkiKodu;
  etiket: string;
}

export async function adminRolleriGetir(): Promise<{ roller: RolTanimi[]; yetkiler: YetkiTanimi[] }> {
  const veri = await adminJsonFetch<{ roller?: RolTanimi[]; yetkiler?: YetkiTanimi[] }>('/roller', {
    headers: adminHeaders(),
  });
  return {
    roller: veri.roller ?? [],
    yetkiler: veri.yetkiler ?? GECERLI_YETKI_LISTESI,
  };
}

export async function adminRolleriKaydet(
  roller: RolTanimi[]
): Promise<{ roller: RolTanimi[]; yetkiler: YetkiTanimi[] }> {
  return adminJsonFetch('/roller', {
    method: 'PUT',
    headers: adminHeaders(),
    body: JSON.stringify({ roller }),
  });
}

export function baslikdanKodUret(baslik: string, mevcutKodlar: string[]): string {
  const temiz = baslik
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  let kod = temiz || 'YENI_ROL';
  if (!mevcutKodlar.includes(kod)) return kod;
  let sayac = 2;
  while (mevcutKodlar.includes(`${kod}_${sayac}`)) sayac += 1;
  return `${kod}_${sayac}`;
}
