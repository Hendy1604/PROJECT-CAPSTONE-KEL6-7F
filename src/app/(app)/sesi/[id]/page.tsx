import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SessionPlayer } from "@/components/session/session-player";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { requireUser } from "@/lib/auth/session";
import { getSessionDetail } from "@/lib/data/sessions";
import { sessionTitle } from "@/lib/rules/labels";

export const metadata: Metadata = { title: "Sesi latihan" };

export default async function SesiPage({ params }: PageProps<"/sesi/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const session = await getSessionDetail(user.id, id);
  if (!session) notFound();

  const title = sessionTitle(session.sessionType, session.focus);

  if (session.planStatus === "paused") {
    return (
      <Screen eyebrow={title} title="Program sedang dihentikan">
        <Notice label="Penting:">
          Program Anda dihentikan sementara karena laporan nyeri. Buka halaman jadwal untuk melanjutkan
          setelah berkonsultasi dengan dokter.
        </Notice>
        <div className="mt-auto pt-8">
          <ButtonLink href="/jadwal">Ke halaman jadwal</ButtonLink>
        </div>
      </Screen>
    );
  }

  if (session.status === "done") {
    return (
      <Screen eyebrow={title} title="Sesi sudah selesai">
        <p>Sesi ini sudah Anda selesaikan dan laporkan. Sampai jumpa di sesi berikutnya!</p>
        <div className="mt-auto pt-8">
          <ButtonLink href="/jadwal">Kembali ke jadwal</ButtonLink>
        </div>
      </Screen>
    );
  }

  return <SessionPlayer session={session} title={title} />;
}
