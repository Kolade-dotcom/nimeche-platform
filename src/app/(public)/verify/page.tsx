import { BadgeCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify a certificate — NiMechE-SF, Tech-U",
  description: "Enter a certificate code to verify it was issued by the NiMechE Student Forum at Abiola Ajimobi Technical University (AATU), also known as Tech-U.",
};

type Props = {
  searchParams: Promise<{ code?: string }>;
};

export default async function VerifyLandingPage({ searchParams }: Props) {
  const { code } = await searchParams;
  // If a code is submitted via the form, redirect to the code-specific route
  if (code?.trim()) {
    redirect(`/verify/${encodeURIComponent(code.trim())}`);
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-16 sm:px-7">
      <div className="mb-6 flex flex-col items-start gap-3">
        <BadgeCheckIcon aria-hidden className="text-primary-text size-9" />
        <h1 className="font-heading text-[26px] font-bold">
          Verify a certificate
        </h1>
        <p className="text-muted-foreground text-[15px]">
          Enter the code printed on a NiMechE-SF certificate. No account needed.
        </p>
      </div>

      <form method="get" action="/verify" className="border-border bg-surface flex flex-col gap-5 rounded-xl border p-5 sm:p-7">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="code" className="text-sm font-semibold">
            Certificate code
          </label>
          <Input
            id="code"
            name="code"
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            placeholder="e.g. NM-7K4Q-2X9B"
            spellCheck={false}
            required
            className="border-border-strong bg-surface min-h-[50px] rounded-lg border px-4 font-mono text-base tracking-[0.06em] focus:outline focus:outline-2 focus:outline-offset-0"
          />
        </div>
        <Button type="submit">Check certificate</Button>
      </form>
    </div>
  );
}
