import { useCallback, useEffect, useState } from 'react';

const FAVORILER_STORAGE_KEY = 'gt_admin_favori_sayfalar';
const FAVORI_DEGISTI_OLAY = 'ap-favoriler-guncellendi';

export function favorileriOku(): string[] {
  try {
    const ham = localStorage.getItem(FAVORILER_STORAGE_KEY);
    if (!ham) return [];
    const veri = JSON.parse(ham) as unknown;
    return Array.isArray(veri) ? Array.from(new Set(veri.map(String).filter(Boolean))) : [];
  } catch {
    return [];
  }
}

function favorileriKaydet(liste: string[]) {
  try {
    localStorage.setItem(FAVORILER_STORAGE_KEY, JSON.stringify(liste));
  } catch {
    /* depolama hatası akışı bozmasın */
  }
  window.dispatchEvent(new CustomEvent(FAVORI_DEGISTI_OLAY, { detail: liste }));
}

export function favoriToggle(modulId: string): string[] {
  if (!modulId) return favorileriOku();
  const mevcut = favorileriOku();
  const yeni = mevcut.includes(modulId)
    ? mevcut.filter((id) => id !== modulId)
    : [...mevcut, modulId];
  favorileriKaydet(yeni);
  return yeni;
}

export function favoriTasi(modulId: string, yon: 'yukari' | 'asagi'): string[] {
  const mevcut = favorileriOku();
  const idx = mevcut.indexOf(modulId);
  if (idx < 0) return mevcut;
  const hedefIdx = yon === 'yukari' ? idx - 1 : idx + 1;
  if (hedefIdx < 0 || hedefIdx >= mevcut.length) return mevcut;
  const yeni = [...mevcut];
  [yeni[idx], yeni[hedefIdx]] = [yeni[hedefIdx], yeni[idx]];
  favorileriKaydet(yeni);
  return yeni;
}

export function favoriSirala(kaynakId: string, hedefId: string): string[] {
  if (!kaynakId || !hedefId || kaynakId === hedefId) return favorileriOku();
  const mevcut = favorileriOku();
  const kaynakIdx = mevcut.indexOf(kaynakId);
  const hedefIdx = mevcut.indexOf(hedefId);
  if (kaynakIdx < 0 || hedefIdx < 0) return mevcut;
  const yeni = [...mevcut];
  const [tasinan] = yeni.splice(kaynakIdx, 1);
  yeni.splice(hedefIdx, 0, tasinan);
  favorileriKaydet(yeni);
  return yeni;
}

export function useFavoriSayfalar() {
  const [favoriIdler, setFavoriIdler] = useState<string[]>(() => favorileriOku());

  useEffect(() => {
    const guncelle = () => setFavoriIdler(favorileriOku());
    window.addEventListener(FAVORI_DEGISTI_OLAY, guncelle);
    window.addEventListener('storage', guncelle);
    return () => {
      window.removeEventListener(FAVORI_DEGISTI_OLAY, guncelle);
      window.removeEventListener('storage', guncelle);
    };
  }, []);

  const toggle = useCallback((modulId: string) => {
    setFavoriIdler(favoriToggle(modulId));
  }, []);

  const tasi = useCallback((modulId: string, yon: 'yukari' | 'asagi') => {
    setFavoriIdler(favoriTasi(modulId, yon));
  }, []);

  const sirala = useCallback((kaynakId: string, hedefId: string) => {
    setFavoriIdler(favoriSirala(kaynakId, hedefId));
  }, []);

  return { favoriIdler, toggle, tasi, sirala };
}
