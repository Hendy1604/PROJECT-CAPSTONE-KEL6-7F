import { Notice } from "@/components/ui/notice";

// Diisi pada FR-06 (Progression Engine): layar peringatan & lanjutkan program.
export function PausedNotice() {
  return (
    <Notice label="Penting:">
      Program Anda dihentikan sementara karena laporan nyeri. Konsultasikan dengan dokter sebelum melanjutkan.
    </Notice>
  );
}
