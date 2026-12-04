import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

/** Maps Markdown to the site's look: bold headings, underlined links, thick rules. */
const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h2 className="mt-4 text-3xl leading-tight font-bold">{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-4 text-3xl leading-tight font-bold">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-2 text-2xl leading-tight font-bold">{children}</h3>
  ),
  h4: ({ children }) => <h3 className="font-bold">{children}</h3>,
  a: ({ href = "", children }) => {
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className="link font-semibold"
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => <ul className="list-disc pl-6">{children}</ul>,
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 marker:font-bold">{children}</ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-foreground pl-4 italic">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) =>
    // Fenced blocks get a language-* class; inline code doesn't.
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
        {children}
      </code>
    ),
  pre: ({ children }) => (
    <pre className="overflow-x-auto bg-primary p-4 font-mono text-sm leading-6 text-background">
      {children}
    </pre>
  ),
  img: ({ src, alt = "" }) => (
    // Post images come from anywhere with unknown sizes, so next/image doesn't fit here.
    <img
      src={typeof src === "string" ? src : undefined}
      alt={alt}
      loading="lazy"
      className="my-2 h-auto max-w-full border-2 border-foreground"
    />
  ),
  hr: () => <hr className="border-t-2 border-foreground" />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b-2 border-foreground px-3 py-1 font-bold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-line px-3 py-1">{children}</td>
  ),
};

/** Renders a post's Markdown. Raw HTML in posts is ignored, so nothing can inject scripts. */
export function PostBody({ markdown }: { markdown: string }) {
  return (
    <div className="flex max-w-3xl flex-col gap-4 text-body">
      <Markdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {markdown}
      </Markdown>
    </div>
  );
}
