import { FormAlani } from '@/formlar/FormAlani';
import { FormTarihSecici } from '@/formlar/FormTarihSecici';
import type { TahsilatTaramaModu } from '@/admin/baslat-menusu/paket-servisi-raporlari/ps-eski-tahsilat-tarama/tipler';
import { TAHSILAT_TARAMA_MOD_ETIKET } from '@/admin/baslat-menusu/paket-servisi-raporlari/ps-eski-tahsilat-tarama/tipler';

interface TahsilatTarihAraligiPanelProps {
  mod: TahsilatTaramaModu;
  baslangic: string;
  bitis: string;
  onBaslangicDegistir: (deger: string) => void;
  onBitisDegistir: (deger: string) => void;
  onGeri: () => void;
  onIleri: () => void;
}

export function TahsilatTarihAraligiPanel({
  mod,
  baslangic,
  bitis,
  onBaslangicDegistir,
  onBitisDegistir,
  onGeri,
  onIleri,
}: TahsilatTarihAraligiPanelProps) {
  const modEtiket = TAHSILAT_TARAMA_MOD_ETIKET[mod].toLowerCase();

  return (
    <section className="ap-tahsilat-tarama-kutu" aria-label="Tarih aralığı">
      <h3 className="ap-tahsilat-tarama-kutu-baslik">Tarih Aralığı</h3>

      <div className="ap-tahsilat-tarama-tarih-satir">
        <button
          type="button"
          className="ap-tahsilat-tarama-nav-tus"
          onClick={onGeri}
          title={`Önceki ${modEtiket} dönem`}
          aria-label={`Önceki ${modEtiket} dönem`}
        >
          ‹‹
        </button>

        <div className="ap-tahsilat-tarama-tarih-alanlar">
          <FormAlani etiket="Başlangıç" className="ap-tahsilat-tarama-tarih-alan">
            <FormTarihSecici
              value={baslangic}
              onChange={onBaslangicDegistir}
              aria-label="Başlangıç tarihi"
              temizlenebilir={false}
            />
          </FormAlani>

          <span className="ap-tahsilat-tarama-tarih-ayrac" aria-hidden>
            —
          </span>

          <FormAlani etiket="Bitiş" className="ap-tahsilat-tarama-tarih-alan">
            <FormTarihSecici
              value={bitis}
              onChange={onBitisDegistir}
              aria-label="Bitiş tarihi"
              temizlenebilir={false}
            />
          </FormAlani>
        </div>

        <button
          type="button"
          className="ap-tahsilat-tarama-nav-tus"
          onClick={onIleri}
          title={`Sonraki ${modEtiket} dönem`}
          aria-label={`Sonraki ${modEtiket} dönem`}
        >
          ››
        </button>
      </div>
    </section>
  );
}
