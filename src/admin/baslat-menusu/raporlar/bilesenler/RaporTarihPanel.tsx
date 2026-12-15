import { FormAlani } from '@/formlar/FormAlani';
import { FormSaatSecici } from '@/formlar/FormSaatSecici';
import type { RaporKayit } from '@/admin/baslat-menusu/raporlar/tipler';
import { KOLAY_SAAT_SECENEKLERI, KOLAY_TARIH_SECENEKLERI } from '@/admin/baslat-menusu/raporlar/varsayilanVeri';
import { kolaySaatUygula, kolayTarihUygula, saatAraligiHesapla, saatAraligiMetni } from '@/admin/baslat-menusu/raporlar/yardimci';
import { RaporTarihAlani } from '@/admin/baslat-menusu/raporlar/bilesenler/RaporTarihAlani';

interface RaporTarihPanelProps {
  kayit: RaporKayit;
  onKayitDegistir: (kayit: RaporKayit) => void;
}

export function RaporTarihPanel({ kayit, onKayitDegistir }: RaporTarihPanelProps) {
  const aralikSaat = saatAraligiHesapla(kayit);

  return (
    <section className="ap-rapor-tarih-panel" aria-label="Tarih seçimi">
      <h3 className="ap-rapor-panel-baslik">Tarih</h3>

      <div className="ap-rapor-kolay-secim-grid">
        <div className="ap-rapor-kolay-kutu">
          <p className="ap-rapor-kolay-baslik">Kolay Tarih Seçimi</p>
          <ul className="ap-rapor-kolay-liste" role="listbox" aria-label="Kolay tarih seçimi">
            {KOLAY_TARIH_SECENEKLERI.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={kayit.kolayTarih === s.id}
                  className={`ap-rapor-kolay-oge${kayit.kolayTarih === s.id ? ' ap-rapor-kolay-oge-secili' : ''}`}
                  onClick={() => {
                    const tarihler = kolayTarihUygula(s.id);
                    onKayitDegistir({ ...kayit, kolayTarih: s.id, ...tarihler });
                  }}
                >
                  {s.etiket}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="ap-rapor-kolay-kutu">
          <p className="ap-rapor-kolay-baslik">Kolay saat seçimi</p>
          <ul className="ap-rapor-kolay-liste" role="listbox" aria-label="Kolay saat seçimi">
            {KOLAY_SAAT_SECENEKLERI.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={kayit.kolaySaat === s.id}
                  className={`ap-rapor-kolay-oge${kayit.kolaySaat === s.id ? ' ap-rapor-kolay-oge-secili' : ''}`}
                  onClick={() => {
                    const saatler = kolaySaatUygula(s.id);
                    onKayitDegistir({ ...kayit, kolaySaat: s.id, ...saatler });
                  }}
                >
                  {s.etiket}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ap-rapor-aralik-kutu">
        <p className="ap-rapor-aralik-baslik">Tarih aralığı</p>

        <div className="ap-rapor-aralik-satir">
          <FormAlani etiket="Başlangıç Tarihi">
            <RaporTarihAlani
              deger={kayit.baslangicTarih}
              onDegistir={(baslangicTarih) => onKayitDegistir({ ...kayit, baslangicTarih })}
              ariaLabel="Başlangıç tarihi"
            />
          </FormAlani>
          <FormAlani etiket="Başlangıç Saati">
            <FormSaatSecici
              value={kayit.baslangicSaat}
              onChange={(baslangicSaat) => onKayitDegistir({ ...kayit, baslangicSaat })}
              kapsayiciSinif="ap-rapor-saat-girdi"
              aria-label="Başlangıç saati"
            />
          </FormAlani>
        </div>

        <div className="ap-rapor-aralik-satir">
          <FormAlani etiket="Bitiş Tarihi">
            <RaporTarihAlani
              deger={kayit.bitisTarih}
              onDegistir={(bitisTarih) => onKayitDegistir({ ...kayit, bitisTarih })}
              ariaLabel="Bitiş tarihi"
            />
          </FormAlani>
          <FormAlani etiket="Bitiş Saati">
            <FormSaatSecici
              value={kayit.bitisSaat}
              onChange={(bitisSaat) => onKayitDegistir({ ...kayit, bitisSaat })}
              kapsayiciSinif="ap-rapor-saat-girdi"
              aria-label="Bitiş saati"
            />
          </FormAlani>
        </div>

        <p className="ap-rapor-aralik-ozet">{aralikSaat > 0 ? saatAraligiMetni(aralikSaat) : 'Geçerli bir tarih aralığı seçin.'}</p>
      </div>
    </section>
  );
}
