import { useEffect, useState } from 'react';
import { useAuth } from '@/baglamlar/AuthContext';
import { useAdminTema } from '@/baglamlar/AdminTemaContext';
import { useSistemKesifOptional } from '@/baglamlar/SistemKesifContext';
import { AdminProfilModal } from '@/admin/ortak/AdminProfilModal';
import { BaslatMenu } from './baslat-menusu/BaslatMenu';
import { UstSekmeCubugu } from './sekme-cubugu/UstSekmeCubugu';
import type { AdminModul, AdminSekme } from '@/admin/ortak/tipler/admin';
import type { SekmeSagTikIslem } from '@/admin/kabuk/sekme-cubugu/sekmeSagTikYardimci';
import type { SekmePanelAyarlari, SekmeYerlesim } from '@/admin/baslat-menusu/sistem/sekme-yonetimi/yardimci';
import { sekmeTabCssDegiskenleri } from '@/admin/baslat-menusu/sistem/sekme-yonetimi/yardimci';

interface AdminHeaderProps {
  sekmeler: AdminSekme[];
  aktifSekmeId: string;
  kapananGecmisSayisi?: number;
  onSekmeSec: (id: string) => void;
  onSekmeKapat: (id: string) => void;
  onSekmeTasi: (kaynakId: string, hedefId: string, mod: 'once' | 'sonra') => void;
  onSekmeBirlestir: (kaynakId: string, hedefId: string) => void;
  onModulSec: (modul: AdminModul) => void;
  onSekmeAyir?: (sekmeId: string) => void;
  onSekmeSagTikIslem?: (sekmeId: string, islem: SekmeSagTikIslem) => void;
  sekmeYerlesim?: SekmeYerlesim;
  sekmeAyarlari?: SekmePanelAyarlari;
  baslatMenuAcik?: boolean;
  onBaslatMenuAcikDegistir?: (acik: boolean) => void;
}

export function AdminHeader({
  sekmeler,
  aktifSekmeId,
  kapananGecmisSayisi = 0,
  onSekmeSec,
  onSekmeKapat,
  onSekmeTasi,
  onSekmeBirlestir,
  onModulSec,
  onSekmeAyir,
  onSekmeSagTikIslem,
  sekmeYerlesim = 'dikdortgen',
  sekmeAyarlari,
  baslatMenuAcik: disBaslatMenuAcik,
  onBaslatMenuAcikDegistir,
}: AdminHeaderProps) {
  const { kullanici } = useAuth();
  const { temaDegistir, koyuMu } = useAdminTema();
  const kesif = useSistemKesifOptional();
  const [menuAcikIc, setMenuAcikIc] = useState(false);
  const [profilAcik, setProfilAcik] = useState(false);

  const menuAcik = disBaslatMenuAcik ?? menuAcikIc;
  const menuAcikDegistir = onBaslatMenuAcikDegistir ?? setMenuAcikIc;
  const kareMod = sekmeYerlesim === 'kare';
  const headerStil = kareMod && sekmeAyarlari ? sekmeTabCssDegiskenleri(sekmeAyarlari) : undefined;

  useEffect(() => {
    kesif?.baslatMenuKaydet(
      () => menuAcikDegistir(true),
      () => menuAcikDegistir(false)
    );
  }, [kesif, menuAcikDegistir]);

  const basHarf = kullanici?.ad?.charAt(0).toUpperCase() ?? '?';

  const sekmeCubuguProps = {
    sekmeler,
    aktifSekmeId,
    kapananGecmisSayisi,
    onSekmeSec,
    onSekmeKapat,
    onSekmeTasi,
    onSekmeBirlestir,
    onSekmeAyir,
    onModulSec,
    onSekmeSagTikIslem,
    sekmeAyarlari,
  };

  return (
    <>
      <header
        className={`ap-header flex shrink-0 border-b ${kareMod ? 'ap-header--sekme-kare items-end' : 'h-12 items-stretch'}`}
        style={headerStil}
      >
        <button
          type="button"
          onClick={() => menuAcikDegistir(!menuAcik)}
          className={
            kareMod
              ? `ap-baslat-menu-btn ap-baslat-menu-btn--kare shrink-0 ${menuAcik ? 'ap-baslat-menu-btn--kare-aktif' : ''}`
              : 'flex w-14 shrink-0 items-center justify-center border-r border-[var(--ap-border)] hover:bg-[var(--ap-hover)]'
          }
          title="Başlat menüsü"
          data-ap-kesif="baslat-menu"
          aria-expanded={menuAcik}
        >
          <svg viewBox="0 0 24 24" className={kareMod ? 'ap-baslat-menu-btn-ikon' : 'h-5 w-5'} fill="currentColor" aria-hidden>
            <rect x="3" y="3" width="8" height="8" rx="1" />
            <rect x="13" y="3" width="8" height="8" rx="1" />
            <rect x="3" y="13" width="8" height="8" rx="1" />
            <rect x="13" y="13" width="8" height="8" rx="1" />
          </svg>
        </button>

        <UstSekmeCubugu {...sekmeCubuguProps} />

        <div className={`ml-auto flex shrink-0 items-center gap-3 self-stretch border-l border-[var(--ap-border)] px-4 ${kareMod ? 'ap-header-sag' : ''}`}>
          <button
            type="button"
            onClick={temaDegistir}
            className="ap-tema-degistir-btn"
            title={koyuMu ? 'Gündüz moduna geç' : 'Gece moduna geç'}
            aria-label={koyuMu ? 'Gündüz moduna geç' : 'Gece moduna geç'}
          >
            {koyuMu ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 14.5A8.5 8.5 0 1114.5 3a6.5 6.5 0 006.5 11.5z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={() => setProfilAcik(true)}
            className="ap-profil-btn"
            title="Profil ayarları"
          >
            <span className="ap-profil-avatar">{basHarf}</span>
            <span className="ap-profil-ad hidden sm:block">{kullanici?.ad ?? 'Profil'}</span>
            <svg viewBox="0 0 20 20" className="ap-profil-ok hidden h-3.5 w-3.5 opacity-60 sm:block" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </header>

      <AdminProfilModal acik={profilAcik} onKapat={() => setProfilAcik(false)} />

      <BaslatMenu acik={menuAcik} onKapat={() => menuAcikDegistir(false)} onModulSec={onModulSec} />
    </>
  );
}

export type { AdminHeaderProps };
