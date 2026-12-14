import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import {
  RolKartlari,
  RolMatrisi,
  rolSilinebilirMi,
  YETKI_SAYFALARI,
  type YeniRolTaslak,
} from '@/admin/baslat-menusu/musteri-ajans/roller/bilesenler/RolBilesenleri';
import { RolDuzenleModal } from '@/admin/baslat-menusu/musteri-ajans/roller/bilesenler/RolDuzenleModal';
import { RolSilModal } from '@/admin/baslat-menusu/musteri-ajans/roller/bilesenler/RolSilModal';
import { AdminPanelKarti } from '@/admin/ortak/AdminBilesenleri';
import { useAuth } from '@/baglamlar/AuthContext';
import { useKaydedilmemisBildirim } from '@/baglamlar/AdminUyariBildirimContext';
import { useModulAksiyonlari, useAdminLogMesaji } from '@/kancalar/useModulAksiyonlari';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { logMesaj } from '@/admin/ortak/logMesajiYardimci';
import {
  adminRolleriGetir,
  adminRolleriKaydet,
  baslikdanKodUret,
  GECERLI_YETKI_LISTESI,
  rollerTemizle,
  sayfaYetkileriSakla,
  sayfaYetkileriYukle,
  type RolTanimi,
  type YetkiKodu,
} from '@/admin/baslat-menusu/musteri-ajans/roller/api';

type RollerSekme = 'matris' | 'tanimlar';

function sayfaYetkiHaritasiEsitMi(
  a?: Record<string, YetkiKodu[]>,
  b?: Record<string, YetkiKodu[]>
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  const aAnahtarlar = Object.keys(a);
  const bAnahtarlar = Object.keys(b);
  if (aAnahtarlar.length !== bAnahtarlar.length) return false;
  return aAnahtarlar.every((k) => {
    const l1 = a[k] ?? [];
    const l2 = b[k] ?? [];
    return l1.length === l2.length && l1.every((v, idx) => v === l2[idx]);
  });
}

