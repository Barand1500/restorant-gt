import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import { RehberDonenKenarlik } from '@/admin/kabuk/ortak/RehberDonenKenarlik';
import { SATIS_DEPARTMANLAR, SATIS_SUBELER } from '@/admin/baslat-menusu/raporlar/satis-ortak/varsayilanVeri';
import type { SatisRaporFiltre } from '@/admin/baslat-menusu/raporlar/satis-ortak/tipler';

interface SubeDepartmanModalProps {
  acik: boolean;
  filtre: SatisRaporFiltre;
  onChange: (filtre: SatisRaporFiltre) => void;
  onKapat: () => void;
  onUygula: () => void;
}

export function SubeDepartmanModal({
  acik,
  filtre,
  onChange,
  onKapat,
  onUygula,
}: SubeDepartmanModalProps) {
  if (!acik) return null;

  return (
    <div className="ap-satis-rapor-modal-arka" role="presentation" onClick={onKapat}>
      <div className="ap-modal-donen-wrap ap-modal-donen-wrap--sube" onClick={(e) => e.stopPropagation()}>
        <RehberDonenKenarlik />
        <div
          className="ap-satis-rapor-modal"
          role="dialog"
          aria-labelledby="satis-sube-baslik"
        >
        <header className="ap-satis-rapor-modal-baslik">
          <h3 id="satis-sube-baslik">Şube / Departman</h3>
          <button type="button" className="ap-btn-ghost ap-satis-rapor-modal-kapat" onClick={onKapat}>
            ×
          </button>
        </header>

        <div className="ap-satis-rapor-modal-icerik">
          <FormAlani etiket="Şube">
            <FormAcilirSecim
              value={filtre.sube || 'Tümü'}
              onChange={(v) => onChange({ ...filtre, sube: v === 'Tümü' ? '' : v })}
              aria-label="Şube"
              secenekler={SATIS_SUBELER.map((s) => ({ value: s, label: s }))}
            />
          </FormAlani>

          <FormAlani etiket="Departman">
            <FormAcilirSecim
              value={filtre.departman || 'Tümü'}
              onChange={(v) => onChange({ ...filtre, departman: v === 'Tümü' ? '' : v })}
              aria-label="Departman"
              secenekler={SATIS_DEPARTMANLAR.map((d) => ({ value: d, label: d }))}
            />
          </FormAlani>
        </div>

        <footer className="ap-satis-rapor-modal-alt">
          <button type="button" className="ap-btn-ghost" onClick={onKapat}>
            İptal
          </button>
          <button
            type="button"
            className="ap-satis-rapor-filtre-tus ap-satis-rapor-filtre-tus-kucuk"
            onClick={onUygula}
          >
            Uygula
          </button>
        </footer>
        </div>
      </div>
    </div>
  );
}
