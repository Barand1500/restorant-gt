import type { AdminKullanici, KullaniciFormDegeri } from '@/admin/baslat-menusu/musteri-ajans/kullanicilar/api';
import { AdminPanelKarti } from '@/admin/ortak/AdminBilesenleri';
import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';

export interface AtanabilirRol {
  kod: string;
  baslik: string;
}

interface KullaniciListesiProps {
  kullanicilar: AdminKullanici[];
  seciliId: string | null;
  rolBasliklari: Record<string, string>;
  onSec: (k: AdminKullanici) => void;
}

export function KullaniciListesi({ kullanicilar, seciliId, rolBasliklari, onSec }: KullaniciListesiProps) {
  if (kullanicilar.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--ap-border)] py-10 text-center text-sm ap-muted">
        Henüz kullanıcı yok
      </div>
    );
  }

  return (
    <div className="ap-kullanici-kart-grid">
      {kullanicilar.map((k) => {
        const secili = seciliId === k.id;
        const basHarf = k.ad.trim().charAt(0).toUpperCase() || '?';
        return (
          <button
            key={k.id}
            type="button"
            onClick={() => onSec(k)}
            className={`ap-kullanici-kart${secili ? ' ap-kullanici-kart--secili' : ''}`}
          >
            <span className="ap-kullanici-kart-avatar" aria-hidden>
              {basHarf}
            </span>
            <span className="ap-kullanici-kart-ad">{k.ad}</span>
            <span className="ap-kullanici-kart-email">{k.email}</span>
            <div className="ap-kullanici-kart-rozetler">
              <span className="ap-kullanici-kart-rol">{rolBasliklari[k.rol] ?? k.rol}</span>
              {!k.aktif && <span className="ap-kullanici-kart-pasif">Pasif</span>}
            </div>
          </button>
        );
      })}
    </div>
  );
}

interface KullaniciDuzenleFormuProps {
  form: KullaniciFormDegeri;
  seciliId: string | null;
  atanabilirRoller: AtanabilirRol[];
  onSifreDegisti: (v: boolean) => void;
  onChange: (form: KullaniciFormDegeri) => void;
  onKaydet?: () => void;
}

export function KullaniciDuzenleFormu({
  form,
  seciliId,
  atanabilirRoller,
  onSifreDegisti,
  onChange,
  onKaydet,
}: KullaniciDuzenleFormuProps) {
  return (
    <AdminPanelKarti
      baslik={seciliId ? 'Kullanıcı düzenle' : 'Yeni kullanıcı'}
      altBaslik={seciliId ? 'Bilgileri güncelleyip Kaydet ile uygulayın' : 'Formu doldurup Kaydet ile oluşturun'}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          onKaydet?.();
        }}
        className="grid items-center gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]"
      >
        <FormAlani etiket="Ad Soyad *">
          <input
            className={formInputSinifi}
            value={form.ad}
            onChange={(e) => onChange({ ...form, ad: e.target.value })}
            required
            autoComplete="name"
          />
        </FormAlani>

        <FormAlani etiket="E-posta *">
          <input
            className={formInputSinifi}
            type="email"
            value={form.email}
            onChange={(e) => onChange({ ...form, email: e.target.value })}
            required
            autoComplete="email"
          />
        </FormAlani>

        <FormAlani etiket={seciliId ? 'Yeni Şifre' : 'Şifre *'}>
          <input
            className={formInputSinifi}
            type="password"
            placeholder={seciliId ? 'Değişmeyecekse boş bırakın' : ''}
            value={form.sifre}
            onChange={(e) => {
              onChange({ ...form, sifre: e.target.value });
              onSifreDegisti(true);
            }}
            required={!seciliId}
            minLength={seciliId ? undefined : 6}
            autoComplete="new-password"
          />
        </FormAlani>

        <FormAlani etiket="Rol *">
          <FormAcilirSecim
            value={form.rol}
            onChange={(rol) => onChange({ ...form, rol })}
            aria-label="Rol"
            placeholder="Seçiniz"
            secenekler={atanabilirRoller.map((r) => ({ value: r.kod, label: r.baslik }))}
          />
        </FormAlani>

        <fieldset className="ap-form-fieldset ap-kullanici-durum-kutu">
          <legend className="ap-form-legend">Durum</legend>
          <div className="flex items-center justify-between gap-3 py-0.5">
            <span className={`text-xs font-semibold ${form.aktif ? 'text-[var(--ap-accent)]' : 'ap-muted'}`}>
              {form.aktif ? 'Aktif' : 'Pasif'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={form.aktif}
              aria-label="Kullanıcı durumu"
              onClick={() => onChange({ ...form, aktif: !form.aktif })}
              className={`ap-toggle ${form.aktif ? 'ap-toggle-on' : ''}`}
            >
              <span className="ap-toggle-thumb" />
            </button>
          </div>
        </fieldset>
        <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
      </form>
    </AdminPanelKarti>
  );
}
