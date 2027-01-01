import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { COMPONENT_LABELS } from "@/lib/rules/labels";
import type { ReportOutcome } from "./report-form";

/** Umpan balik keputusan Progression Engine (FR-06). */
export function ReportOutcomeScreen({ outcome }: { outcome: ReportOutcome }) {
  const name = COMPONENT_LABELS[outcome.component].toLowerCase();

  if (outcome.pauseProgram) {
    return (
      <Screen eyebrow="Demi keamanan Anda" progress={1} title="Program dihentikan sementara">
        <Notice label="Penting:">
          Anda melaporkan nyeri. Program latihan kami hentikan sementara. Silakan konsultasikan dengan dokter
          atau fisioterapis sebelum melanjutkan latihan.
        </Notice>
        <p className="mt-4 text-ink-soft">
          Segera cari pertolongan medis bila nyeri dada, sesak napas, atau pusing berat.
        </p>
        <div className="mt-auto pt-8">
          <ButtonLink href="/jadwal">Mengerti</ButtonLink>
        </div>
      </Screen>
    );
  }

  const copy = {
    UP: {
      title: "Level naik!",
      body: `Dua sesi terasa terlalu mudah, jadi ${name} naik dari Level ${outcome.levelBefore} ke Level ${outcome.levelAfter}. Sisa jadwal minggu ini sudah disesuaikan.`,
    },
    DOWN: {
      title: "Level disesuaikan",
      body: `Latihan ${name} kami turunkan dari Level ${outcome.levelBefore} ke Level ${outcome.levelAfter} agar lebih nyaman. Sisa jadwal minggu ini sudah disesuaikan.`,
    },
    SAME: {
      title: "Laporan tersimpan",
      body: `Level ${name} tetap di Level ${outcome.levelAfter}. Pertahankan konsistensi Anda!`,
    },
    STOP: { title: "", body: "" },
  }[outcome.action];

  return (
    <Screen eyebrow="Terima kasih" progress={1} title={copy.title}>
      <p className="text-lg">{copy.body}</p>
      <div className="mt-auto space-y-3 pt-8">
        <ButtonLink href="/jadwal">Kembali ke jadwal</ButtonLink>
        <ButtonLink href="/progres" variant="outline">
          Lihat progres
        </ButtonLink>
      </div>
    </Screen>
  );
}
