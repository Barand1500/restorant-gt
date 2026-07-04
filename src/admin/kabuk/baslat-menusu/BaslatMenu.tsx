import { useEffect, useRef, useState, type RefObject } from 'react';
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
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setTasarim(sekmeAyarlariOku().baslatMenuTasarim);
    window.addEventListener('ap-sekme-ayarlari-guncellendi', handler);
    return () => window.removeEventListener('ap-sekme-ayarlari-guncellendi', handler);
  }, []);

  if (!acik) return null;

  return (
    <>
      <div className="ap-baslat-overlay fixed inset-0 z-40 bg-black/25" onClick={onKapat} />
      {kareMod && baslatButonRef && (
        <BaslatMenuKenarlikAnimasyon butonRef={baslatButonRef} menuRef={menuRef} />
      )}
      {tasarim === 'modern' ? (
        <BaslatMenuModern ref={menuRef} onModulSec={onModulSec} onKapat={onKapat} kenarlikAnim={kareMod} />
      ) : (
        <BaslatMenuKlasik ref={menuRef} onModulSec={onModulSec} onKapat={onKapat} kenarlikAnim={kareMod} />
      )}
    </>
  );
}
