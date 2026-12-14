import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import { FormTarihSecici } from '@/formlar/FormTarihSecici';
import type { SatisRaporFiltre } from '@/admin/baslat-menusu/raporlar/satis-ortak/tipler';
import {
  urunFiltreSecenekleri,
  urunGrubuFiltreSecenekleri,
} from '@/admin/baslat-menusu/raporlar/satis-ortak/yardimci';

interface SatisRaporFiltreleriProps {
  filtre: SatisRaporFiltre;
  onChange: (filtre: SatisRaporFiltre) => void;
  onFiltrele: () => void;
  filtreleniyor?: boolean;
}

export function SatisRaporFiltreleri({
  filtre,
  onChange,
  onFiltrele,
  filtreleniyor,
}: SatisRaporFiltreleriProps) {
  const urunler = urunFiltreSecenekleri();
  const gruplar = urunGrubuFiltreSecenekleri();

  return (
    <section className="ap-satis-rapor-filtre">
      <div className="ap-satis-rapor-filtre-ikon" aria-hidden>
        <span className="ap-satis-rapor-filtre-ikon-ic" />
      </div>

      <div className="ap-satis-rapor-filtre-alanlar">
        <div className="ap-satis-rapor-filtre-satir">
          <FormAlani etiket="(Siparişin alındığı) Tarih Aralığı" className="ap-satis-rapor-etiket-genis">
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
                ...urunler.filter(Boolean).map((u) => ({ value: u, label: u })),
              ]}
            />
          </FormAlani>

          <FormAlani etiket="Ürün Grubu">
            <FormAcilirSecim
              value={filtre.urunGrubu}
              onChange={(urunGrubu) => onChange({ ...filtre, urunGrubu })}
              aria-label="Ürün Grubu"
              secenekler={[
                { value: '', label: 'Tümü' },
                ...gruplar.filter(Boolean).map((g) => ({ value: g, label: g })),
              ]}
            />
          </FormAlani>
        </div>

        <button
          type="button"
          className="ap-satis-rapor-filtre-tus"
          onClick={onFiltrele}
          disabled={filtreleniyor}
        >
          {filtreleniyor ? 'Filtreleniyor…' : 'Filtrele'}
        </button>
      </div>
    </section>
  );
}
