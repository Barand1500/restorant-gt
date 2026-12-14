import { useCallback, useMemo, useState } from 'react';
import { CalendarDays, Check, Circle, List, ListChecks, Star, User, X } from 'lucide-react';
import { useAuth } from '@/baglamlar/AuthContext';
import { SilOnayModal } from '@/admin/ortak/SilOnayModal';
import { useModulAksiyonlari } from '@/kancalar/useModulAksiyonlari';
import { useAdminSayfaBildirimi } from '@/kancalar/useAdminSayfaBildirimi';
import { GorevModal, type GorevFormSonucu } from './bilesenler/GorevModal';
import { YapilacaklarTakvim } from './bilesenler/YapilacaklarTakvim';
import {
  basHarflerOlustur,
  etiketleriKaydet,
  etiketleriOku,
  gorevleriKaydet,
  gorevleriOku,
  gorevTarihMetni,
  type GorevKaydi,
} from './yapilacaklarDepo';

type FiltreTuru = 'tumu' | 'gorevlerim' | 'onemli' | 'tamamlandi' | 'tarihsiz';
type GorunumModu = 'liste' | 'takvim';

const FILTRE_SECENEKLERI: { id: FiltreTuru; baslik: string; ikon: 'tumu' | 'benim' | 'onemli' | 'tamam' | 'tarihsiz' }[] = [
  { id: 'tumu', baslik: 'Tümü', ikon: 'tumu' },
  { id: 'gorevlerim', baslik: 'Görevlerim', ikon: 'benim' },
  { id: 'onemli', baslik: 'Önemli', ikon: 'onemli' },
  { id: 'tamamlandi', baslik: 'Tamamlandı', ikon: 'tamam' },
  { id: 'tarihsiz', baslik: 'Tarihsiz', ikon: 'tarihsiz' },
];

