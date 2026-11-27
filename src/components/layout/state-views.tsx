"use client";

import { AlertTriangle, DatabaseZap, FlaskConical, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ApiError } from "@/lib/use-api";

export function LoadingBlock({ label = "Loading…", className = "" }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground ${className}`}
    >
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorBlock({
  error,
  onRetry,
  title = "Couldn't load this data",
}: {
  error: ApiError;
  onRetry?: () => void;
  title?: string;
}) {
  const notAvailable = error.code === "not_available";
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      {notAvailable ? (
        <DatabaseZap className="h-6 w-6 text-warn" aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-6 w-6 text-bear" aria-hidden="true" />
      )}
      <div>
        <p className="text-sm font-medium">{notAvailable ? "Backend not connected yet" : title}</p>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">{error.message}</p>
      </div>
      {onRetry && !notAvailable && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      )}
    </div>
  );
}

export function EmptyBlock({ title, description }: { title: string; description?: string }) {
  return (
    <div className="px-4 py-8 text-center">
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">{description}</p>}
    </div>
  );
}

/** Shown for panels whose data source (database/auth) is scheduled for a later phase. */
export function PendingBackend({ needs }: { needs: string }) {
  return (
    <div className="px-4 py-8 text-center">
      <DatabaseZap className="mx-auto h-5 w-5 text-warn" aria-hidden="true" />
      <p className="mt-2 text-sm font-medium">No data source connected</p>
      <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">Requires {needs}.</p>
    </div>
  );
}

export function DemoBanner({ what = "page" }: { what?: string }) {
  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-sm"
    >
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
      <p className="text-warn/90">
        <strong className="font-semibold">Sample data.</strong> This {what} is showing fabricated demonstration values
        to preview the layout. None of it is live market data, a real analysis, or a real blockchain record.
      </p>
    </div>
  );
}

export function DemoToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <Button
      type="button"
      variant={on ? "secondary" : "outline"}
      size="sm"
      aria-pressed={on}
      onClick={() => onChange(!on)}
    >
      <FlaskConical className="h-3.5 w-3.5" />
      {on ? "Hide sample data" : "Preview with sample data"}
    </Button>
  );
}

export function SampleBadge() {
  return <Badge tone="warn">Sample</Badge>;
}
