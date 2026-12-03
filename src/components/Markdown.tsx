import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

/** Maps Markdown to the notebook look: printed text on the lines, headings in pen. */
const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h2 className="font-hand text-4xl leading-[calc(var(--line)*2)] font-bold text-pen">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="font-hand text-4xl leading-[calc(var(--line)*2)] font-bold text-pen">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-xl font-semibold text-ink">{children}</h3>
  ),
  h4: ({ children }) => <h3 className="font-semibold text-ink">{children}</h3>,
  a: ({ href = "", children }) => {
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className="font-medium text-pen underline decoration-pen/40 underline-offset-4 hover:decoration-pen"
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => (
    <ul className="list-disc pl-6 marker:text-pen">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 marker:font-semibold marker:text-pen">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-pen/40 pl-4 text-ink-soft italic">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) =>
    // Fenced blocks get a language-* class; inline code doesn't.
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="rounded bg-pen-soft px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
        {children}
      </code>
    ),
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-lg bg-ink p-4 font-mono text-sm leading-6 text-paper">
      {children}
    </pre>
  ),
  img: ({ src, alt = "" }) => (
    // Post images come from anywhere with unknown sizes, so next/image doesn't fit here.
    <img
      src={typeof src === "string" ? src : undefined}
      alt={alt}
      loading="lazy"
      className="my-2 h-auto max-w-full rounded-lg shadow-sm"
    />
  ),
  hr: () => <hr className="border-pen/30" />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b-2 border-pen/30 px-3 font-semibold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-rule px-3">{children}</td>
  ),
};

/** Renders a post's Markdown. Raw HTML in posts is ignored, so nothing can inject scripts. */
export function PostBody({ markdown }: { markdown: string }) {
  return (
    <div className="max-w-2xl space-y-[var(--line)] text-body leading-(--line) text-ink">
      <Markdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {markdown}
      </Markdown>
    </div>
  );
}
