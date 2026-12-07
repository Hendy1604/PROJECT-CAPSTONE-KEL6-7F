"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { loginAction, type AuthFormState } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(loginAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-1 flex-col gap-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <FormError message={state.error} />
      <Field id="email" name="email" type="email" label="Email" autoComplete="email" defaultValue={state.values?.email} error={fe.email} required />
      <Field id="password" name="password" type="password" label="Kata sandi" autoComplete="current-password" error={fe.password} required />

      <div className="mt-auto space-y-4 pt-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Memproses…" : "Masuk"}
        </Button>
        <p className="text-center text-sm">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold underline underline-offset-4">
            Daftar
          </Link>
        </p>
      </div>
    </form>
  );
}
