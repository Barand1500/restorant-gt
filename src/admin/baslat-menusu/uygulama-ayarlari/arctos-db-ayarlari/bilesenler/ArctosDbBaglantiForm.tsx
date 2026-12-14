import { useState } from 'react';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import type { ArctosDbKayit } from '@/admin/baslat-menusu/uygulama-ayarlari/arctos-db-ayarlari/tipler';

interface ArctosDbBaglantiFormProps {
  kayit: ArctosDbKayit;
  onKayitDegistir: (kayit: ArctosDbKayit) => void;
  onKaydet?: () => void;
}

export function ArctosDbBaglantiForm({ kayit, onKayitDegistir, onKaydet }: ArctosDbBaglantiFormProps) {
  const [parolaGoster, setParolaGoster] = useState(false);

  const alan = (alanAdi: keyof ArctosDbKayit, etiket: string, tip: 'text' | 'password' = 'text') => (
    <FormAlani etiket={etiket}>
      <input
        type={tip}
        className={formInputSinifi}
        value={kayit[alanAdi]}
        onChange={(e) => onKayitDegistir({ ...kayit, [alanAdi]: e.target.value })}
        autoComplete={tip === 'password' ? 'off' : 'on'}
      />
    </FormAlani>
  );

  return (
    <form
      noValidate
      className="ap-arctos-db-form"
      onSubmit={(e) => {
        e.preventDefault();
        onKaydet?.();
      }}
    >
      <header className="ap-arctos-db-baslik">
        <span className="ap-arctos-db-baslik-ikon" aria-hidden>
          <AdminIkon ad="veritabani" />
        </span>
        <div>
          <h2 className="ap-arctos-db-baslik-metin">Arctos Veritabanı Bağlantı Ayarları</h2>
          <p className="ap-arctos-db-baslik-alt">Sunucu ve kimlik bilgilerini girerek Arctos veritabanına bağlanın</p>
        </div>
      </header>

      <div className="ap-arctos-db-alanlar">
        <div className="ap-arctos-db-satir">
          {alan('sunucu', 'Sunucu')}
          {alan('veritabani', 'Veritabanı')}
        </div>
        <div className="ap-arctos-db-satir">
          {alan('kullaniciAdi', 'Kullanıcı Adı')}
          <FormAlani etiket="Kullanıcı Parola">
            <div className="ap-arctos-db-parola-sarmal">
              <input
                type={parolaGoster ? 'text' : 'password'}
                className={formInputSinifi}
                value={kayit.kullaniciParola}
                onChange={(e) => onKayitDegistir({ ...kayit, kullaniciParola: e.target.value })}
                autoComplete="off"
              />
              <button
                type="button"
                className="ap-arctos-db-maymun-btn"
                onClick={() => setParolaGoster((g) => !g)}
                aria-label={parolaGoster ? 'Parolayı gizle' : 'Parolayı göster'}
                aria-pressed={parolaGoster}
                title={parolaGoster ? 'Parolayı gizle' : 'Parolayı göster'}
              >
                <AdminIkon ad={parolaGoster ? 'goster' : 'gizle'} boyut={15} />
              </button>
            </div>
          </FormAlani>
        </div>
      </div>
      <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
    </form>
  );
}
