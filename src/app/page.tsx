import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between px-5 py-10 sm:py-16">
      <div>
        <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em] text-accent">
          MenoFit · Muscle Body Goals
        </p>
        <h1 className="mt-5 font-display text-4xl font-black uppercase leading-[1.05] sm:text-5xl">
          Tetap kuat melewati menopause
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          Program latihan kekuatan, keseimbangan, dan fleksibilitas yang disusun sesuai kondisi
          tubuh Anda — dan menyesuaikan diri setiap kali Anda berlatih.
        </p>

        <ol className="mt-8 space-y-3">
          {[
            ["1", "Assessment", "Profil, skrining kesehatan, dan tes kebugaran di rumah."],
            ["2", "Program personal", "Jadwal mingguan sesuai level Anda."],
            ["3", "Latihan adaptif", "Level naik atau turun mengikuti laporan Anda."],
          ].map(([no, title, desc]) => (
            <li
              key={no}
              className="flex gap-4 rounded-[var(--radius-card)] border-2 border-ink bg-white p-4"
            >
              <span className="font-display text-2xl font-black text-accent">{no}</span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-sm text-ink-soft">{desc}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-10 space-y-3">
        <ButtonLink href="/register">Mulai sekarang</ButtonLink>
        <ButtonLink href="/login" variant="outline">
          Saya sudah punya akun
        </ButtonLink>
        <p className="pt-2 text-center text-xs text-ink-soft">
          Konten bersifat edukatif dan bukan pengganti saran dokter.
        </p>
      </div>
    </main>
  );
}
