"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { authClient } from "@/lib/auth-client";
import { FREE_LIMITS } from "@/lib/plan";

/** Created by prisma/seed.ts, and written in the README: not a secret. */
const DEMO = { email: "demo@fatoora.example", password: "demo-fatoora" };

const COPY = {
  "sign-in": {
    title: "Write it.\nStamp it.\nGet paid.",
    subtitle: "Sign in to your invoices and your monthly declaration.",
    submit: "Sign in",
    question: "New to Fatoora?",
    other: { href: "/sign-up", label: "Create an account" },
  },
  "sign-up": {
    title: "Create your account",
    subtitle: `Free for ${FREE_LIMITS.invoicesPerMonth} invoices a month and ${FREE_LIMITS.clients} clients.`,
    submit: "Create account",
    question: "Already have an account?",
    other: { href: "/sign-in", label: "Sign in" },
  },
};

export function AuthForm({ mode }: { mode: keyof typeof COPY }) {
  const copy = COPY[mode];
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    return enter({
      email: String(data.get("email")),
      password: String(data.get("password")),
      name: String(data.get("name")).trim(),
    });
  }

  async function enter({ name, ...credentials }: { email: string; password: string; name: string }) {
    setPending(true);
    try {
      const result =
        mode === "sign-in"
          ? await authClient.signIn.email(credentials)
          : await authClient.signUp.email({ ...credentials, name });
      // A full load, so the server renders everything again with the new session cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load on purpose
      if (!result.error) return window.location.assign("/dashboard");
      setError(result.error.message ?? "Too many attempts. Wait a moment and try again.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    // "post": if someone submits before React is ready, the password must not end up in the URL.
    <form method="post" onSubmit={submit} className="flex flex-col gap-4">
      <div className="mb-2">
        <h1 className="font-display text-[34px] max-sm:text-[30px] leading-[1.05] font-bold tracking-tight whitespace-pre-line">{copy.title}</h1>
        <p className="mt-1.5 text-muted">{copy.subtitle}</p>
      </div>
      {mode === "sign-up" && <Field label="Your name" name="name" autoComplete="name" required maxLength={80} pattern=".*\S.*" />}
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field
        label={mode === "sign-up" ? "Password (at least 8 characters)" : "Password"}
        name="password"
        type="password"
        autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
        minLength={8}
        maxLength={128}
        required
      />
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" disabled={pending} className="mt-1">
        {pending ? "One moment…" : copy.submit}
      </Button>
      {mode === "sign-in" && (
        <Button variant="ghost" disabled={pending} onClick={() => enter({ ...DEMO, name: "" })}>
          Look around with the demo account
        </Button>
      )}
      <p className="text-[13px] text-muted">
        {copy.question}{" "}
        <Link href={copy.other.href} className="inline-block font-medium text-mint hover:underline max-sm:py-3">
          {copy.other.label}
        </Link>
      </p>
    </form>
  );
}
