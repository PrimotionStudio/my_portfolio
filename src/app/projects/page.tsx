import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { buttonClass } from "@/components/Button";
import { Article, Callout, PageSection, PageTitle } from "@/components/Section";
import { PAGE_UPDATED, PRIVATE_WORK, PROJECTS } from "@/lib/site";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return (
    <PageSection updatedAt={PAGE_UPDATED.projects}>
      <PageTitle
        title="Projects"
        description="Some things I've built that you can go and look at."
      />

      <Callout>
        <p className="flex items-center gap-2 font-bold">
          <Lock className="size-5 shrink-0" aria-hidden />
          Heads up: this is only a small slice of my work.
        </p>
        <p className="mt-1">
          A lot of what I build lives inside companies and schools, and I keep
          my clients&apos; work private. So you won&apos;t find it here. Some of
          that private work:
        </p>
        <ul className="mt-2 list-disc pl-5">
          {PRIVATE_WORK.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Callout>

      <ul className="mt-4 grid gap-x-10 gap-y-12 md:grid-cols-2">
        {PROJECTS.map((p) => (
          <li key={p.title} className="flex flex-col gap-4">
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[16/10] overflow-hidden border-2 border-foreground bg-subtle"
            >
              <Image
                src={p.image}
                alt={`Screenshot of ${p.title}`}
                fill
                sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 90vw"
                className="object-cover object-top transition duration-500 group-hover:scale-[1.02]"
              />
            </a>
            <Article title={p.title} subtitle={p.kind} headingLevel="h2">
              <p>{p.body}</p>
              <p>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex min-h-11 items-center gap-1.5 font-semibold"
                >
                  {p.linkLabel}
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              </p>
            </Article>
          </li>
        ))}
      </ul>

      <div className="mt-8 max-w-3xl">
        <p className="text-xl font-bold">Want to see more?</p>
        <p className="mt-1">
          Happy to talk you through work that&apos;s similar to what you need,
          as far as each client is okay with.
        </p>
        <Link href="/contact" className={buttonClass("primary", "mt-4")}>
          Let&apos;s talk
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </PageSection>
  );
}
