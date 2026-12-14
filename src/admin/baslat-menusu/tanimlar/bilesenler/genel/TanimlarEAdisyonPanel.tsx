import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import {
  TANIMLAR_TASARIM_DOSYALARI,
  TANIMLAR_YAZICI_SECENEKLERI,
} from '@/admin/baslat-menusu/tanimlar/genel/veri';
import type { TanimlarGenelForm } from '@/admin/baslat-menusu/tanimlar/genel/tipler';

interface TanimlarEAdisyonPanelProps {
  form: TanimlarGenelForm;
  onFormDegistir: (form: TanimlarGenelForm) => void;
}

export function TanimlarEAdisyonPanel({ form, onFormDegistir }: TanimlarEAdisyonPanelProps) {
  return (
    <section className="ap-tanimlar-inline-panel" aria-label="E Adisyon tasarımı — yazdır">
      <div className="ap-tanimlar-inline-panel-baslik">
        <div>
          <h3 className="ap-heading text-sm font-semibold">Print</h3>
          <p className="ap-muted mt-0.5 text-xs">E Adisyon yazıcı ve tasarım seçimi</p>
        </div>
      </div>

      <div className="ap-tanimlar-print-grid">
        <fieldset className="ap-tanimlar-print-alan">
          <legend className="ap-tanimlar-print-legend">Yazıcı</legend>
          <FormAcilirSecim
            aria-label="E Adisyon yazıcısı"
            value={form.eAdisyonYazicisi}
            onChange={(eAdisyonYazicisi) => onFormDegistir({ ...form, eAdisyonYazicisi })}
            secenekler={TANIMLAR_YAZICI_SECENEKLERI}
          />
        </fieldset>

        <fieldset className="ap-tanimlar-print-alan">
          <legend className="ap-tanimlar-print-legend">Tasarım</legend>
          <FormAcilirSecim
            aria-label="E Adisyon tasarımı"
            value={form.eAdisyonTasarim}
            onChange={(eAdisyonTasarim) => onFormDegistir({ ...form, eAdisyonTasarim })}
            secenekler={TANIMLAR_TASARIM_DOSYALARI}
          />
          <div className="ap-tanimlar-print-aksiyonlar">
            <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil text-xs">
              Yeni Rapor
            </button>
            <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil text-xs">
              Düzenle
            </button>
            <button type="button" className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil text-xs">
              Önizleme
            </button>
          </div>
        </fieldset>
      </div>
    </section>
  );
}
