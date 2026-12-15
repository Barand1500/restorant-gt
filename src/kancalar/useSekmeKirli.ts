import { useEffect } from 'react';
import { useAdminSekmeKabuk } from '@/baglamlar/AdminSekmeKabukContext';

/** Üst sekmedeki turuncu kaydedilmedi noktasını kirli durumuyla senkronlar. */
export function useSekmeKirli(kirli?: boolean) {
  const kabuk = useAdminSekmeKabuk();
  const sekmeId = kabuk?.sekmeId;
  const kaydedilmediIsaretle = kabuk?.kaydedilmediIsaretle;

  useEffect(() => {
    if (!sekmeId || !kaydedilmediIsaretle || kirli === undefined) return;
    kaydedilmediIsaretle(sekmeId, kirli);
  }, [sekmeId, kaydedilmediIsaretle, kirli]);
}
