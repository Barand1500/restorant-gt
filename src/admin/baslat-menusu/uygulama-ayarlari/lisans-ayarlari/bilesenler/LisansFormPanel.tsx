import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import { TanimlarPanelGeriTusu } from '@/admin/baslat-menusu/tanimlar/bilesenler/TanimlarPanelGeriTusu';
import type { LisansKaydi } from '@/admin/baslat-menusu/uygulama-ayarlari/lisans-ayarlari/tipler';
import { LISANS_URUNLERI, yeniSeriNo } from '@/admin/baslat-menusu/uygulama-ayarlari/lisans-ayarlari/varsayilanVeri';

interface LisansFormPanelProps {
  kayit: LisansKaydi;
  duzenleme: boolean;
  onKayitDegistir: (kayit: LisansKaydi) => void;
  onGeri: () => void;
  onKaydet?: () => void;
}

export function LisansFormPanel({
  kayit,
  duzenleme,
  onKayitDegistir,
  onGeri,
  onKaydet,
}: LisansFormPanelProps) {
  const urunDegistir = (urun: string) => {
    const seriNo = duzenleme && kayit.urun === urun ? kayit.seriNo : yeniSeriNo(urun);
    onKayitDegistir({ ...kayit, urun, seriNo });
  };

  return (
    <div className="ap-lisans-form-panel">
      <div className="ap-tanimlar-panel-geri-sarmal">
        <TanimlarPanelGeriTusu onGeri={onGeri} />
      </div>

      <header className="ap-lisans-form-baslik-band">
        <h3 className="ap-lisans-form-baslik-metin">Lisans Bilgileri</h3>
      </header>

      <form
        noValidate
        className="ap-lisans-form-alanlar"
        onSubmit={(e) => {
          e.preventDefault();
          onKaydet?.();
        }}
      >
        <FormAlani etiket="Ürün Seçiniz" className="ap-lisans-form-alan-tam">
          <FormAcilirSecim
            value={kayit.urun}
            onChange={urunDegistir}
            aria-label="Ürün Seçiniz"
            secenekler={[
              { value: '', label: 'Seçiniz' },
              ...LISANS_URUNLERI.map((u) => ({ value: u.id, label: u.ad })),
            ]}
          />
        </FormAlani>

        <FormAlani etiket="Seri No" className="ap-lisans-form-alan-tam">
          <input type="text" className={formInputSinifi} value={kayit.seriNo} readOnly disabled />
        </FormAlani>

        <FormAlani etiket="Kullanıcı Adı" className="ap-lisans-form-alan-tam">
          <input
            type="text"
            className={formInputSinifi}
            value={kayit.kullaniciAdi}
            onChange={(e) => onKayitDegistir({ ...kayit, kullaniciAdi: e.target.value })}
          />
        </FormAlani>

        <div className="ap-lisans-form-ikili">
          <FormAlani etiket="Parola">
            <input
              type="password"
              className={formInputSinifi}
              value={kayit.parola}
              onChange={(e) => onKayitDegistir({ ...kayit, parola: e.target.value })}
              autoComplete="off"
            />
          </FormAlani>
          <FormAlani etiket="İşletme Kodu">
            <input
              type="text"
              className={formInputSinifi}
              value={kayit.isletmeKodu}
              onChange={(e) => onKayitDegistir({ ...kayit, isletmeKodu: e.target.value })}
            />
          </FormAlani>
        </div>

        <FormAlani etiket="Lisans Anahtarı" className="ap-lisans-form-alan-tam">
          <input
            type="text"
            className={formInputSinifi}
            value={kayit.lisansAnahtari}
            onChange={(e) => onKayitDegistir({ ...kayit, lisansAnahtari: e.target.value })}
          />
        </FormAlani>
        <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
      </form>
    </div>
  );
}
