import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useAdminTema } from '@/baglamlar/AdminTemaContext';
import { KenarlikRenkSecici } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/KenarlikRenkSecici';
import { DurumAnahtari } from '@/admin/baslat-menusu/sistem/ayarlar/bilesenler/SistemSekmeCubugu';
import {
  KENARLIK_RENK_SECENEKLERI,
  kenarlikAyariNormalize,
  kenarlikRenkYayinla,
} from '@/admin/baslat-menusu/sistem/ayarlar/kenarlikRenkYardimci';
import type { SistemAyarlariForm } from '@/admin/baslat-menusu/sistem/ayarlar/tipler';
import {
  VARSAYILAN_SEKME_AYARLARI,
  sekmeAyarlariKaydet,
  sekmeAyarlariOku,
  type SekmePanelAyarlari,
} from '@/admin/baslat-menusu/sistem/sekme-yonetimi/yardimci';

type AcikBolum = 'tema' | 'sekmeler' | null;

const GORUNUM_ETIKET: Record<SekmePanelAyarlari['sekmeGorunumModu'], string> = {
  'ikon-isim': 'İkon+isim',
  isim: 'İsim',
  ikon: 'İkon',
};

interface SistemGorunumSekmeProps {
  form: SistemAyarlariForm;
  onChange: (form: SistemAyarlariForm) => void;
}

