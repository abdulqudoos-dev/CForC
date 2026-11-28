import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <rect x="3" y="2" width="22" height="28" rx="5" fill="#0f0e17" />
      <rect x="8" y="8" width="12" height="2.4" rx="1.2" fill="#fff" opacity=".9" />
      <rect x="8" y="13" width="9" height="2" rx="1" fill="#fff" opacity=".55" />
      <rect x="8" y="17.5" width="11" height="2" rx="1" fill="#fff" opacity=".55" />
      <circle cx="25" cy="24" r="6" fill="#4f46e5" stroke="#fbfaf7" strokeWidth="2" />
      <path d="M25 20.8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 font-semibold tracking-tight", className)} aria-label="CForC home">
      <LogoMark />
      <span className="text-[17px]">
        CFor<span className="text-brand">C</span>
      </span>
    </Link>
  );
}
