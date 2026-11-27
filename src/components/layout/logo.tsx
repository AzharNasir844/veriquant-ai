import Link from "next/link";
import { cn } from "@/lib/utils";

/** Geometric mark: a hexagonal frame (verification) enclosing a rising "V" path (quant). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vq-g" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4f8cff" />
          <stop offset="0.55" stopColor="#8b7cf6" />
          <stop offset="1" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>
      <path d="M16 2.5 28 9.25v13.5L16 29.5 4 22.75V9.25L16 2.5Z" stroke="url(#vq-g)" strokeWidth="1.6" />
      <path d="M9.5 11.5 16 21.5l6.5-10" stroke="url(#vq-g)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22.5" cy="11.5" r="1.7" fill="#2dd4bf" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)} aria-label="VERIQUANT AI home">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[0.14em]">
        VERIQUANT<span className="ml-1.5 font-mono text-[11px] font-medium tracking-widest text-brand-teal">AI</span>
      </span>
    </Link>
  );
}
