"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV } from "./SiteHeader";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button aria-label="Open menu" onClick={() => setOpen((v) => !v)} className="grid size-9 place-items-center rounded-xl hover:bg-paper-2">
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-paper px-4 pb-4 shadow-lg">
          {[...NAV, { href: "/app", label: "Sign in / My documents" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-[15px] hover:bg-paper-2">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
