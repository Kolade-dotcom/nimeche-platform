import { requireTechAdmin } from "@/lib/auth/roles";
import { db } from "@/lib/db";

export default async function FeedbackPage() {
  await requireTechAdmin();
  const reports = await db.siteFeedback.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return <section className="space-y-4">
    <h1 className="font-heading text-3xl font-bold">Latest feedback</h1>
    {reports.length === 0 && <p>No feedback yet.</p>}
    {reports.map(report => <article key={report.id} className="border-b py-4">
      <h2 className="font-semibold">{report.category} · {report.page}</h2>
      <time className="text-muted-foreground text-sm">{report.createdAt.toLocaleDateString("en-GB")}</time>
      <p className="mt-2 whitespace-pre-wrap break-words">{report.message}</p>
    </article>)}
  </section>;
}