export function SistemGorunumSekme({ form, onChange }: SistemGorunumSekmeProps) {
  const { tema, koyuMu, temaDegistir } = useAdminTema();
  const [acikBolum, setAcikBolum] = useState<AcikBolum>(null);
  const [sekmeAyarlari, setSekmeAyarlari] = useState<SekmePanelAyarlari>(() => sekmeAyarlariOku());

  useEffect(() => {
    const handler = () => setSekmeAyarlari(sekmeAyarlariOku());
    window.addEventListener('ap-sekme-ayarlari-guncellendi', handler);
    return () => window.removeEventListener('ap-sekme-ayarlari-guncellendi', handler);
  }, []);

  function sekmeGuncelle<K extends keyof SekmePanelAyarlari>(anahtar: K, deger: SekmePanelAyarlari[K]) {
    const yeni = { ...sekmeAyarlari, [anahtar]: deger };
    setSekmeAyarlari(yeni);
    sekmeAyarlariKaydet(yeni, true);
    window.dispatchEvent(new Event('ap-sekme-ayarlari-guncellendi'));
  }

  function tumunuSifirla() {
    if (tema !== 'koyu') {
      temaDegistir();
    }
    const varsayilanKenarlik = kenarlikAyariNormalize({ renk: 'mavi', neon: false });
    kenarlikRenkYayinla(varsayilanKenarlik);
    onChange({
      ...form,
      kenarlikRenk: varsayilanKenarlik.renk,
      kenarlikNeon: varsayilanKenarlik.neon,
    });

    const yeniSekme = { ...VARSAYILAN_SEKME_AYARLARI };
    setSekmeAyarlari(yeniSekme);
    sekmeAyarlariKaydet(yeniSekme, true);
    window.dispatchEvent(new Event('ap-sekme-ayarlari-guncellendi'));
  }

  const renkAd =
    KENARLIK_RENK_SECENEKLERI.find((s) => s.id === form.kenarlikRenk)?.ad ?? 'Özel';
  const temaRozet = `${koyuMu ? 'Gece' : 'Gündüz'} · ${renkAd}`;
  const sekmeRozet = GORUNUM_ETIKET[sekmeAyarlari.sekmeGorunumModu];

  const bolumToggle = (id: Exclude<AcikBolum, null>) => {
    setAcikBolum((onceki) => (onceki === id ? null : id));
  };

  return (
    <div className="ap-gorunum-kart">
      <div className="ap-gorunum-ust">
        <div className="min-w-0">
          <p className="ap-heading text-sm font-semibold">Varsayılan Ayarlar</p>
          <p className="ap-muted mt-0.5 text-xs">Site geneli panel görünümü ve davranışları</p>
        </div>
        <button type="button" onClick={tumunuSifirla} className="ap-gorunum-sifirla-btn">
          Sıfırla
        </button>
      </div>

      <div className="ap-gorunum-bolum">
        <button
          type="button"
          className={`ap-gorunum-bolum-baslik${acikBolum === 'tema' ? ' ap-gorunum-bolum-baslik--acik' : ''}`}
          onClick={() => bolumToggle('tema')}
          aria-expanded={acikBolum === 'tema'}
        >
          <span className="ap-heading text-sm font-semibold">Tema &amp; renk</span>
          <span className="ap-gorunum-bolum-sag">
            <span className="ap-gorunum-rozet">{temaRozet}</span>
            {acikBolum === 'tema' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </span>
        </button>

        {acikBolum === 'tema' && (
          <div className="ap-gorunum-bolum-icerik">
            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Tema</span>
              <div className="ap-gorunum-secenek-grup">
                <button
                  type="button"
                  onClick={() => {
                    if (tema !== 'koyu') temaDegistir();
                  }}
                  className={`ap-gorunum-secenek-btn${koyuMu ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                >
                  Koyu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (tema !== 'acik') temaDegistir();
                  }}
                  className={`ap-gorunum-secenek-btn${!koyuMu ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                >
                  Açık
                </button>
              </div>
            </div>

            <div className="ap-gorunum-satir ap-gorunum-satir--dikey">
              <span className="ap-text text-xs font-medium">Kenarlık rengi &amp; Neon</span>
              <KenarlikRenkSecici
                kenarlikRenk={form.kenarlikRenk}
                kenarlikNeon={form.kenarlikNeon}
                onChange={(ayar) => {
                  const norm = kenarlikAyariNormalize(ayar);
                  kenarlikRenkYayinla(norm);
                  onChange({
                    ...form,
                    kenarlikRenk: norm.renk,
                    kenarlikNeon: norm.neon,
                  });
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="ap-gorunum-bolum">
        <button
          type="button"
          className={`ap-gorunum-bolum-baslik${acikBolum === 'sekmeler' ? ' ap-gorunum-bolum-baslik--acik' : ''}`}
          onClick={() => bolumToggle('sekmeler')}
          aria-expanded={acikBolum === 'sekmeler'}
        >
          <span className="ap-heading text-sm font-semibold">Sekmeler</span>
          <span className="ap-gorunum-bolum-sag">
            <span className="ap-gorunum-rozet">{sekmeRozet}</span>
            {acikBolum === 'sekmeler' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </span>
        </button>

        {acikBolum === 'sekmeler' && (
          <div className="ap-gorunum-bolum-icerik">
            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Görünüm</span>
              <div className="ap-gorunum-secenek-grup">
                {(['ikon-isim', 'isim', 'ikon'] as const).map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => sekmeGuncelle('sekmeGorunumModu', mod)}
                    className={`ap-gorunum-secenek-btn${sekmeAyarlari.sekmeGorunumModu === mod ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                  >
                    {GORUNUM_ETIKET[mod]}
                  </button>
                ))}
              </div>
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Boyut</span>
              <div className="ap-gorunum-secenek-grup">
                {(
                  [
                    ['kucuk', 'Küçük'],
                    ['orta', 'Orta'],
                    ['buyuk', 'Büyük'],
                  ] as const
                ).map(([id, etiket]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => sekmeGuncelle('sekmeYukseklik', id)}
                    className={`ap-gorunum-secenek-btn${sekmeAyarlari.sekmeYukseklik === id ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                  >
                    {etiket}
                  </button>
                ))}
              </div>
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Yerleşim</span>
              <div className="ap-gorunum-secenek-grup">
                {(
                  [
                    ['dikdortgen', 'Dikdörtgen'],
                    ['kare', 'Kare'],
                  ] as const
                ).map(([id, etiket]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => sekmeGuncelle('sekmeYerlesim', id)}
                    className={`ap-gorunum-secenek-btn${sekmeAyarlari.sekmeYerlesim === id ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                  >
                    {etiket}
                  </button>
                ))}
              </div>
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Başlat menüsü</span>
              <div className="ap-gorunum-secenek-grup">
                {(
                  [
                    ['modern', 'Modern'],
                    ['klasik', 'Klasik'],
                  ] as const
                ).map(([id, etiket]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => sekmeGuncelle('baslatMenuTasarim', id)}
                    className={`ap-gorunum-secenek-btn${sekmeAyarlari.baslatMenuTasarim === id ? ' ap-gorunum-secenek-btn--aktif' : ''}`}
                  >
                    {etiket}
                  </button>
                ))}
              </div>
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Yan yana sekme</span>
              <DurumAnahtari
                etiket="Yan yana sekme"
                acik={sekmeAyarlari.yanYanaAcilabilir}
                onChange={(v) => sekmeGuncelle('yanYanaAcilabilir', v)}
                renk="turuncu"
                sadeceToggle
              />
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Sürükleyerek ayır</span>
              <DurumAnahtari
                etiket="Sürükleyerek ayır"
                acik={sekmeAyarlari.surukleAyirPencere}
                onChange={(v) => sekmeGuncelle('surukleAyirPencere', v)}
                renk="turuncu"
                sadeceToggle
              />
            </div>

            <div className="ap-gorunum-satir">
              <span className="ap-text text-xs font-medium">Sekme araması</span>
              <DurumAnahtari
                etiket="Sekme araması"
                acik={sekmeAyarlari.sekmeAramaAktif}
                onChange={(v) => sekmeGuncelle('sekmeAramaAktif', v)}
                renk="turuncu"
                sadeceToggle
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
