"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { submitFeedback } from "@/app/feedback-action";

export function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
  return <Dialog open={open} onOpenChange={value => {
    if (status === "sending") return;
    setOpen(value);
    setStatus("idle");
  }}>
    <DialogTrigger asChild>
      <Button variant="outline" aria-label="Give feedback" className="fixed right-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 min-h-11 rounded-full shadow-sm md:bottom-5">
        <MessageSquare aria-hidden /><span className="hidden sm:inline">Feedback</span>
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>{status === "sent" ? "Thanks for your feedback" : "Give feedback"}</DialogTitle>
      <DialogDescription>{status === "sent" ? "Your message is with the platform team." : "Tell the platform team what happened or what could work better."}</DialogDescription>
      {status === "sent" ? <Button onClick={() => setOpen(false)}>Done</Button> :
      <form className="grid gap-4" onSubmit={async event => {
        event.preventDefault();
        if (status === "sending") return;
        const data = new FormData(event.currentTarget);
        // Keep the section only. Deep links may contain a member ID or a token.
        data.set("page", "/" + (pathname.split("/")[1] || "").replace(/[^a-z0-9_-]/gi, "").slice(0,100));
        setStatus("sending");
        try { setStatus(await submitFeedback(data) ? "sent" : "error"); }
        catch { setStatus("error"); }
      }}>
        <label className="grid gap-1">What is this about?
          <select name="category" className="bg-background rounded-md border p-3"><option>Problem</option><option>Suggestion</option><option>Other</option></select>
        </label>
        <label className="grid gap-1">Your feedback
          <textarea required maxLength={2000} name="message" rows={4} className="rounded-md border p-3" />
        </label>
        {status === "error" && <p role="alert">Your message couldn’t be saved. Please try again.</p>}
        <Button disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send feedback"}</Button>
      </form>}
    </DialogContent>
  </Dialog>;
}
