import { readdirSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/Button";
import { PortraitCarousel } from "@/components/PortraitCarousel";
import {
  Article,
  Callout,
  Emoji,
  PageSection,
  SectionTitle,
} from "@/components/Section";
import {
  ABOUT_ME,
  OWNER,
  PAGE_UPDATED,
  PRINCIPLES,
  SERVICES,
  SUMMARY,
} from "@/lib/site";

const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;

/** Every photo dropped into public/portraits joins the carousel, in file-name order. */
function getPortraits() {
  const dir = path.join(process.cwd(), "public", "portraits");
  return readdirSync(dir)
    .filter((f) => IMAGE_FILE.test(f))
    .sort()
    .map((f) => `/portraits/${f}`);
}

const SERVICE_EMOJI = {
  web: { symbol: "🌐", label: "globe" },
  systems: { symbol: "🧩", label: "puzzle piece" },
  email: { symbol: "✉️", label: "envelope" },
  video: { symbol: "🎥", label: "movie camera" },
} as const satisfies Record<
  (typeof SERVICES)[number]["key"],
  { symbol: string; label: string }
>;

const ABOUT_EMOJI = {
  chess: { symbol: "♟️", label: "chess pawn" },
  cod: { symbol: "🎮", label: "video game controller" },
  swim: { symbol: "🏊", label: "swimmer" },
  terminal: { symbol: "💻", label: "laptop" },
  linux: { symbol: "🐧", label: "penguin" },
} as const satisfies Record<
  (typeof ABOUT_ME)[number]["key"],
  { symbol: string; label: string }
>;

export default function Page() {
  return (
    <PageSection updatedAt={PAGE_UPDATED.home}>
      {/* ---------------------------------------------------------------- */}
      {/* Intro                                                            */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex flex-col-reverse gap-8 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-2xl flex-col gap-4">
          <div>
            <p>
              Hi, I&apos;m <Emoji symbol="👋" label="waving hand" />
            </p>
            <h1 className="text-4xl leading-tight font-bold sm:text-5xl">
              {OWNER.name}
            </h1>
            <p className="mt-1 text-xl font-semibold">{OWNER.role}</p>
          </div>
          <p>
            I build websites, web apps and systems for businesses and schools. I
            can also set you up with your own private email and video meetings,
            so you stop renting them.
          </p>
          <p>
            My name&apos;s {OWNER.legalName}, but most people call me{" "}
            <strong className="font-bold">{OWNER.nickname}</strong>. Martins is
            fine too, though I&apos;d love it if you went with Prime, Prime
            Okanlawon or Mr. Okanlawon.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/contact" className={buttonClass("primary")}>
              Let&apos;s work together
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/projects" className={buttonClass("secondary")}>
              See what I&apos;ve built
            </Link>
          </div>
        </div>
        <PortraitCarousel images={getPortraits()} name={OWNER.nickname} />
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Professional summary                                             */}
      {/* ---------------------------------------------------------------- */}
      <SectionTitle>What I do</SectionTitle>
      {SUMMARY.map((p) => (
        <p key={p} className="max-w-3xl">
          {p}
        </p>
      ))}

      {/* ---------------------------------------------------------------- */}
      {/* Simple is best                                                   */}
      {/* ---------------------------------------------------------------- */}
      <SectionTitle>My one rule: simple is best</SectionTitle>
      <p className="max-w-3xl">
        This goes for everything I make, from the screens people tap on to the
        code behind them. If there&apos;s a simpler way that works, I pick it.
        Simple stuff is easier to use, cheaper to run and a lot harder to break.
      </p>
      <ol className="grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="flex gap-3">
            <span className="text-2xl leading-tight font-bold">{i + 1}.</span>
            <div>
              <h3 className="font-bold">{p.title}</h3>
              <p>{p.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* ---------------------------------------------------------------- */}
      {/* Services                                                         */}
      {/* ---------------------------------------------------------------- */}
      <SectionTitle>How I can help</SectionTitle>
      <div className="grid max-w-4xl gap-8 sm:grid-cols-2">
        {SERVICES.map((s) => (
          <Article
            key={s.key}
            icon={<Emoji {...SERVICE_EMOJI[s.key]} />}
            title={s.title}
          >
            <p>{s.body}</p>
          </Article>
        ))}
      </div>
      <Callout className="mt-4">
        <p className="text-xl font-bold">Sound like what you need?</p>
        <p className="mt-1">
          Drop me a few lines about it. I&apos;ll get back to you with a simple
          plan and an honest idea of what it&apos;ll take.
        </p>
        <Link href="/contact" className={buttonClass("primary", "mt-4")}>
          Say hello
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Callout>

      {/* ---------------------------------------------------------------- */}
      {/* About me                                                         */}
      {/* ---------------------------------------------------------------- */}
      <SectionTitle>A bit about me</SectionTitle>
      <p>When I&apos;m not working, this is usually what I&apos;m up to.</p>
      <ul className="flex max-w-3xl flex-col gap-3">
        {ABOUT_ME.map((a) => (
          <li key={a.key}>
            <Emoji {...ABOUT_EMOJI[a.key]} />{" "}
            <strong className="font-bold">{a.title}.</strong> {a.body}
          </li>
        ))}
      </ul>
      <p className="mt-4">Thanks for stopping by! ~ Prime</p>
    </PageSection>
  );
}
