"use client";
import { Button } from "@/components/ui/button";

export default function PageError({ reset }: { reset: () => void }) {
  return <main className="mx-auto grid min-h-[55dvh] max-w-lg content-center justify-items-start gap-4 p-6">
    <h1 className="text-3xl font-bold">We couldn’t load this page</h1>
    <p>Check your connection and try again.</p>
    <Button onClick={reset}>Try again</Button>
  </main>;
}
