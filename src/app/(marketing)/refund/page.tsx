import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { LEGAL } from "@/lib/legal";
import { FREE_CV_LIMIT, PLANS } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "CForC's refund and cancellation policy for Premium monthly and yearly subscriptions, including our 14-day money-back guarantee.",
  alternates: { canonical: "/refund" },
};

const sections: LegalSection[] = [
  {
    id: "try",
    title: "Try it free first",
    body: (
      <p>
        Every account can create {FREE_CV_LIMIT} CVs with access to the features for free, so you can see whether CForC works for you before paying anything.
      </p>
    ),
  },
  {
    id: "guarantee",
    title: "14-day money-back guarantee",
    body: (
      <p>
        If you&apos;re not happy with Premium, ask for a refund within <strong>14 days of your first payment</strong> — monthly ({PLANS.month.label}) or yearly (
        {PLANS.year.label}) — and we&apos;ll refund it in full. No questions asked.
      </p>
    ),
  },
  {
    id: "renewals",
    title: "Renewals",
    body: (
      <ul>
        <li>
          <strong>Yearly plan:</strong> if your plan renews and you didn&apos;t mean to continue, contact us within 14 days of the renewal date for a full refund of
          that renewal.
        </li>
        <li>
          <strong>Monthly plan:</strong> monthly renewals aren&apos;t normally refunded, but if you forgot to cancel and haven&apos;t used Premium since the renewal,
          contact us within 7 days and we&apos;ll refund it.
        </li>
        <li>We don&apos;t give partial refunds for unused time in a billing period after the windows above.</li>
      </ul>
    ),
  },
  {
    id: "cancel",
    title: "Cancelling",
    body: (
      <p>
        You can cancel any time from your account (Upgrade → Manage or cancel subscription, which opens Creem&apos;s secure billing portal) or by emailing us. Your subscription won&apos;t renew, and you keep Premium until
        the end of the period you&apos;ve paid for. After that your account moves to the free plan: your CVs stay saved and editable, and the free limit applies to
        new CVs.
      </p>
    ),
  },
  {
    id: "how",
    title: "How to request a refund",
    body: (
      <p>
        Email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> from the address on your account (or include it), with &quot;Refund&quot; in the subject. We&apos;ll
        confirm within 2 business days. Payments are processed by Creem, our merchant of record, so approved refunds are issued through Creem back to your
        original payment method; depending on your bank, it can take 5–10 business days to appear. If a
        refund is approved, Premium ends when the refund is issued.
      </p>
    ),
  },
  {
    id: "exceptions",
    title: "Exceptions",
    body: (
      <p>
        We may refuse refunds where there&apos;s clear abuse of this policy (for example repeated refund-and-resubscribe), fraud, or a breach of our{" "}
        <Link href="/terms">Terms of Service</Link>. If you open a chargeback instead of contacting us, we may suspend the account while it&apos;s resolved.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your statutory rights",
    body: (
      <p>
        This policy is in addition to your rights under consumer law. If you live in a country that gives you a cancellation or refund right that goes further
        than this policy, that right applies.
      </p>
    ),
  },
];

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund Policy"
      current="/refund"
      intro={<p>We want you to pay only if CForC is genuinely useful to you. Here&apos;s exactly how refunds and cancellations work for Premium.</p>}
      sections={sections}
    />
  );
}