export function YapilacaklarSayfasi() {
  const { kullanici } = useAuth();
  const { basariBildir } = useAdminSayfaBildirimi();

  const [gorevler, setGorevler] = useState<GorevKaydi[]>(() => gorevleriOku());
  const [etiketler, setEtiketler] = useState<string[]>(() => etiketleriOku());
  const [filtre, setFiltre] = useState<FiltreTuru>('tumu');
  const [gorunum, setGorunum] = useState<GorunumModu>('liste');

  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenen, setDuzenlenen] = useState<GorevKaydi | null>(null);
  const [onSeciliTarih, setOnSeciliTarih] = useState<string | undefined>(undefined);
  const [silinecekGorev, setSilinecekGorev] = useState<GorevKaydi | null>(null);

  const gorevListesiGuncelle = useCallback((yeniListe: GorevKaydi[]) => {
    setGorevler(yeniListe);
    gorevleriKaydet(yeniListe);
  }, []);

  const yeniGorevAc = useCallback((tarih?: string) => {
    setDuzenlenen(null);
    setOnSeciliTarih(tarih);
    setModalAcik(true);
  }, []);

  const duzenleAc = useCallback((gorev: GorevKaydi) => {
    setDuzenlenen(gorev);
    setOnSeciliTarih(undefined);
    setModalAcik(true);
  }, []);

  useModulAksiyonlari(
    {
      ekle: () => yeniGorevAc(),
    },
    {
      kaydet: false,
      ekle: true,
      sil: false,
      guncelle: false,
      onizle: false,
      yayinla: false,
    },
    false
  );

  const etiketEkle = useCallback(
    (yeni: string) => {
      if (etiketler.some((e) => e.toLowerCase() === yeni.toLowerCase())) return;
      const guncel = [...etiketler, yeni];
      setEtiketler(guncel);
      etiketleriKaydet(guncel);
    },
    [etiketler]
  );

  const gorevKaydet = (veri: GorevFormSonucu) => {
    if (duzenlenen) {
      const guncel = gorevler.map((g) =>
        g.id === duzenlenen.id
          ? {
              ...g,
              baslik: veri.baslik,
              baslangicTarih: veri.baslangicTarih,
              bitisTarih: veri.bitisTarih,
              etiket: veri.etiket,
              onemli: veri.onemli,
            }
          : g
      );
      gorevListesiGuncelle(guncel);
      basariBildir('Görev güncellendi.');
    } else {
      const yeniGorev: GorevKaydi = {
        id: `grv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        baslik: veri.baslik,
        baslangicTarih: veri.baslangicTarih,
        bitisTarih: veri.bitisTarih,
        etiket: veri.etiket,
        onemli: veri.onemli,
        tamamlandi: false,
        olusturan: kullanici?.email ?? kullanici?.ad ?? 'yerel',
        olusturanAd: kullanici?.ad ?? kullanici?.email ?? 'Kullanıcı',
        olusturma: new Date().toISOString(),
      };
      gorevListesiGuncelle([yeniGorev, ...gorevler]);
      basariBildir('Yeni görev eklendi.');
    }
    setModalAcik(false);
    setDuzenlenen(null);
    setOnSeciliTarih(undefined);
  };

  const tamamToggle = (id: string) => {
    gorevListesiGuncelle(gorevler.map((g) => (g.id === id ? { ...g, tamamlandi: !g.tamamlandi } : g)));
  };

  const onemliToggle = (id: string) => {
    gorevListesiGuncelle(gorevler.map((g) => (g.id === id ? { ...g, onemli: !g.onemli } : g)));
  };

  const aktifKullaniciKimlik = kullanici?.email ?? kullanici?.ad ?? 'yerel';

  const suzulmusGorevler = useMemo(() => {
    return gorevler.filter((g) => {
      switch (filtre) {
        case 'gorevlerim':
          return !g.olusturan || g.olusturan === aktifKullaniciKimlik;
        case 'onemli':
          return g.onemli;
        case 'tamamlandi':
          return g.tamamlandi;
        case 'tarihsiz':
          return !g.baslangicTarih;
        default:
          return true;
      }
    });
  }, [gorevler, filtre, aktifKullaniciKimlik]);

  const tarihliGorevler = useMemo(() => suzulmusGorevler.filter((g) => Boolean(g.baslangicTarih)), [suzulmusGorevler]);
  const tarihsizGorevler = useMemo(() => suzulmusGorevler.filter((g) => !g.baslangicTarih), [suzulmusGorevler]);

  const seciliBaslik =
    filtre === 'tumu'
      ? 'Yapılacaklar'
      : FILTRE_SECENEKLERI.find((f) => f.id === filtre)?.baslik ?? 'Yapılacaklar';

  const satirOlustur = (g: GorevKaydi) => {
    const tarihMetni = gorevTarihMetni(g) || 'Tarihsiz';
    const basHarf = basHarflerOlustur(g.olusturanAd ?? kullanici?.ad ?? kullanici?.email);

    return (
      <li
        key={g.id}
        className={`ap-yapilacaklar-satir${g.tamamlandi ? ' ap-yapilacaklar-satir--tamam' : ''}`}
      >
        <button
          type="button"
          onClick={() => tamamToggle(g.id)}
          className={`ap-yapilacaklar-check${g.tamamlandi ? ' ap-yapilacaklar-check--tamam' : ''}`}
          aria-label={g.tamamlandi ? 'Tamamlanmadı yap' : 'Tamamlandı yap'}
        >
          {g.tamamlandi && <Check size={11} strokeWidth={3} />}
        </button>

        <button
          type="button"
          onClick={() => duzenleAc(g)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className={`ap-heading truncate text-sm font-medium${g.tamamlandi ? ' line-through opacity-55' : ''}`}>
            {g.baslik}
          </span>
          {g.etiket && <span className="ap-yapilacaklar-etiket shrink-0">{g.etiket}</span>}
        </button>

        <div className="ap-yapilacaklar-satir-sag">
          <button
            type="button"
            onClick={() => onemliToggle(g.id)}
            className={`ap-yapilacaklar-yildiz-btn${g.onemli ? ' ap-yapilacaklar-yildiz-btn--aktif' : ''}`}
            title={g.onemli ? 'Önemli işaretini kaldır' : 'Önemli olarak işaretle'}
            aria-label="Önemli"
          >
            <Star size={13} fill={g.onemli ? 'currentColor' : 'none'} />
          </button>

          <span className="ap-yapilacaklar-satir-tarih">{tarihMetni}</span>

          <span
            className="ap-yapilacaklar-avatar"
            title={g.olusturanAd ?? kullanici?.ad ?? 'Kullanıcı'}
            aria-hidden
          >
            {basHarf}
          </span>

          <button
            type="button"
            onClick={() => setSilinecekGorev(g)}
            className="ap-yapilacaklar-sil-btn"
            title="Sil"
            aria-label={`${g.baslik} görevini sil`}
          >
            <X size={13} />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="ap-yapilacaklar-sayfa">
      <aside className="ap-yapilacaklar-kenar">
        <div className="space-y-3">
          <button type="button" onClick={() => yeniGorevAc()} className="ap-yapilacaklar-ekle-btn">
            Görev Ekle
          </button>

          <nav className="ap-yapilacaklar-filtreler" aria-label="Görev filtreleri">
            {FILTRE_SECENEKLERI.map((f) => {
              const aktif = filtre === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFiltre(f.id)}
                  className={`ap-yapilacaklar-filtre-btn${aktif ? ' ap-yapilacaklar-filtre-btn--aktif' : ''}`}
                >
                  {f.ikon === 'tumu' && <List size={14} />}
                  {f.ikon === 'benim' && <User size={14} />}
                  {f.ikon === 'onemli' && <Star size={14} />}
                  {f.ikon === 'tamam' && <Check size={14} />}
                  {f.ikon === 'tarihsiz' && <Circle size={12} />}
                  <span>{f.baslik}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="ap-yapilacaklar-gorunum-switch" role="tablist" aria-label="Görünüm modu">
          <button
            type="button"
            role="tab"
            aria-selected={gorunum === 'liste'}
            onClick={() => setGorunum('liste')}
            className={`ap-yapilacaklar-gorunum-btn${gorunum === 'liste' ? ' ap-yapilacaklar-gorunum-btn--aktif' : ''}`}
          >
            <ListChecks size={13} />
            <span>Liste</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={gorunum === 'takvim'}
            onClick={() => setGorunum('takvim')}
            className={`ap-yapilacaklar-gorunum-btn${gorunum === 'takvim' ? ' ap-yapilacaklar-gorunum-btn--aktif' : ''}`}
          >
            <CalendarDays size={13} />
            <span>Takvim</span>
          </button>
        </div>
      </aside>

      <section className="ap-yapilacaklar-ana">
        {gorunum === 'takvim' ? (
          <YapilacaklarTakvim
            gorevler={suzulmusGorevler}
            onGunTikla={(tarihAnahtar) => yeniGorevAc(tarihAnahtar)}
            onGorevTikla={(gorev) => duzenleAc(gorev)}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <header className="ap-yapilacaklar-liste-ust">
              <h1 className="ap-heading text-base font-bold">{seciliBaslik}</h1>
              <p className="ap-muted mt-0.5 text-xs">{suzulmusGorevler.length} görev</p>
            </header>

            {suzulmusGorevler.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
                <p className="ap-muted text-sm">Henüz görev yok.</p>
                <button type="button" onClick={() => yeniGorevAc()} className="ap-yapilacaklar-ilk-btn">
                  İlk görevi ekle
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {tarihliGorevler.length > 0 && (
                  <div className="ap-yapilacaklar-liste-bolum">
                    <p className="ap-yapilacaklar-liste-bolum-baslik">TARİHLİ GÖREVLER</p>
                    <ul className="ap-yapilacaklar-liste">{tarihliGorevler.map(satirOlustur)}</ul>
                  </div>
                )}

                {tarihsizGorevler.length > 0 && (
                  <div className="ap-yapilacaklar-liste-bolum">
                    <p className="ap-yapilacaklar-liste-bolum-baslik">TARİHSİZ GÖREVLER</p>
                    <ul className="ap-yapilacaklar-liste">{tarihsizGorevler.map(satirOlustur)}</ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <GorevModal
        acik={modalAcik}
        duzenlenenGorev={duzenlenen}
        baslangicTarihOnSecim={onSeciliTarih}
        etiketler={etiketler}
        onEtiketEkle={etiketEkle}
        onKapat={() => {
          setModalAcik(false);
          setDuzenlenen(null);
          setOnSeciliTarih(undefined);
        }}
        onKaydet={gorevKaydet}
      />

      <SilOnayModal
        acik={silinecekGorev !== null}
        baslik="Bu görevi silmek istiyor musunuz?"
        vurguMetin={silinecekGorev?.baslik ?? ''}
        onKapat={() => setSilinecekGorev(null)}
        onOnayla={() => {
          if (!silinecekGorev) return;
          gorevListesiGuncelle(gorevler.filter((g) => g.id !== silinecekGorev.id));
          setSilinecekGorev(null);
          basariBildir('Görev silindi.');
        }}
      />
    </div>
  );
}
