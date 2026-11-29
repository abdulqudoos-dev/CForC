import type { Metadata } from "next";
import { AppProviders } from "@/components/app/AppProviders";

export const metadata: Metadata = {
  title: "Workspace",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper">
      <AppProviders />
      {children}
    </div>
  );
}
