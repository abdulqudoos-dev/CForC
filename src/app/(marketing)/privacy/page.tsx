import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How CForC collects, uses and protects your personal data, including the CVs and cover letters you create.",
  alternates: { canonical: "/privacy" },
};

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        {LEGAL.company} runs CForC and is responsible for your personal data under this policy (the &quot;controller&quot;). You can contact us about privacy at{" "}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
        {LEGAL.address ? `, or write to ${LEGAL.address}` : ""}.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <h3>Information you give us</h3>
        <ul>
          <li>
            <strong>Account details:</strong> your email address and password (stored securely as a hash by our authentication provider). If you sign in with
            Google, we receive your name, email address and profile picture from Google.
          </li>
          <li>
            <strong>Your documents and profile:</strong> CVs, cover letters, job descriptions you save, outreach messages, LinkedIn drafts, AI chat history, and
            the profile details you choose to add (such as phone number, links, work authorization, salary expectations and other context for the AI).
          </li>
          <li>
            <strong>Uploaded files:</strong> when you upload a CV, text is extracted in your browser. The text (and, for scanned PDFs, the file) is sent to our
            servers and AI provider to structure it. We keep the resulting CV, not the original file.
          </li>
          <li>
            <strong>Payments:</strong> handled by Creem, our merchant of record, which collects your payment and billing details directly. We receive your plan, billing status and limited details such as the last four digits of
            your card and country — never your full card number.
          </li>
          <li>
            <strong>Support messages</strong> you send us.
          </li>
        </ul>
        <h3>Information collected automatically</h3>
        <ul>
          <li>Technical data our hosting and database providers log to run and secure the Service, such as IP address, browser type, and request times.</li>
          <li>For shareable CV links: when someone opens your link, we record the time and the referring website so we can show you view counts. We don&apos;t identify the viewer.</li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    body: (
      <>
        <ul>
          <li>To provide the Service: save and sync your documents, generate and edit text with AI, export files, and show shared CVs.</li>
          <li>To manage your account and subscription, and send service emails (such as sign-in links, password resets and receipts).</li>
          <li>To keep the Service secure, prevent abuse and enforce plan limits.</li>
          <li>To provide support and improve the Service.</li>
        </ul>
        <p>
          <strong>We do not sell your personal data, and we don&apos;t use it for advertising.</strong> We don&apos;t share your CVs with employers or anyone else
          unless you choose to (for example by sharing a link or sending a document yourself).
        </p>
        <p>
          Our legal bases (where GDPR or UK GDPR applies) are: performing our contract with you (running the Service), our legitimate interests (security, abuse
          prevention and improvement), your consent (where we ask for it), and legal obligations (such as tax records).
        </p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI processing",
    body: (
      <p>
        When you use AI features, the relevant content — for example your CV, profile context and the job description — is sent to our AI provider (Anthropic
        and/or OpenAI) to produce a result. We use their business APIs, which by default don&apos;t use API data to train their models. AI results are generated for
        you and saved to your account like any other document.
      </p>
    ),
  },
  {
    id: "providers",
    title: "Who we share data with",
    body: (
      <>
        <p>We use trusted service providers who process data on our behalf, under contracts that require them to protect it:</p>
        <ul>
          <li>
            <strong>Supabase</strong> — database, authentication and account emails.
          </li>
          <li>
            <strong>Vercel</strong> — website hosting.
          </li>
          <li>
            <strong>Anthropic and/or OpenAI</strong> — AI text generation.
          </li>
          <li>
            <strong>Creem</strong> — payments, subscriptions, tax and invoices (as merchant of record; Creem is an independent controller of the payment data it collects).
          </li>
          <li>
            <strong>Google</strong> — only if you choose to sign in with Google.
          </li>
        </ul>
        <p>We may also disclose information if required by law, or to protect the rights and safety of our users and the Service, or as part of a business transfer (with notice to you).</p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Our providers may process data in countries other than yours, including the United States. Where required, transfers are protected by safeguards such as
        the European Commission&apos;s Standard Contractual Clauses or equivalent mechanisms.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: (
      <p>
        We keep your account and documents while your account is active. If you delete a document, it&apos;s removed from your account straight away. If you ask us
        to delete your account, we delete your data within 30 days, except limited records we must keep for legal or tax reasons (such as invoices). Backups are
        overwritten on a rolling basis.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Data is encrypted in transit (HTTPS) and at rest by our providers. Each account can only access its own data, enforced in the database (row-level
        security). No system is perfectly secure, so please use a strong password and keep it private.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        We use essential cookies to keep you signed in, and your browser&apos;s local storage to keep a copy of your work on your device so the app is fast and
        works offline. We don&apos;t use advertising or third-party tracking cookies. The Chrome extension stores your profile in Chrome&apos;s local storage on your
        computer and only reads a web page when you click it.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>
          Depending on where you live (for example under GDPR, UK GDPR or US state laws such as the CCPA), you may have the right to access, correct, download,
          delete or restrict the use of your personal data, to object to processing, and to withdraw consent. You can export your CVs from the app at any time.
        </p>
        <p>
          To use these rights, email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. We&apos;ll reply within 30 days. You also have the right to complain to your
          local data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>The Service isn&apos;t intended for anyone under 16, and we don&apos;t knowingly collect their data. If you think a child has given us data, contact us and we&apos;ll delete it.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We&apos;ll update this policy when our practices change and show the new date at the top. For significant changes we&apos;ll notify you by email or in the
        app. See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      current="/privacy"
      intro={
        <p>
          Your CV contains a lot of personal information. This policy explains what we collect, why, who helps us process it, and the choices you have. The short
          version: we use your data to run CForC for you, we never sell it, and you can export or delete it at any time.
        </p>
      }
      sections={sections}
    />
  );
}
