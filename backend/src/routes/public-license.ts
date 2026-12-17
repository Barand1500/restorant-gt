import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { hariciLisansServisi, type HariciLisansServisi } from '../lib/hariciLisans.js';

const PENCERE_MS = 15 * 60 * 1000;
const MAX_DENEME = 10;
const denemeler = new Map<string, { sayi: number; baslangicMs: number }>();

function rateLimitActivate(req: Request, res: Response, next: NextFunction) {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
      : undefined) ||
    req.ip ||
    req.socket.remoteAddress ||
    'unknown';

  const simdi = Date.now();
  for (const [k, v] of denemeler.entries()) {
    if (simdi - v.baslangicMs > PENCERE_MS) denemeler.delete(k);
  }

  const kayit = denemeler.get(ip);
  if (!kayit || simdi - kayit.baslangicMs > PENCERE_MS) {
    denemeler.set(ip, { sayi: 1, baslangicMs: simdi });
    return next();
  }

  if (kayit.sayi >= MAX_DENEME) {
    return res.status(429).json({
      message: 'Çok fazla lisans doğrulama denemesi yapıldı. Lütfen biraz sonra tekrar deneyin.',
      mesaj: 'Çok fazla lisans doğrulama denemesi yapıldı. Lütfen biraz sonra tekrar deneyin.',
    });
  }

  kayit.sayi += 1;
  return next();
}

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const zorlaYenile = req.query.yenile === '1' || req.query.refresh === '1';
  const durum = await hariciLisansServisi.durumGetir({ zorlaYenile });
  return res.json(durum);
});

export function publicActivateHandlerOlustur(
  servis: Pick<HariciLisansServisi, 'durumGetir' | 'anahtariDogrulaVeKaydet'>
) {
  return async function publicActivateHandler(req: Request, res: Response) {
    const mevcutDurum = await servis.durumGetir();
    if (mevcutDurum.enabled && mevcutDurum.valid) {
      return res.status(409).json({
        code: 'LICENSE_ALREADY_ACTIVE',
        message: 'Lisans zaten aktif. Anahtar değişikliği yalnızca yönetici panelindeki Lisans sekmesinden yapılabilir.',
        mesaj: 'Lisans zaten aktif. Anahtar değişikliği yalnızca yönetici panelindeki Lisans sekmesinden yapılabilir.',
        details: mevcutDurum,
      });
    }

    const body = (req.body ?? {}) as {
      expectedKey?: string;
      lisansAnahtari?: string;
    };

    const expectedKey = (body.expectedKey ?? body.lisansAnahtari ?? '').trim();

    if (!expectedKey) {
      return res.status(400).json({
        message: 'Lisans anahtarı zorunludur',
        mesaj: 'Lisans anahtarı zorunludur',
      });
    }

    const sonuc = await servis.anahtariDogrulaVeKaydet(expectedKey);
    if (!sonuc.ok) {
      return res.status(400).json({
        code: 'LICENSE_INVALID',
        message: sonuc.durum.message,
        mesaj: sonuc.durum.message,
        details: sonuc.durum,
      });
    }

    return res.json(sonuc.durum);
  };
}

router.post('/activate', rateLimitActivate, publicActivateHandlerOlustur(hariciLisansServisi));

export default router;
