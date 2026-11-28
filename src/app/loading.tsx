import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <section role="status" className="mx-auto grid w-full max-w-3xl gap-4 px-5 py-10">
    <span className="text-muted-foreground text-sm">Loading page…</span>
    <Skeleton className="h-7 w-2/3" /><Skeleton className="h-20 w-full" />
  </section>;
}
