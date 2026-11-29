import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Plate } from "@/components/ui";
import { MermaidDiagram } from "./mermaid-diagram";

const linkClass =
  "text-accent-text underline underline-offset-3 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const hasClass = (className: string | undefined, name: string) => className?.split(" ").includes(name) ?? false;

/** Lessons link to glossary terms as `[text](glossary:slug)`; anything else keeps react-markdown's URL safety. */
const urlTransform = (url: string) => (url.startsWith("glossary:") ? url : defaultUrlTransform(url));

/** A fenced block: Mermaid renders as a diagram, anything else as a labelled code plate. */
function CodeBlock({ children }: { children?: ReactNode }) {
  const child = Children.toArray(children)[0];
  if (!isValidElement(child)) return null;
  const { className, children: text } = (child as ReactElement<{ className?: string; children?: ReactNode }>).props;
  const lang = /language-([\w-]+)/.exec(className ?? "")?.[1];
  const code = String(text ?? "").replace(/\n$/, "");

  if (lang === "mermaid") return <MermaidDiagram code={code} />;
  return (
    <Plate corners="tr-bl" cut="sm" className="overflow-hidden">
      {lang && (
        <div className="border-b border-line bg-card-secondary px-s py-3xs font-heading text-step--3 font-bold tracking-[0.08em] text-muted uppercase">
          {lang}
        </div>
      )}
      <pre className="overflow-x-auto p-s font-mono text-step--2 leading-relaxed">
        <code>{code}</code>
      </pre>
    </Plate>
  );
}

/** A GFM task-list item: a drawn box beside text that wraps inside its own column. */
function TaskItem({ children }: { children?: ReactNode }) {
  const [box, ...rest] = Children.toArray(children);
  return (
    <li className="flex min-w-0 items-start gap-2xs">
      {box}
      <span className="min-w-0 flex-1">{rest}</span>
    </li>
  );
}

const components: Components = {
  h2: ({ children }) => (
    <h2 className="mt-s border-t border-line pt-s font-heading text-step-1 font-bold first:mt-0 first:border-t-0 first:pt-0">{children}</h2>
  ),
  h3: ({ children }) => <h3 className="mt-xs font-heading text-step-0 font-bold">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-2xs font-heading text-step--1 font-bold">{children}</h4>,
  hr: () => <hr className="my-xs border-line" />,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="grid gap-2xs border-l-2 border-accent bg-card px-s py-xs text-step--1 text-foreground">{children}</blockquote>
  ),
  a: ({ href = "", children }) => {
    if (href.startsWith("glossary:")) {
      return (
        <Link
          href={`/glossary/#${href.slice("glossary:".length)}`}
          className="text-accent-text underline decoration-accent/50 underline-offset-3 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {children}
        </Link>
      );
    }
    if (/^https?:\/\//.test(href)) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`wrap-anywhere ${linkClass}`}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={linkClass}>
        {children}
      </Link>
    );
  },
  code: ({ children }) => (
    <code className="rounded-xs bg-card-secondary px-1.5 py-0.5 font-mono text-[0.88em] wrap-anywhere text-foreground">{children}</code>
  ),
  pre: CodeBlock,
  ul: ({ className, children }: ComponentPropsWithoutRef<"ul">) => (
    <ul className={hasClass(className, "contains-task-list") ? "grid gap-2xs pl-0" : "grid list-disc gap-2xs pl-m"}>{children}</ul>
  ),
  ol: ({ children }) => <ol className="grid list-decimal gap-2xs pl-m">{children}</ol>,
  li: ({ className, children }: ComponentPropsWithoutRef<"li">) =>
    hasClass(className, "task-list-item") ? <TaskItem>{children}</TaskItem> : <li className="min-w-0">{children}</li>,
  input: ({ checked }) => (
    <span
      aria-hidden="true"
      className="mt-1 grid size-4 flex-none place-items-center border border-control-line bg-card font-heading text-step--3"
    >
      {checked ? "✓" : ""}
    </span>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto border border-line">
      <table className="w-full border-collapse text-left text-step--2">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  tr: ({ children }) => <tr className="border-b border-line last:border-b-0 odd:bg-background even:bg-card [thead>&]:bg-card-secondary">{children}</tr>,
  th: ({ children }) => <th className="px-xs py-2xs font-heading font-bold tracking-[0.04em] uppercase">{children}</th>,
  td: ({ children }) => <td className="px-xs py-2xs align-top">{children}</td>,
};

const INLINE_ELEMENTS = ["strong", "em", "code", "a"];

/**
 * Renders Markdown with the site's typography and Plate tokens. Pass `inline` for a single line of text that
 * sits inside another element, such as a flashcard question.
 */
export function Markdown({ children, inline = false }: { children: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={components}
      urlTransform={urlTransform}
      allowedElements={inline ? INLINE_ELEMENTS : undefined}
      unwrapDisallowed={inline}
    >
      {children}
    </ReactMarkdown>
  );
}

/** Renders a curriculum lesson's Markdown body. */
export function LessonContent({ markdown }: { markdown: string }) {
  return (
    <article className="grid min-w-0 gap-s text-step--1 leading-relaxed text-foreground">
      <Markdown>{markdown}</Markdown>
    </article>
  );
}
