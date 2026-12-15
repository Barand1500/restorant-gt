import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/baglamlar/AuthContext';
import { useModulAksiyonlari, useAdminLogMesaji } from '@/kancalar/useModulAksiyonlari';
import { logMesaj } from '@/admin/ortak/logMesajiYardimci';
import { useAdminAksiyon } from '@/baglamlar/AdminAksiyonContext';
import { useAdminSayfaBildirimi } from '@/kancalar/useAdminSayfaBildirimi';
import { usePanelDil } from '@/baglamlar/PanelDilContext';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { SistemSekmeCubugu } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemSekmeCubugu';
import { SistemGorunumSekme } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemGorunumSekme';
import {
  PanelDilSekme,
  SistemBakimSekme,
  SistemGenelSekme,
} from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemSekmeleri';
import {
  Sistem404Sekme,
  SistemGuvenlikSekme,
} from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/Sistem404VeGuvenlik';
import { SistemScriptSekme } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemScriptSekme';
import { SistemEklentiSekme } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemEklentiSekme';
import { SistemLisansSekme } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemLisansSekme';
import {
  AdminModulKabuk,
  AdminPanelKarti,
  YukleniyorDurumu,
} from '@/admin/ortak/AdminBilesenleri';
import { adminSayfalariGetir, type AdminSayfa } from '@/admin/ortak/api/sayfaApi';
import { sistemAyarlariGetir, sistemAyarlariGuncelle } from '@/admin/baslat-menusu/sistem/ayarlar/api';
import { kenarlikAyariNormalize, kenarlikRenkYayinla } from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';
import {
  SISTEM_SEKMELER,
  bosSistemForm,
  sistemdenForm,
  type SistemAyarlariForm,
  type SistemSekmeId,
} from '@/admin/baslat-menusu/sistem/ayarlar/tipler';
import { SagTikPaneliYonetimSekme } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SagTikPaneliYonetimSekme';
import { sagTikAyarlariYayinla } from '@/admin/baslat-menusu/sistem/ayarlar/yardimci-sag-tik';
import { siteVerisiGuncellendiYayinla } from '@/araclar/siteVerisiOlaylari';

