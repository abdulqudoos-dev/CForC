"use client";

import { AuthSync } from "@/lib/auth";
import { UpgradeDialog } from "./Upgrade";

export function AppProviders() {
  return (
    <>
      <AuthSync />
      <UpgradeDialog />
    </>
  );
}
