import { Router } from 'express';
import type { Response } from 'express';
import { hariciLisansServisi } from '../lib/hariciLisans.js';
import type { AuthRequest } from '../middleware/auth.js';
import { adminZorunlu, authZorunlu } from '../middleware/auth.js';

const router = Router();
router.use(authZorunlu, adminZorunlu);

router.get('/info', async (req: AuthRequest, res: Response) => {
  const zorlaYenile = req.query.yenile === '1' || req.query.refresh === '1';
  const [durum, expectedKey] = await Promise.all([
    hariciLisansServisi.durumGetir({ zorlaYenile }),
    hariciLisansServisi.aktifAnahtarGetir(),
  ]);

  return res.json({
    ...durum,
    expectedKey,
  });
});

router.put('/info', async (req: AuthRequest, res: Response) => {
  const body = (req.body ?? {}) as { expectedKey?: string; lisansAnahtari?: string };
  const yeniAnahtar = (body.expectedKey ?? body.lisansAnahtari ?? '').trim();

  if (!yeniAnahtar) {
    return res.status(400).json({
      message: 'Lisans anahtarı zorunludur',
      mesaj: 'Lisans anahtarı zorunludur',
    });
  }

  const sonuc = await hariciLisansServisi.anahtariDogrulaVeKaydet(yeniAnahtar);
  if (!sonuc.ok) {
    return res.status(400).json({
      code: 'LICENSE_INVALID',
      message: sonuc.durum.message,
      mesaj: sonuc.durum.message,
      details: sonuc.durum,
    });
  }

  return res.json({
    ...sonuc.durum,
    expectedKey: yeniAnahtar,
  });
});

export default router;
