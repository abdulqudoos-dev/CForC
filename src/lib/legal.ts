/**
 * Business details shown in the Terms, Privacy and Refund pages.
 * Set these env vars in Vercel so the policies name the right business and contact.
 */
export const LEGAL = {
  /** Registered business or trading name. */
  company: process.env.NEXT_PUBLIC_LEGAL_NAME || "CForC",
  /** Where customers and payment providers can reach you. */
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@cforc.app",
  /** Country (or state) whose laws govern the Terms, e.g. "England and Wales". */
  jurisdiction: process.env.NEXT_PUBLIC_LEGAL_JURISDICTION || "",
  /** Optional postal address. */
  address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS || "",
  updated: "November 29, 2026",
};
