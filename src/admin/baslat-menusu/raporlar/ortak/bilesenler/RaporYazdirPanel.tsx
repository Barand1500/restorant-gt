import { useMemo, type ReactNode } from 'react';
import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';
import {
  RAPOR_YAZICILARI,
  raporSablonlari,
  type RaporSablonTipi,
  type RaporYazdirAyar,
} from '@/admin/baslat-menusu/raporlar/ortak/tipler';
import { ozelSablonlarOku } from '@/admin/baslat-menusu/raporlar/ortak/yardimci';

interface RaporYazdirPanelProps {
  raporTipi: RaporSablonTipi;
  ayar: RaporYazdirAyar;
  sablonYenile?: number;
  onAyarDegistir: (ayar: RaporYazdirAyar) => void;
  onYeniRapor: () => void;
  onDuzenle: () => void;
  onOnizleme: () => void;
  onTamam: () => void;
  onIptal?: () => void;
}

export function RaporYazdirPanel({
  raporTipi,
  ayar,
  sablonYenile = 0,
  onAyarDegistir,
  onYeniRapor,
  onDuzenle,
  onOnizleme,
  onTamam,
  onIptal,
}: RaporYazdirPanelProps) {
  const sablonlar = useMemo(() => {
    const varsayilan = raporSablonlari(raporTipi);
    const ozel = ozelSablonlarOku(raporTipi).map((dosya, i) => ({
      id: `ozel-${i}`,
      ad: dosya.replace(/\.frx$/i, ''),
      dosya,
    }));
    return [...varsayilan, ...ozel];
  }, [raporTipi, sablonYenile]);

  return (
    <div className="ap-rapor-yazdir-panel">
      <FormAlani etiket="Yazıcı">
        <FormAcilirSecim
          value={ayar.yazici}
          onChange={(yazici) => onAyarDegistir({ ...ayar, yazici })}
          aria-label="Yazıcı"
          secenekler={RAPOR_YAZICILARI.map((y) => ({ value: y, label: y }))}
        />
      </FormAlani>

      <div className="space-y-3">
        <FormAlani etiket="Tasarım">
          <FormAcilirSecim
            value={ayar.sablon}
            onChange={(sablon) => onAyarDegistir({ ...ayar, sablon })}
            aria-label="Rapor şablonu"
            secenekler={sablonlar.map((s) => ({ value: s.dosya, label: `${s.ad} (${s.dosya})` }))}
          />
        </FormAlani>

        <div className="ap-rapor-yazdir-sablon-tuslar">
          <button
            type="button"
            className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil"
            onClick={onYeniRapor}
          >
            Yeni Rapor
          </button>
          <button
            type="button"
            className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil"
            onClick={onDuzenle}
          >
            Düzenle
          </button>
          <button
            type="button"
            className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil"
            onClick={onOnizleme}
          >
            Önizleme
          </button>
        </div>
      </div>

      <footer className="ap-rapor-yazdir-alt">
        {onIptal && (
          <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil" onClick={onIptal}>
            İptal
          </button>
        )}
        <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-birincil" onClick={onTamam}>
          Tamam
        </button>
      </footer>
    </div>
  );
}

interface RaporOnizlemeModalProps {
  acik: boolean;
  baslik: string;
  altBaslik: string;
  yazici: string;
  sablon: string;
  children: ReactNode;
  onKapat: () => void;
  onYazdir: () => void;
}

export function RaporOnizlemeModal({
  acik,
  baslik,
  altBaslik,
  yazici,
  sablon,
  children,
  onKapat,
  onYazdir,
}: RaporOnizlemeModalProps) {
  if (!acik) return null;

  return (
    <div className="ap-rapor-onizleme-kapak" role="dialog" aria-modal="true" aria-labelledby="rapor-onizleme-baslik">
      <button type="button" className="ap-rapor-onizleme-kapak-arka" aria-label="Kapat" onClick={onKapat} />
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--onizleme">
        <RehberDonenKenarlik />
        <div className="ap-rapor-onizleme-modal">
        <header className="ap-rapor-onizleme-baslik">
          <div>
            <h2 id="rapor-onizleme-baslik" className="ap-heading text-base font-semibold">
              {baslik}
            </h2>
            <p className="ap-muted mt-0.5 text-xs">{altBaslik}</p>
            <p className="ap-muted mt-1 text-xs">
              {yazici} · {sablon}
            </p>
          </div>
          <button type="button" className="ap-rapor-onizleme-kapat" onClick={onKapat} aria-label="Kapat">
            ×
          </button>
        </header>
        <div className="ap-rapor-onizleme-icerik ap-scroll">{children}</div>
        <footer className="ap-rapor-onizleme-alt">
          <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil" onClick={onKapat}>
            Kapat
          </button>
          <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-birincil" onClick={onYazdir}>
            Yazdır
          </button>
        </footer>
        </div>
      </div>
    </div>
  );
}
