import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { LEGAL } from "@/lib/legal";
import { FREE_CV_LIMIT, PLANS } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use CForC, the AI CV and cover letter builder.",
  alternates: { canonical: "/terms" },
};

const law = LEGAL.jurisdiction ? `the laws of ${LEGAL.jurisdiction}` : `the laws of the country where ${LEGAL.company} is established`;
const courts = LEGAL.jurisdiction ? `the courts of ${LEGAL.jurisdiction}` : "the courts of that country";

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreement",
    body: (
      <p>
        These Terms of Service (&quot;Terms&quot;) are an agreement between you and {LEGAL.company} (&quot;we&quot;, &quot;us&quot;) and apply to the CForC website, web app,
        Chrome extension and related services (the &quot;Service&quot;). By creating an account or using the Service you agree to these Terms and to our{" "}
        <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund">Refund Policy</Link>. If you don&apos;t agree, please don&apos;t use the Service.
      </p>
    ),
  },
  {
    id: "eligibility",
    title: "Eligibility and accounts",
    body: (
      <>
        <p>You must be at least 16 years old to use the Service. You&apos;re responsible for your account, for keeping your password safe, and for everything that happens under your account.</p>
        <p>You can sign up with an email address or with Google. Please give accurate account details and tell us at {LEGAL.email} if you think your account has been accessed without permission.</p>
      </>
    ),
  },
  {
    id: "service",
    title: "What the Service does",
    body: (
      <p>
        CForC helps you create, tailor and export CVs (resumes), cover letters, outreach messages and LinkedIn profile text, using artificial intelligence (&quot;AI&quot;)
        and your own information. It also includes job tracking, shareable CV links and a browser extension that can save job postings and fill application forms
        that you then review and submit yourself. We may add, change or remove features over time.
      </p>
    ),
  },
  {
    id: "plans",
    title: "Free plan, Premium and billing",
    body: (
      <>
        <p>
          <strong>Free plan.</strong> You can create up to {FREE_CV_LIMIT} CVs (tailored copies count) with access to the Service&apos;s features at no charge.
        </p>
        <p>
          <strong>Premium.</strong> Premium removes the CV limit and is sold as a subscription at {PLANS.month.label} or {PLANS.year.label}. Prices include any
          sales tax or VAT that applies and are shown before you pay.
        </p>
        <ul>
          <li>Subscriptions renew automatically at the end of each billing period (monthly or yearly) until you cancel.</li>
          <li>You can cancel at any time. Cancellation takes effect at the end of the current billing period, and you keep Premium until then.</li>
          <li>When Premium ends, your existing CVs stay in your account and remain editable; the free plan&apos;s limit applies to new CVs.</li>
          <li>
            Our online orders are processed by <strong>Creem</strong> (creem.io), our reseller and merchant of record. Creem handles payment, sales tax/VAT and invoices, and its own buyer terms also apply to the purchase. We don&apos;t see or store your full card details.
          </li>
          <li>If we change prices, we&apos;ll tell you in advance and the new price will apply from your next renewal. You can cancel before then.</li>
        </ul>
        <p>
          Refunds are covered by our <Link href="/refund">Refund Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>
          You own the information you add and the documents you create with the Service (&quot;Your Content&quot;). You give us a limited permission to store,
          process, display and transmit Your Content only as needed to run the Service for you — for example, saving it to your account, sending it to our AI
          providers to generate the text you ask for, and showing a CV at a link you choose to share.
        </p>
        <p>You&apos;re responsible for having the right to use any content you upload, and for the accuracy of what you send to employers.</p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI-generated content",
    body: (
      <>
        <p>
          The Service uses AI to suggest and write text. AI can make mistakes. Our tools are designed to use only the facts you provide, but you must review
          everything before you use it and make sure it is accurate and truthful. Don&apos;t present experience, qualifications or results you don&apos;t have.
        </p>
        <p>We don&apos;t guarantee that using the Service will get you interviews, job offers or any particular result. Scores such as job fit or ATS checks are guidance, not guarantees.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use the Service to break the law, to deceive employers with false credentials, or to impersonate someone else;</li>
          <li>upload content you don&apos;t have the right to use, or content that is unlawful, hateful or harmful;</li>
          <li>try to access other users&apos; data, probe or attack our systems, or get around plan limits or security measures;</li>
          <li>scrape, copy or resell the Service, or use automated means to overload it or its AI features;</li>
          <li>reverse engineer the Service except where the law allows it.</li>
        </ul>
        <p>We may suspend or close accounts that break these rules.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Shared links and the browser extension",
    body: (
      <>
        <p>
          If you create a shareable CV link, anyone with the link can view that CV until you turn the link off. We count views so we can show them to you. Only
          share links you&apos;re happy to make public.
        </p>
        <p>
          The Chrome extension only acts on the browser tab you choose, when you click it. It never submits applications for you — you review and submit
          everything yourself, and you&apos;re responsible for what you submit to third-party websites.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-party services",
    body: (
      <p>
        The Service relies on third parties such as hosting, database and authentication, AI, email and payment providers (described in our{" "}
        <Link href="/privacy">Privacy Policy</Link>), and it links to sites such as job boards and LinkedIn. We aren&apos;t responsible for third-party websites or
        services, and your use of them is subject to their own terms.
      </p>
    ),
  },
  {
    id: "ip",
    title: "Our intellectual property",
    body: (
      <p>
        The Service, including its software, design, templates and branding, belongs to {LEGAL.company} and its licensors. You may use the templates to create and
        share your own CVs and letters. These Terms don&apos;t give you any other rights in our intellectual property.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Ending your account",
    body: (
      <p>
        You can stop using the Service at any time and ask us to delete your account by emailing {LEGAL.email}. We may suspend or end your access if you seriously
        or repeatedly break these Terms, if required by law, or if we stop offering the Service — in which case we&apos;ll try to give you reasonable notice and a
        chance to export your documents.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <p>
        The Service is provided &quot;as is&quot; and &quot;as available&quot;. To the extent the law allows, we disclaim all warranties, express or implied, including
        merchantability, fitness for a particular purpose and non-infringement. We don&apos;t promise the Service will be uninterrupted or error-free. Please keep
        your own copies of important documents (you can export PDF, Word, text and JSON at any time).
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <p>
        To the extent the law allows, {LEGAL.company} won&apos;t be liable for indirect, incidental, special or consequential losses, or for lost profits, data,
        opportunities or goodwill. Our total liability for any claim related to the Service is limited to the amount you paid us in the 12 months before the claim
        (or USD 50 if you haven&apos;t paid us). Nothing in these Terms limits liability that can&apos;t be limited by law, or your statutory rights as a consumer.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These Terms are governed by {law}, and disputes will be handled by {courts}, unless the consumer laws of the country where you live give you the right to
        bring a claim there.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    body: (
      <p>
        We may update these Terms from time to time. If a change is significant, we&apos;ll let you know by email or in the app before it takes effect. If you keep
        using the Service after the change, the new Terms apply.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      current="/terms"
      intro={<p>These Terms explain the rules for using CForC, what you can expect from us, and how subscriptions work. We&apos;ve tried to keep them short and in plain English.</p>}
      sections={sections}
    />
  );
}
