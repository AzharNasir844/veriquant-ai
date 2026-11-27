import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Honest placeholder for routes whose backend/UI is scheduled for a later phase. */
export function NotImplemented({ title, phase, summary }: { title: string; phase: string; summary: string }) {
  return (
    <section className="container py-20">
      <div className="panel panel-pad mx-auto max-w-xl text-center">
        <Construction className="mx-auto h-8 w-8 text-warn" aria-hidden="true" />
        <Badge tone="warn" className="mt-4">
          Not yet implemented · {phase}
        </Badge>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{summary}</p>
      </div>
    </section>
  );
}
