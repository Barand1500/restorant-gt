import type { NextFunction, Request, Response } from 'express';
import { hariciLisansServisi, type HariciLisansServisi } from '../lib/hariciLisans.js';

function lisansMuafYolMu(yol: string): boolean {
  const norm = yol.split('?')[0] ?? yol;
  return (
    norm === '/health' ||
    norm === '/api/health' ||
    norm === '/public/license' ||
    norm.startsWith('/public/license/') ||
    norm === '/api/public/license' ||
    norm.startsWith('/api/public/license/')
  );
}

export function lisansKorumasiOlustur(servis: Pick<HariciLisansServisi, 'durumGetir'>) {
  return async function lisansKorumasi(req: Request, res: Response, next: NextFunction) {
    if (req.method === 'OPTIONS') return next();
    const yol = req.originalUrl || req.url || req.path || '';
    if (lisansMuafYolMu(yol)) return next();

    const durum = await servis.durumGetir();
    if (durum.enabled && !durum.valid) {
      return res.status(403).json({
        code: 'LICENSE_INVALID',
        message: durum.message,
        mesaj: durum.message,
        details: {
          enabled: durum.enabled,
          valid: durum.valid,
          reason: durum.reason,
          companyName: durum.companyName,
          productName: durum.productName,
          packageName: durum.packageName,
          domain: durum.domain,
          startsAt: durum.startsAt,
          expiresAt: durum.expiresAt,
          unlimited: durum.unlimited,
          checkedAt: durum.checkedAt,
          graceMode: durum.graceMode,
        },
      });
    }

    return next();
  };
}

export const lisansKorumasi = lisansKorumasiOlustur(hariciLisansServisi);
