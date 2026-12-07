import type { Metadata } from "next";
import { Screen } from "@/components/ui/screen";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <Screen eyebrow="MenoFit · Akun baru" title="Buat akun" subtitle="Akun melindungi data kesehatan Anda.">
      <RegisterForm />
    </Screen>
  );
}
