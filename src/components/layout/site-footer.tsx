import Link from "next/link";
import { Logo } from "./logo";
import { NAV_LINKS } from "./nav-links";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Evidence-driven multi-agent financial intelligence with tamper-evident, independently verifiable predictions.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-3">Product</p>
          <ul className="space-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-3">Account</p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/login" className="text-muted-foreground transition-colors hover:text-foreground">
                Log in
              </Link>
            </li>
            <li>
              <Link href="/register" className="text-muted-foreground transition-colors hover:text-foreground">
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        <p className="container py-6 text-xs leading-relaxed text-muted-foreground">
          <strong className="font-medium text-foreground/80">Disclaimer.</strong> VERIQUANT AI is an analytical and
          educational decision-support tool. It does not execute trades, provide financial advice, or guarantee any
          outcome. Confidence scores describe an agent&apos;s assessment, not a calibrated probability of success.
          Cryptocurrency markets are volatile; past results do not predict future performance.
        </p>
      </div>
    </footer>
  );
}
