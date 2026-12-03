"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Bold,
  Eye,
  ExternalLink,
  Heading,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  PenLine,
  Quote,
  Send,
  Trash2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { deletePost, savePost } from "@/app/admin/actions";
import { buttonClass } from "@/components/Button";
import { PostBody } from "@/components/Markdown";
import { StatusPill } from "@/components/admin/StatusPill";
import { formatDate, formatShortDateTime } from "@/lib/format";
import { slugify, type SaveIntent } from "@/lib/post-schema";
import type { EditorPost } from "@/lib/posts";

type Fields = { title: string; content: string; slug: string; excerpt: string };
type Backup = Fields & { savedAt: number };

const BACKUP_DELAY_MS = 500;

const SUCCESS_TOAST = {
  save: "Saved",
  publish: "Published. It's live on the blog",
  unpublish: "Unpublished. Only you can see it now",
} as const satisfies Record<SaveIntent, string>;

/** The editable fields of a post, or blanks for a new one. */
function fieldsOf(post?: EditorPost): Fields {
  return {
    title: post?.title ?? "",
    content: post?.content ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
  };
}

/** True when two sets of fields hold the same text. */
function sameFields(a: Fields, b: Fields) {
  return (
    a.title === b.title &&
    a.content === b.content &&
    a.slug === b.slug &&
    a.excerpt === b.excerpt
  );
}

/* -------------------------------------------------------------------------- */
/* Local backup: phones kill background tabs, so unsaved writing is kept      */
/* in the browser until it reaches the server.                                */
/* -------------------------------------------------------------------------- */

/** Reads the unsaved copy of a post, if this browser has one. */
function readBackup(key: string): Backup | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Backup) : null;
  } catch {
    // Storage unavailable or corrupted: there is simply no backup.
    return null;
  }
}

/** Stores (or, with null, forgets) the unsaved copy of a post. */
function writeBackup(key: string, value: Backup | null) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    // Storage unavailable (private mode, quota): backups quietly turn off.
  }
}

/* -------------------------------------------------------------------------- */
/* Formatting toolbar                                                         */
/* -------------------------------------------------------------------------- */

type Edit = { text: string; selStart: number; selEnd: number };

/** Puts `before`/`after` around the selection (or a placeholder word). */
function wrap(
  text: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): Edit {
  const picked = text.slice(start, end) || placeholder;
  return {
    text: text.slice(0, start) + before + picked + after + text.slice(end),
    selStart: start + before.length,
    selEnd: start + before.length + picked.length,
  };
}

/** Adds `prefix` to the start of every line the selection touches. */
function prefixLines(
  text: string,
  start: number,
  end: number,
  prefix: (i: number) => string,
): Edit {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const block = text.slice(lineStart, end);
  const prefixed = block
    .split("\n")
    .map((line, i) => prefix(i) + line)
    .join("\n");
  return {
    text: text.slice(0, lineStart) + prefixed + text.slice(end),
    selStart: lineStart + prefixed.length,
    selEnd: lineStart + prefixed.length,
  };
}

const TOOLS: {
  label: string;
  icon: LucideIcon;
  apply: (text: string, start: number, end: number) => Edit;
}[] = [
  {
    label: "Bold",
    icon: Bold,
    apply: (t, s, e) => wrap(t, s, e, "**", "**", "bold text"),
  },
  {
    label: "Italic",
    icon: Italic,
    apply: (t, s, e) => wrap(t, s, e, "*", "*", "italic text"),
  },
  {
    label: "Heading",
    icon: Heading,
    apply: (t, s, e) => prefixLines(t, s, e, () => "## "),
  },
  {
    label: "List",
    icon: List,
    apply: (t, s, e) => prefixLines(t, s, e, () => "- "),
  },
  {
    label: "Numbers",
    icon: ListOrdered,
    apply: (t, s, e) => prefixLines(t, s, e, (i) => `${i + 1}. `),
  },
  {
    label: "Quote",
    icon: Quote,
    apply: (t, s, e) => prefixLines(t, s, e, () => "> "),
  },
  {
    label: "Link",
    icon: LinkIcon,
    apply: (t, s, e) => wrap(t, s, e, "[", "](https://)", "link text"),
  },
];

/* -------------------------------------------------------------------------- */
/* Editor                                                                     */
/* -------------------------------------------------------------------------- */

const INPUT =
  "w-full rounded-lg border border-rule bg-paper px-4 text-body text-ink outline-none focus:border-pen focus:ring-2 focus:ring-pen/20";

