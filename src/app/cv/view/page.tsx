import type { Metadata } from "next";
import { LinkCv } from "./LinkCv";

export const metadata: Metadata = {
  title: "Shared CV",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <LinkCv />;
}
