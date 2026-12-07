"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { registerAction, type AuthFormState } from "../actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(registerAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-1 flex-col gap-5" noValidate>
      <FormError message={state.error} />
      <Field id="name" name="name" label="Nama lengkap" autoComplete="name" defaultValue={state.values?.name} error={fe.name} required />
      <Field id="email" name="email" type="email" label="Email" autoComplete="email" defaultValue={state.values?.email} error={fe.email} required />
      <Field id="password" name="password" type="password" label="Kata sandi (min. 8 karakter)" autoComplete="new-password" error={fe.password} required />

      <div>
        <label className="flex cursor-pointer gap-3 rounded-[var(--radius-card)] border-2 border-ink bg-white p-4 text-sm">
          <input type="checkbox" name="consent" className="mt-0.5 size-6 shrink-0 accent-[var(--color-accent)]" />
          <span>
            Saya menyetujui data kesehatan saya (hasil skrining dan tes kebugaran) disimpan dan
            diproses hanya untuk menyusun program latihan saya, sesuai UU PDP No. 27/2022.
          </span>
        </label>
        {fe.consent && <p className="mt-1.5 text-sm font-medium text-accent">{fe.consent}</p>}
      </div>

      <div className="mt-auto space-y-4 pt-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Memproses…" : "Daftar"}
        </Button>
        <p className="text-center text-sm">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold underline underline-offset-4">
            Masuk
          </Link>
        </p>
      </div>
    </form>
  );
}
