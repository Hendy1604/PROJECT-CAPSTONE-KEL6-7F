import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { resumeAction } from "./actions";

/**
 * Layar program dihentikan (FR-06, cabang HENTIKAN di Gambar 3).
 * Pengguna hanya bisa melanjutkan setelah menyatakan sudah berkonsultasi,
 * dan program dimulai lagi dari Level 1.
 */
export function PausedNotice() {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <Notice label="Penting:">
        Program dihentikan karena Anda melaporkan nyeri. Konsultasikan dengan dokter atau fisioterapis sebelum
        melanjutkan latihan.
      </Notice>
      <p className="text-ink-soft">
        Segera cari pertolongan medis bila mengalami nyeri dada, sesak napas, atau pusing berat.
      </p>
      <form action={resumeAction} className="mt-auto space-y-4 pt-6">
        <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border-2 border-ink bg-white p-4">
          <input type="checkbox" name="confirm" required className="mt-1 size-5 accent-accent" />
          <span>Saya sudah berkonsultasi dan siap melanjutkan program mulai dari Level 1.</span>
        </label>
        <Button type="submit">Lanjutkan program</Button>
      </form>
    </div>
  );
}
