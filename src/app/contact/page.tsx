import type { Metadata } from "next";
import {
  ArrowUpRight,
  AtSign,
  Mail,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { buttonClass } from "@/components/Button";
import { PageSection, PageTitle, SectionTitle } from "@/components/Section";
import { OWNER, PAGE_UPDATED, SERVICES, SOCIALS } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

const MAIL_LINK = `mailto:${OWNER.email}?subject=${encodeURIComponent("Project enquiry")}`;

/** An icon sitting on the text baseline, sized to the surrounding words. */
function InlineIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon className="inline size-[1.25em] align-[-0.25em]" aria-hidden />;
}

export default function Page() {
  return (
    <PageSection updatedAt={PAGE_UPDATED.contact}>
      <PageTitle
        title="Contact"
        description="Got something in mind? Send me a quick message, no need to make it formal. Just tell me what you need."
      />

      <p>
        <a href={MAIL_LINK} className={buttonClass("primary", "h-auto py-3")}>
          <Mail className="size-5 shrink-0" aria-hidden />
          <span className="break-all">Email me (fastest): {OWNER.email}</span>
        </a>
      </p>

      <p>
        <InlineIcon icon={MessageCircle} /> Prefer chatting? Message me on{" "}
        <a
          href={OWNER.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="link font-semibold"
        >
          WhatsApp
        </a>
        .
      </p>
      <p>
        <InlineIcon icon={Phone} /> Or just call me on{" "}
        <a
          href={`tel:${OWNER.phone.replaceAll(" ", "")}`}
          className="link font-semibold"
        >
          {OWNER.phone}
        </a>
        .
      </p>
      <p>
        <InlineIcon icon={AtSign} /> You can also find me on{" "}
        {SOCIALS.map((s, i) => (
          <span key={s.label}>
            {i > 0 && (i === SOCIALS.length - 1 ? " and " : ", ")}
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-flex items-center gap-0.5 font-semibold"
            >
              {s.label}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </span>
        ))}
        .
      </p>

      <SectionTitle>Things I can help with</SectionTitle>
      <ul className="flex max-w-3xl flex-col gap-3">
        {SERVICES.map((s) => (
          <li key={s.key} className="flex gap-3">
            <span aria-hidden className="font-bold">
              ✓
            </span>
            <span>
              <strong className="font-bold">{s.title}.</strong> {s.body}
            </span>
          </li>
        ))}
      </ul>

      <SectionTitle>What happens after you message me</SectionTitle>
      <ol className="max-w-3xl list-decimal pl-6 marker:font-bold">
        <li>You tell me what you need, in your own words.</li>
        <li>I reply with any questions and a simple plan.</li>
        <li>
          We agree on what to build and when. Then I get to work and keep you
          posted as it comes together.
        </li>
      </ol>
      <p className="mt-4">
        I&apos;m in {OWNER.location}. By the way, you can call me Prime.
      </p>
    </PageSection>
  );
}
