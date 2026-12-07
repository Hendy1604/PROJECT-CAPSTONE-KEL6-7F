import type { Metadata } from "next";
import { Screen } from "@/components/ui/screen";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <Screen eyebrow="MenoFit" title="Masuk" subtitle="Lanjutkan program latihan Anda.">
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </Screen>
  );
}
