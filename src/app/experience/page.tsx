import type { Metadata } from "next";
import Image from "next/image";
import { Download, ExternalLink } from "lucide-react";
import { buttonClass } from "@/components/Button";
import {
  Article,
  Emoji,
  PageSection,
  PageTitle,
  SectionTitle,
  Tag,
} from "@/components/Section";
import {
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  OWNER,
  PAGE_UPDATED,
  SKILLS,
  VOLUNTEERING,
} from "@/lib/site";

export const metadata: Metadata = { title: "Experience" };

export default function Page() {
  return (
    <PageSection updatedAt={PAGE_UPDATED.experience}>
      <PageTitle
        title="Experience"
        description="Where I've worked and what I got up to there. The short version: lots of building, plus looking after the servers."
      />
      <p>
        <a
          href={OWNER.cv}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("secondary")}
        >
          <Download className="size-4" aria-hidden />
          Grab my CV (PDF)
        </a>
      </p>

      <SectionTitle>Jobs</SectionTitle>
      <ol className="flex max-w-3xl flex-col gap-10">
        {EXPERIENCE.map((job) => (
          <li key={`${job.org}-${job.role}`}>
            <Article
              icon={
                <OrgLogo
                  org={job.org}
                  logo={"logo" in job ? job.logo : undefined}
                />
              }
              title={
                <>
                  {job.role} {job.current && <Tag>Current</Tag>}
                </>
              }
              subtitle={`${job.org} · ${job.period}`}
            >
              <ul className="list-disc pl-5">
                {job.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </Article>
          </li>
        ))}
      </ol>

      <SectionTitle>Giving back</SectionTitle>
      <ul className="flex max-w-3xl flex-col gap-10">
        {VOLUNTEERING.map((v) => (
          <li key={v.org}>
            <Article
              icon={<Emoji symbol="🤝" label="handshake" />}
              title={v.role}
              subtitle={`${v.org} · ${v.period}`}
            >
              <p>{v.body}</p>
            </Article>
          </li>
        ))}
      </ul>

      <SectionTitle>Education</SectionTitle>
      <Article
        className="max-w-3xl"
        icon={<Emoji symbol="🎓" label="graduation cap" />}
        title={EDUCATION.degree}
        subtitle={`${EDUCATION.school} · ${EDUCATION.period}`}
      >
        <p>{EDUCATION.note}</p>
      </Article>

      <SectionTitle>Certificates</SectionTitle>
      <ul className="grid max-w-4xl gap-8 sm:grid-cols-2">
        {CERTIFICATES.map((c) => (
          <li key={c.image}>
            <a
              href={c.image}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border-2 border-foreground bg-background p-2"
            >
              <div className="relative aspect-[1.414] overflow-hidden">
                <Image
                  src={c.image}
                  alt={`${c.title} certificate from ${c.issuer}`}
                  fill
                  sizes="(min-width: 640px) 440px, 90vw"
                  className="object-contain"
                />
              </div>
            </a>
            <p className="mt-2 font-bold">{c.title}</p>
            <p className="flex items-center gap-2 text-base">
              {c.issuer} · {c.period}
              <ExternalLink className="size-3.5" aria-label="Opens full size" />
            </p>
          </li>
        ))}
      </ul>

      <SectionTitle>Things I work with</SectionTitle>
      <ul className="flex max-w-3xl flex-wrap gap-2">
        {SKILLS.map((s) => (
          <li key={s} className="border-2 border-foreground px-3">
            {s}
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

/** A company's logo as a small square beside the job title; initials when there's no logo. */
function OrgLogo({ org, logo }: { org: string; logo?: string }) {
  const initials = org
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w) && w !== "The")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <span className="inline-grid size-[1.2em] place-items-center overflow-hidden border-2 border-foreground bg-background align-[-0.2em]">
      {logo ? (
        <Image
          src={logo}
          alt={`${org} logo`}
          width={96}
          height={96}
          className="size-full object-contain"
        />
      ) : (
        <span aria-label={`${org} logo`} className="text-[0.45em] font-bold">
          {initials}
        </span>
      )}
    </span>
  );
}
