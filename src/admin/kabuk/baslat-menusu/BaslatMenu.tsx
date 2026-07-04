import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { sekmeAyarlariOku } from '@/admin/baslat-menusu/sistem/sekme-yonetimi/yardimci';
import type { AdminModul } from '@/admin/ortak/tipler/admin';
import { BaslatMenuKlasik } from './BaslatMenuKlasik';
import { BaslatMenuModern } from './BaslatMenuModern';
import { BaslatMenuKenarlikAnimasyon } from './BaslatMenuKenarlikAnimasyon';

interface BaslatMenuProps {
  acik: boolean;
  onKapat: () => void;
  onModulSec: (modul: AdminModul) => void;
  baslatButonRef?: RefObject<HTMLButtonElement | null>;
  kareMod?: boolean;
}

export function BaslatMenu({ acik, onKapat, onModulSec, baslatButonRef, kareMod = false }: BaslatMenuProps) {
  const [tasarim, setTasarim] = useState(() => sekmeAyarlariOku().baslatMenuTasarim);
  const [dockStil, setDockStil] = useState<CSSProperties>();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setTasarim(sekmeAyarlariOku().baslatMenuTasarim);
    window.addEventListener('ap-sekme-ayarlari-guncellendi', handler);
    return () => window.removeEventListener('ap-sekme-ayarlari-guncellendi', handler);
  }, []);

  const dockAktif = Boolean(baslatButonRef);

  useLayoutEffect(() => {
    if (!acik || !dockAktif || !baslatButonRef?.current) {
      setDockStil(undefined);
      return;
    }

    const guncelle = () => {
      const btn = baslatButonRef.current?.getBoundingClientRect();
      if (!btn) return;
      setDockStil({ left: btn.left, top: btn.bottom - 1 });
    };

    guncelle();
    const raf = requestAnimationFrame(guncelle);
    window.addEventListener('resize', guncelle);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', guncelle);
    };
  }, [acik, dockAktif, baslatButonRef]);

  if (!acik) return null;

  const menuProps = {
    ref: menuRef,
    onModulSec,
    onKapat,
    kenarlikAnim: dockAktif,
    dockStil: dockAktif ? dockStil : undefined,
    dockYerlesim: kareMod ? ('kare' as const) : ('dikdortgen' as const),
  };

  return (
    <>
      <div className="ap-baslat-overlay fixed inset-0 z-40 bg-black/25" onClick={onKapat} />
      {tasarim === 'modern' ? (
        <BaslatMenuModern {...menuProps} />
      ) : (
        <BaslatMenuKlasik {...menuProps} />
      )}
      {dockAktif && baslatButonRef && (
        <BaslatMenuKenarlikAnimasyon butonRef={baslatButonRef} menuRef={menuRef} />
      )}
    </>
  );
}