/** Write, preview, save, publish and delete one post. Used for new and existing posts. */
export function PostEditor({ post }: { post?: EditorPost }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backupKey = `post-backup:${post?.id ?? "new"}`;

  const [saved, setSaved] = useState(() => fieldsOf(post));
  const [fields, setFields] = useState(() => fieldsOf(post));
  const [meta, setMeta] = useState(() => ({
    status: post?.status ?? ("DRAFT" as const),
    publishedAt: post?.publishedAt ?? null,
    updatedAt: post?.updatedAt ?? null,
  }));
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [backup, setBackup] = useState<Backup | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  const isNew = !post;
  const isLive = meta.status === "PUBLISHED";
  const dirty = !sameFields(fields, saved);

  // Offer back any writing that never made it to the server.
  useEffect(() => {
    const found = readBackup(backupKey);
    if (found && !sameFields(found, fieldsOf(post))) setBackup(found);
  }, [backupKey, post]);

  // Keep a copy of unsaved writing in the browser, a moment after typing stops.
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(
      () => writeBackup(backupKey, { ...fields, savedAt: Date.now() }),
      BACKUP_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [backupKey, dirty, fields]);

  // Closing or reloading the tab with unsaved changes asks first.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (key: keyof Fields) => (value: string) =>
    setFields((f) => ({ ...f, [key]: value }));

  const applyTool = (tool: (typeof TOOLS)[number]) => {
    const el = textareaRef.current;
    if (!el) return;
    const edit = tool.apply(fields.content, el.selectionStart, el.selectionEnd);
    set("content")(edit.text);
    // Wait for React to put the new text in before moving the cursor.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(edit.selStart, edit.selEnd);
    });
  };

  const save = (intent: SaveIntent) =>
    startTransition(async () => {
      const result = await savePost({ id: post?.id, intent, ...fields });
      if (result.outcome === "error") {
        toast.error(result.message);
        return;
      }
      writeBackup(backupKey, null);
      toast.success(SUCCESS_TOAST[intent]);
      if (isNew) {
        // Further saves should update this post, not create another one.
        router.replace(`/admin/posts/${result.id}`);
        return;
      }
      const next = { ...fields, slug: result.slug };
      setFields(next);
      setSaved(next);
      setMeta({
        status: result.status,
        publishedAt: result.publishedAt,
        updatedAt: result.updatedAt,
      });
    });

  const remove = () =>
    startTransition(async () => {
      if (!post) return;
      writeBackup(backupKey, null);
      await deletePost(post.id);
    });

  const publicPath = `/blog/${saved.slug}`;

  return (
    <div className="off-lines max-w-2xl">
      <p className="mb-3">
        <Link
          href="/admin"
          className="inline-flex min-h-10 items-center gap-1 font-semibold text-pen hover:underline"
        >
          ← All posts
        </Link>
      </p>

      {/* One place that says what state this post is in. */}
      <div
        role="status"
        className={cn(
          "mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-4 py-3",
          isLive
            ? "border-green-700/20 bg-green-50"
            : "border-amber-700/20 bg-amber-50",
        )}
      >
        {isNew ? (
          <span className="font-medium text-ink">
            New post. It stays private until you publish it.
          </span>
        ) : (
          <>
            <StatusPill status={meta.status} />
            <span className="font-medium text-ink">
              {isLive && meta.publishedAt
                ? `On the blog since ${formatDate(meta.publishedAt)}.`
                : "Only you can see this."}
            </span>
            {isLive && (
              <a
                href={publicPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-pen underline-offset-4 hover:underline"
              >
                Open it
                <ExternalLink className="size-4" aria-hidden />
              </a>
            )}
          </>
        )}
      </div>

      {backup && (
        <div className="mb-5 rounded-lg border border-pen/30 bg-pen-soft p-4">
          <p className="font-medium text-ink">
            You have unsaved writing from{" "}
            {formatShortDateTime(new Date(backup.savedAt))}.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={buttonClass("primary")}
              onClick={() => {
                const { savedAt: _, ...restored } = backup;
                setFields(restored);
                setBackup(null);
              }}
            >
              <Undo2 className="size-5" aria-hidden />
              Bring it back
            </button>
            <button
              type="button"
              className={buttonClass("secondary")}
              onClick={() => {
                writeBackup(backupKey, null);
                setBackup(null);
              }}
            >
              Throw it away
            </button>
          </div>
        </div>
      )}

      <label htmlFor="title" className="sr-only">
        Title
      </label>
      <input
        id="title"
        value={fields.title}
        onChange={(e) => set("title")(e.target.value)}
        placeholder="Title"
        autoCapitalize="sentences"
        className="w-full border-b-2 border-rule bg-transparent pb-1 font-hand text-4xl leading-[calc(var(--line)*1.5)] font-bold text-ink outline-none placeholder:text-ink-soft/50 focus:border-pen sm:text-5xl"
      />

      {/* Write / Preview */}
      <div
        role="tablist"
        aria-label="Editor mode"
        className="mt-5 mb-3 grid grid-cols-2 gap-1 rounded-lg bg-pen-soft p-1 sm:inline-grid"
      >
        {(
          [
            { key: "write", label: "Write", icon: PenLine },
            { key: "preview", label: "Preview", icon: Eye },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 font-semibold transition",
              tab === key
                ? "bg-paper text-pen shadow-sm"
                : "text-ink-soft hover:text-pen",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === "write" ? (
        <>
          <div
            aria-label="Formatting"
            className="mb-2 flex gap-1.5 overflow-x-auto pb-1"
          >
            {TOOLS.map((tool) => (
              <button
                key={tool.label}
                type="button"
                // Keep the textarea's selection when the button is tapped.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyTool(tool)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-rule bg-paper px-3 text-sm font-semibold text-ink hover:border-pen hover:text-pen"
              >
                <tool.icon className="size-4" aria-hidden />
                {tool.label}
              </button>
            ))}
          </div>
          <label htmlFor="content" className="sr-only">
            Post
          </label>
          <textarea
            id="content"
            ref={textareaRef}
            value={fields.content}
            onChange={(e) => set("content")(e.target.value)}
            placeholder="Start writing…"
            autoCapitalize="sentences"
            className="ruled-field field-sizing-content block min-h-[55dvh] w-full resize-none rounded-lg border border-rule bg-paper px-4 pt-0 pb-[var(--line)] text-body text-ink outline-none placeholder:text-ink-soft/50 focus:border-pen"
          />
        </>
      ) : (
        <div className="min-h-[55dvh] rounded-lg border border-dashed border-pen/40 p-4">
          {fields.content.trim() ? (
            <PostBody markdown={fields.content} />
          ) : (
            <p className="text-ink-soft">Nothing to preview yet.</p>
          )}
        </div>
      )}

      <details className="mt-5 rounded-lg border border-rule bg-paper p-4">
        <summary className="cursor-pointer font-semibold text-ink">
          Link and summary (optional)
        </summary>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <label htmlFor="slug" className="block font-semibold text-ink">
              Link
            </label>
            <div className="flex items-center gap-1">
              <span className="shrink-0 text-ink-soft">/blog/</span>
              <input
                id="slug"
                value={fields.slug}
                onChange={(e) => set("slug")(e.target.value)}
                placeholder={slugify(fields.title || "my-post")}
                autoCapitalize="none"
                autoCorrect="off"
                className={cn(INPUT, "min-h-12")}
              />
            </div>
            <p className="text-sm text-ink-soft">
              {isLive
                ? "Changing this breaks links people have already shared."
                : "Leave it empty and it's made from the title."}
            </p>
          </div>
          <div className="space-y-2">
            <label htmlFor="excerpt" className="block font-semibold text-ink">
              Summary
            </label>
            <textarea
              id="excerpt"
              value={fields.excerpt}
              onChange={(e) => set("excerpt")(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Shown on the blog list and in link previews. Leave it empty to use the start of the post."
              className={cn(INPUT, "py-3")}
            />
          </div>
        </div>
      </details>

      {!isNew && (
        <div className="mt-8 rounded-lg border border-red-700/20 p-4">
          {confirmDelete ? (
            <>
              <p className="font-semibold text-ink">
                Delete &ldquo;{saved.title}&rdquo; for good? This can&apos;t be
                undone.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={remove}
                  className={buttonClass("danger")}
                >
                  <Trash2 className="size-5" aria-hidden />
                  Yes, delete it
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className={buttonClass("secondary")}
                >
                  Keep it
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className={buttonClass("quiet", "text-red-700")}
            >
              <Trash2 className="size-5" aria-hidden />
              Delete this post
            </button>
          )}
        </div>
      )}

      {/* Sticks above the phone tab bar so saving is always one tap away. */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-2 mt-6 flex flex-wrap items-center gap-2 rounded-t-xl border-t border-rule bg-paper/95 px-2 py-3 backdrop-blur sm:bottom-0">
        {isLive ? (
          <>
            <button
              type="button"
              disabled={pending || !dirty}
              onClick={() => save("save")}
              className={buttonClass("primary", "flex-1 sm:flex-none")}
            >
              <Send className="size-5" aria-hidden />
              {pending ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => save("unpublish")}
              className={buttonClass("secondary", "flex-1 sm:flex-none")}
            >
              Unpublish
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => save("publish")}
              className={buttonClass("primary", "flex-1 sm:flex-none")}
            >
              <Send className="size-5" aria-hidden />
              {pending ? "Saving…" : "Publish"}
            </button>
            <button
              type="button"
              disabled={pending || (!isNew && !dirty)}
              onClick={() => save("save")}
              className={buttonClass("secondary", "flex-1 sm:flex-none")}
            >
              Save draft
            </button>
          </>
        )}
        <span className="w-full text-sm text-ink-soft sm:ml-auto sm:w-auto">
          {dirty
            ? "Unsaved changes"
            : meta.updatedAt
              ? `Saved ${formatShortDateTime(meta.updatedAt)}`
              : "Nothing written yet"}
        </span>
      </div>
    </div>
  );
}
