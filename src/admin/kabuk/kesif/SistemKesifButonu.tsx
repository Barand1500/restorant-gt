import { useSistemKesif } from '@/baglamlar/SistemKesifContext';
import { AdminIkon } from '@/admin/ortak/AdminIkon';

export function SistemKesifButonu() {
  const { modalAc, turAktif } = useSistemKesif();

  return (
    <button
      type="button"
      className="ap-kesif-baslat-btn"
      onClick={modalAc}
      disabled={turAktif}
      data-ap-kesif="kesif-buton"
    >
      <span className="ap-kesif-baslat-parilti" aria-hidden="true" />
      <AdminIkon ad="parilti" boyut={13} className="mr-1" /> Sistemi Keşfet
    </button>
  );
}