function rollerEsitMi(a: RolTanimi[], b: RolTanimi[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((rol, i) => {
    const diger = b[i];
    if (rol.kod !== diger.kod || rol.baslik !== diger.baslik || rol.aciklama !== diger.aciklama) {
      return false;
    }
    if (rol.yetkiler.length !== diger.yetkiler.length) return false;
    if (!rol.yetkiler.every((y, j) => y === diger.yetkiler[j])) return false;
    return sayfaYetkiHaritasiEsitMi(rol.sayfaYetkileri, diger.sayfaYetkileri);
  });
}

function sayfaYetkileriBirlestir(
  roller: RolTanimi[],
  kayitliHarita: Record<string, Record<string, YetkiKodu[]>>
): RolTanimi[] {
  return roller.map((rol) => {
    const sayfaYetkileri = rol.sayfaYetkileri ?? kayitliHarita[rol.kod];
    if (!sayfaYetkileri) return rol;
    return { ...rol, sayfaYetkileri };
  });
}

export function RollerSayfasi() {
  const logMesajiAyarla = useAdminLogMesaji();
  const { kullanici } = useAuth();
  const [taslakRoller, setTaslakRoller] = useState<RolTanimi[]>([]);
  const [kayitliRoller, setKayitliRoller] = useState<RolTanimi[]>([]);
  const yetkiler = GECERLI_YETKI_LISTESI;
  const [aktifSekme, setAktifSekme] = useState<RollerSekme>('matris');
  const [seciliSayfaId, setSeciliSayfaId] = useState<string>('__tumu__');
  const [sayfaArama, setSayfaArama] = useState('');
  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState('');
  const [yeniRolTaslak, setYeniRolTaslak] = useState<YeniRolTaslak | null>(null);
  const [duzenleRol, setDuzenleRol] = useState<RolTanimi | null>(null);
  const [silModalAcik, setSilModalAcik] = useState(false);
  const [seciliRolKod, setSeciliRolKod] = useState<string | null>(null);
  const kayitliRef = useRef<RolTanimi[]>([]);

  const yetkili = kullanici?.rol === 'SUPER_ADMIN' || kullanici?.rol === 'AJANS_ADMIN';
  const superAdminMi = kullanici?.rol === 'SUPER_ADMIN';
  const degisti = !rollerEsitMi(taslakRoller, kayitliRoller) || Boolean(yeniRolTaslak?.baslik.trim());

  useKaydedilmemisBildirim(
    superAdminMi && degisti && !kaydediliyor,
    'Kaydedilmemiş değişiklikler var.',
    'Roller ve Yetkiler',
    'roller'
  );

  const seciliRol = taslakRoller.find((r) => r.kod === seciliRolKod) ?? null;
  const silAktif = superAdminMi && !!seciliRol && rolSilinebilirMi(seciliRol);

  async function yukle() {
    setYukleniyor(true);
    setHata('');
    try {
      const veri = await adminRolleriGetir();
      const birlesik = sayfaYetkileriBirlestir(veri.roller, sayfaYetkileriYukle());
      const temiz = rollerTemizle(birlesik);
      setTaslakRoller(temiz);
      setKayitliRoller(temiz);
      kayitliRef.current = temiz;
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Roller alınamadı');
    } finally {
      setYukleniyor(false);
    }
  }

  useEffect(() => {
    if (!yetkili) {
      setYukleniyor(false);
      return;
    }
    void yukle();
  }, [yetkili]);

  const yetkiToggle = useCallback((rolKod: string, yetkiKod: YetkiKodu, sayfaId: string) => {
    setTaslakRoller((onceki) =>
      onceki.map((rol) => {
        if (rol.kod !== rolKod || rol.kod === 'SUPER_ADMIN') return rol;

        const yeniHarita: Record<string, YetkiKodu[]> = {};
        for (const s of YETKI_SAYFALARI) {
          yeniHarita[s.id] = [...(rol.sayfaYetkileri?.[s.id] ?? rol.yetkiler)];
        }

        if (sayfaId === '__tumu__') {
          const hepsiVar = YETKI_SAYFALARI.every((s) => yeniHarita[s.id].includes(yetkiKod));
          for (const s of YETKI_SAYFALARI) {
            yeniHarita[s.id] = hepsiVar
              ? yeniHarita[s.id].filter((y) => y !== yetkiKod)
              : yeniHarita[s.id].includes(yetkiKod)
                ? yeniHarita[s.id]
                : [...yeniHarita[s.id], yetkiKod];
          }
        } else {
          const mevcutListe = yeniHarita[sayfaId] ?? [...rol.yetkiler];
          yeniHarita[sayfaId] = mevcutListe.includes(yetkiKod)
            ? mevcutListe.filter((y) => y !== yetkiKod)
            : [...mevcutListe, yetkiKod];
        }

        const birlesikYetkiler = Array.from(
          new Set(Object.values(yeniHarita).flat())
        ) as YetkiKodu[];

        return {
          ...rol,
          yetkiler: birlesikYetkiler,
          sayfaYetkileri: yeniHarita,
        };
      })
    );
  }, []);

  const rolDuzenle = useCallback((kod: string, deger: { baslik: string; aciklama: string }) => {
    setTaslakRoller((onceki) =>
      onceki.map((rol) => (rol.kod === kod ? { ...rol, ...deger } : rol))
    );
  }, []);

  const yeniRolOnayla = useCallback(() => {
    if (!yeniRolTaslak || !yeniRolTaslak.baslik.trim()) return;
    const baslik = yeniRolTaslak.baslik.trim();
    const aciklama = yeniRolTaslak.aciklama.trim();
    setTaslakRoller((onceki) => {
      const kod = baslikdanKodUret(
        baslik,
        onceki.map((r) => r.kod)
      );
      setSeciliRolKod(kod);
      return [
        ...onceki,
        {
          kod,
          baslik,
          aciklama,
          yetkiler: ['goruntuleme'] as YetkiKodu[],
          sistemRolu: false,
        },
      ];
    });
    setYeniRolTaslak(null);
  }, [yeniRolTaslak]);

  const rolSec = useCallback((rol: RolTanimi) => {
    setSeciliRolKod((onceki) => (onceki === rol.kod ? null : rol.kod));
  }, []);

  const silIste = useCallback(() => {
    if (!seciliRol || !rolSilinebilirMi(seciliRol)) return;
    setSilModalAcik(true);
  }, [seciliRol]);

  const rolSilOnayla = useCallback(() => {
    if (!seciliRolKod) return;
    setTaslakRoller((onceki) => onceki.filter((r) => r.kod !== seciliRolKod));
    setSeciliRolKod(null);
  }, [seciliRolKod]);

  const kaydet = useCallback(async () => {
    setKaydediliyor(true);
    setHata('');
    try {
      let kaydedilecekRoller = taslakRoller;
      if (yeniRolTaslak && yeniRolTaslak.baslik.trim()) {
        const baslik = yeniRolTaslak.baslik.trim();
        const kod = baslikdanKodUret(
          baslik,
          kaydedilecekRoller.map((r) => r.kod)
        );
        kaydedilecekRoller = [
          ...kaydedilecekRoller,
          {
            kod,
            baslik,
            aciklama: yeniRolTaslak.aciklama.trim(),
            yetkiler: ['goruntuleme'] as YetkiKodu[],
            sistemRolu: false,
          },
        ];
        setSeciliRolKod(kod);
      }

      const sayfaHaritasi: Record<string, Record<string, YetkiKodu[]>> = {};
      for (const r of kaydedilecekRoller) {
        if (r.sayfaYetkileri) sayfaHaritasi[r.kod] = r.sayfaYetkileri;
      }

      const veri = await adminRolleriKaydet(rollerTemizle(kaydedilecekRoller));
      const temiz = rollerTemizle(sayfaYetkileriBirlestir(veri.roller, sayfaHaritasi));
      sayfaYetkileriSakla(temiz);
      logMesajiAyarla(
        logMesaj.kaydetti('Roller ve Yetkiler', `${temiz.length} rol ve yetki matrisini`)
      );
      setTaslakRoller(temiz);
      setKayitliRoller(temiz);
      setYeniRolTaslak(null);
      kayitliRef.current = temiz;
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kaydetme başarısız');
    } finally {
      setKaydediliyor(false);
    }
  }, [taslakRoller, yeniRolTaslak, logMesajiAyarla]);

  const ekleAc = useCallback(() => {
    setAktifSekme('tanimlar');
    setYeniRolTaslak((onceki) => onceki ?? { baslik: '', aciklama: '' });
  }, []);

  useModulAksiyonlari(
    { kaydet, ekle: ekleAc, sil: silIste },
    {
      kaydet: superAdminMi && degisti && !kaydediliyor,
      ekle: superAdminMi && !kaydediliyor,
      sil: silAktif && !kaydediliyor,
    },
    superAdminMi && degisti
  );

  if (!yetkili) {
    return (
      <div className="py-16 text-center">
        <p className="text-4xl ap-muted">
          <AdminIkon ad="kilit" />
        </p>
        <h1 className="mt-4 text-xl font-bold ap-heading">Yetkisiz Erişim</h1>
        <p className="mt-2 text-sm ap-muted">
          Rol ve yetki bilgilerini görmek için Super Admin veya Ajans Admin yetkisi gerekir.
        </p>
      </div>
    );
  }

  const sekmeCubugu = (
    <div className="ap-roller-sekme-bar" role="tablist" aria-label="Roller görünümü">
      <button
        type="button"
        role="tab"
        aria-selected={aktifSekme === 'matris'}
        onClick={() => setAktifSekme('matris')}
        className={`ap-roller-sekme-btn${aktifSekme === 'matris' ? ' ap-roller-sekme-btn--aktif' : ''}`}
      >
        <LayoutGrid size={13} />
        <span>Yetki Matrisi</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={aktifSekme === 'tanimlar'}
        onClick={() => setAktifSekme('tanimlar')}
        className={`ap-roller-sekme-btn${aktifSekme === 'tanimlar' ? ' ap-roller-sekme-btn--aktif' : ''}`}
      >
        <AdminIkon ad="kilit" boyut={13} />
        <span>Rol Tanımları</span>
      </button>
    </div>
  );

  return (
    <div className="ap-roller-sayfa">
      {hata && <p className="mb-3 text-sm text-red-400">{hata}</p>}
      {kaydediliyor && <p className="mb-3 text-sm ap-muted">Kaydediliyor...</p>}

      {yukleniyor ? (
        <p className="text-sm ap-muted">Yükleniyor...</p>
      ) : (
        <AdminPanelKarti
          baslik={aktifSekme === 'matris' ? 'Yetki Matrisi' : 'Rol Tanımları'}
          altBaslik={
            aktifSekme === 'matris'
              ? 'Sayfa seçin veya Tüm sayfalar ile toplu yetki verin.'
              : 'Ekle ile gridde boş kart açılır. Rol adı ve açıklamayı kart üzerinde doldurun.'
          }
          ustAksiyon={sekmeCubugu}
        >
          {aktifSekme === 'matris' ? (
            <RolMatrisi
              roller={taslakRoller}
              yetkiler={yetkiler}
              seciliSayfaId={seciliSayfaId}
              onSayfaSec={setSeciliSayfaId}
              sayfaArama={sayfaArama}
              onSayfaAramaDegistir={setSayfaArama}
              duzenlenebilir={superAdminMi}
              onYetkiToggle={yetkiToggle}
            />
          ) : (
            <RolKartlari
              roller={taslakRoller}
              seciliKod={seciliRolKod}
              duzenlenebilir={superAdminMi}
              onSec={rolSec}
              onDuzenle={setDuzenleRol}
              yeniRolTaslak={yeniRolTaslak}
              onYeniRolDegistir={setYeniRolTaslak}
              onYeniRolIptal={() => setYeniRolTaslak(null)}
              onYeniRolOnayla={yeniRolOnayla}
            />
          )}
        </AdminPanelKarti>
      )}

      <RolDuzenleModal
        acik={!!duzenleRol}
        rol={duzenleRol}
        onKapat={() => setDuzenleRol(null)}
        onKaydet={rolDuzenle}
      />
      <RolSilModal
        acik={silModalAcik}
        rol={seciliRol}
        onKapat={() => setSilModalAcik(false)}
        onOnayla={rolSilOnayla}
      />
    </div>
  );
}