export function SistemAyarlariSayfasi() {
  const { kullanici } = useAuth();
  const logMesajiAyarla = useAdminLogMesaji();
  const { dilAyarla, cevirileriAyarla } = usePanelDil();
  const { basariBildir, hataBildir } = useAdminSayfaBildirimi();
  const { aksiyonGeriBildirimiGoster } = useAdminAksiyon();
  const [form, setForm] = useState<SistemAyarlariForm>(bosSistemForm);
  const [sayfalar, setSayfalar] = useState<AdminSayfa[]>([]);
  const [siteAdi, setSiteAdi] = useState('');
  const [sekme, setSekme] = useState<SistemSekmeId>('genel');
  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [sonKayitliForm, setSonKayitliForm] = useState<SistemAyarlariForm>(bosSistemForm);

  const adminMi = useMemo(() => {
    const rol = (kullanici?.rol ?? '').toUpperCase();
    return (
      ['SUPER_ADMIN', 'AJANS_ADMIN', 'MUSTERI_ADMIN', 'ADMIN'].includes(rol) ||
      Boolean(kullanici?.yetkiler?.includes('kullanici_yonetimi'))
    );
  }, [kullanici]);

  const gorunurSekmeler = useMemo(
    () => SISTEM_SEKMELER.filter((s) => s.id !== 'lisans' || adminMi),
    [adminMi]
  );

  const aktifSekme: SistemSekmeId = !adminMi && sekme === 'lisans' ? 'genel' : sekme;

  const kirli = useMemo(() => JSON.stringify(form) !== JSON.stringify(sonKayitliForm), [form, sonKayitliForm]);

  const kaydet = useCallback(async () => {
    logMesajiAyarla(
      logMesaj.kaydetti('Sistem Ayarları', `«${SEKME_BASLIK[sekme]}» sekmesindeki ayarları`)
    );
    setKaydediliyor(true);
    try {
      const veri = await sistemAyarlariGuncelle(form);
      basariBildir('Sistem ayarları kaydedildi.');
      setSiteAdi(veri.site.ad);
      const yeniForm = sistemdenForm(veri.site, veri.sistem);
      setForm(yeniForm);
      setSonKayitliForm(yeniForm);
      kenarlikRenkYayinla(
        kenarlikAyariNormalize({ renk: yeniForm.kenarlikRenk, neon: yeniForm.kenarlikNeon })
      );
      dilAyarla(yeniForm.panelDili);
      cevirileriAyarla(yeniForm.panelCeviriler);
      siteVerisiGuncellendiYayinla();
      sagTikAyarlariYayinla();
    } catch (err) {
      hataBildir(err instanceof Error ? err.message : 'Kayıt başarısız');
    } finally {
      setKaydediliyor(false);
    }
  }, [form, dilAyarla, cevirileriAyarla, basariBildir, hataBildir, sekme, logMesajiAyarla]);

  const siteAktifToggle = useCallback(
    async (aktif: boolean) => {
      const onceki = form;
      const guncel = { ...form, siteAktif: aktif };
      setForm(guncel);

      setKaydediliyor(true);
      try {
        const veri = await sistemAyarlariGuncelle(guncel);
        basariBildir(aktif ? 'Site yayına alındı.' : 'Site kapatıldı. Ziyaretçiler erişemez.');
        aksiyonGeriBildirimiGoster('kaydet');
        setSiteAdi(veri.site.ad);
        const yeniForm = sistemdenForm(veri.site, veri.sistem);
        setForm(yeniForm);
        setSonKayitliForm(yeniForm);
        dilAyarla(yeniForm.panelDili);
        cevirileriAyarla(yeniForm.panelCeviriler);
        siteVerisiGuncellendiYayinla();
        sagTikAyarlariYayinla();
      } catch (err) {
        setForm(onceki);
        hataBildir(err instanceof Error ? err.message : 'Site durumu güncellenemedi');
      } finally {
        setKaydediliyor(false);
      }
    },
    [form, dilAyarla, cevirileriAyarla, basariBildir, hataBildir, aksiyonGeriBildirimiGoster]
  );

  useEffect(() => {
    void (async () => {
      try {
        const [veri, sayfaListesi] = await Promise.all([
          sistemAyarlariGetir(),
          adminSayfalariGetir().catch(() => [] as AdminSayfa[]),
        ]);
        setSayfalar(sayfaListesi);
        setSiteAdi(veri.site.ad);
        const yuklenen = sistemdenForm(veri.site, veri.sistem);
        setForm(yuklenen);
        setSonKayitliForm(yuklenen);
        kenarlikRenkYayinla(
          kenarlikAyariNormalize({ renk: yuklenen.kenarlikRenk, neon: yuklenen.kenarlikNeon })
        );
        dilAyarla(yuklenen.panelDili);
        cevirileriAyarla(yuklenen.panelCeviriler);
      } catch (err) {
        hataBildir(err instanceof Error ? err.message : 'Ayarlar alınamadı');
      } finally {
        setYukleniyor(false);
      }
    })();
  }, [dilAyarla, cevirileriAyarla, hataBildir]);

  useModulAksiyonlari(
    { kaydet },
    { kaydet: aktifSekme !== 'lisans' && kirli && !kaydediliyor },
    aktifSekme !== 'lisans' && kirli
  );

  if (yukleniyor) return <YukleniyorDurumu mesaj="Sistem ayarları yükleniyor..." />;

  const aktifSekmeBilgi =
    gorunurSekmeler.find((s) => s.id === aktifSekme) ?? gorunurSekmeler[0];

  return (
    <AdminModulKabuk baslik="Sistem Ayarları" aciklama={`${siteAdi} — site durumu, bakım, 404 ve panel tercihleri`}>
      <div className="ap-sistem-yonetimi">
        <div className="ap-sistem-layout">
          <SistemSekmeCubugu aktif={aktifSekme} onDegistir={setSekme} sekmeler={gorunurSekmeler} />

          <div key={aktifSekme} className="ap-sistem-icerik">
            <AdminPanelKarti
              baslik={SEKME_BASLIK[aktifSekme]}
              altBaslik={SEKME_ALT[aktifSekme]}
              ikon={<AdminIkon ad={aktifSekmeBilgi.ikon} boyut={16} />}
            >
              {aktifSekme === 'genel' && (
                <SistemGenelSekme
                  form={form}
                  onChange={setForm}
                  onSiteAktifDegis={siteAktifToggle}
                  siteAktifIslemde={kaydediliyor}
                />
              )}
              {aktifSekme === 'gorunum' && <SistemGorunumSekme form={form} onChange={setForm} />}
              {aktifSekme === 'bakim' && <SistemBakimSekme form={form} onChange={setForm} siteAdi={siteAdi} />}
              {aktifSekme === 'sayfa404' && <Sistem404Sekme form={form} sayfalar={sayfalar} onChange={setForm} />}
              {aktifSekme === 'dil' && <PanelDilSekme form={form} onChange={setForm} />}
              {aktifSekme === 'guvenlik' && <SistemGuvenlikSekme form={form} onChange={setForm} />}
              {aktifSekme === 'script' && <SistemScriptSekme form={form} onChange={setForm} />}
              {aktifSekme === 'eklentiler' && <SistemEklentiSekme />}
              {aktifSekme === 'sagTik' && <SagTikPaneliYonetimSekme form={form} onChange={setForm} />}
              {aktifSekme === 'lisans' && adminMi && <SistemLisansSekme />}
            </AdminPanelKarti>
          </div>
        </div>
      </div>
    </AdminModulKabuk>
  );
}

const SEKME_BASLIK: Record<SistemSekmeId, string> = {
  genel: 'Genel Ayarlar',
  gorunum: 'Görünüm',
  bakim: 'Bakım Modu',
  sayfa404: '404 Sayfası',
  dil: 'Panel Dili & Çeviriler',
  guvenlik: 'Güvenlik',
  script: 'Script Ayarları',
  eklentiler: 'Eklentiler',
  sagTik: 'Sağ Tık Paneli',
  lisans: 'Lisans',
};

const SEKME_ALT: Record<SistemSekmeId, string> = {
  genel: 'Site durumu, domain ve log saklama',
  gorunum: 'Tema, renkler ve sekme davranışları',
  bakim: 'Ziyaretçilere gösterilecek bakım ekranı ve erişim kuralları',
  sayfa404: 'Bulunamayan sayfa görünümü ve yönlendirme',
  dil: 'Admin panel dili ve çeviri dosyaları',
  guvenlik: 'Oturum, erişim ve güvenlik politikaları',
  script: 'Head ve body script enjeksiyonları',
  eklentiler: 'Site eklentilerini kur, etkinleştir veya kaldır',
  sagTik: 'Sağ tık menüsü öğeleri ve davranışı',
  lisans: 'Harici lisans doğrulaması ve lisans anahtarı yönetimi',
};
