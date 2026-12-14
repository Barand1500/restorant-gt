import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import { FormTarihSecici } from '@/formlar/FormTarihSecici';
import type { PsSatisRaporFiltre } from '@/admin/baslat-menusu/paket-servisi-raporlari/ps-satis-raporu/tipler';
import { psUrunFiltreSecenekleri } from '@/admin/baslat-menusu/paket-servisi-raporlari/ps-satis-raporu/yardimci';

interface PsSatisRaporFiltreleriProps {
  filtre: PsSatisRaporFiltre;
  onChange: (filtre: PsSatisRaporFiltre) => void;
  onFiltrele: () => void;
  filtreleniyor?: boolean;
}

export function PsSatisRaporFiltreleri({
  filtre,
  onChange,
  onFiltrele,
  filtreleniyor,
}: PsSatisRaporFiltreleriProps) {
  const urunler = psUrunFiltreSecenekleri();

  return (
    <section className="ap-satis-rapor-filtre">
      <div className="ap-satis-rapor-filtre-ikon" aria-hidden>
        <span className="ap-satis-rapor-filtre-ikon-ic" />
      </div>

      <div className="ap-satis-rapor-filtre-alanlar">
        <div className="ap-satis-rapor-filtre-satir ap-ps-satis-rapor-filtre-satir">
          <FormAlani etiket="Tarih Aralığı" className="ap-satis-rapor-etiket-genis">
            <div className="ap-satis-rapor-tarih-cift">
              <FormTarihSecici
                saatli
                value={filtre.baslangic}
                onChange={(baslangic) => onChange({ ...filtre, baslangic })}
                aria-label="Başlangıç tarih ve saat"
              />
              <span className="ap-satis-rapor-tarih-ayrac">—</span>
              <FormTarihSecici
                saatli
                value={filtre.bitis}
                onChange={(bitis) => onChange({ ...filtre, bitis })}
                aria-label="Bitiş tarih ve saat"
              />
            </div>
          </FormAlani>

          <FormAlani etiket="Ürün">
            <FormAcilirSecim
              value={filtre.urun}
              onChange={(urun) => onChange({ ...filtre, urun })}
              aria-label="Ürün"
              secenekler={[
                { value: '', label: 'Tümü' },
                ...urunler.map((u) => ({ value: u, label: u })),
              ]}
            />
          </FormAlani>
        </div>

        <button
          type="button"
          className="ap-satis-rapor-filtre-tus ap-ps-satis-rapor-filtre-tus"
          onClick={onFiltrele}
          disabled={filtreleniyor}
        >
          {filtreleniyor ? 'Filtreleniyor…' : 'Filtrele'}
        </button>
      </div>
    </section>
  );
}
