import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { Icon, Plate } from "@/components/ui";
import { MermaidDiagram } from "./mermaid-diagram";

type Block =
  | { kind: "heading"; level: 2 | 3 | 4; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "code"; lang: string; code: string }
  | { kind: "quote"; lines: string[] }
  | { kind: "list"; ordered: boolean; items: { text: string; checked?: boolean; subitems: string[] }[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "details"; summary: string; body: string }
  | { kind: "hr" };

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableDivider(line: string): boolean {
  return /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push({ kind: "hr" });
      i++;
      continue;
    }

    if (trimmed === "<details>") {
      let summary = "Reveal answer";
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== "</details>") {
        const sumMatch = lines[i].trim().match(/^<summary>([\s\S]*?)<\/summary>$/);
        if (sumMatch) {
          summary = sumMatch[1].trim();
        } else {
          bodyLines.push(lines[i]);
        }
        i++;
      }
      if (i < lines.length && lines[i].trim() === "</details>") i++;
      blocks.push({ kind: "details", summary, body: bodyLines.join("\n").trim() });
      continue;
    }

    const fence = trimmed.match(/^```([\w-]*)$/);
    if (fence) {
      const lang = fence[1] ?? "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    const heading = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1].length as 2 | 3 | 4, text: heading[2].trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ kind: "quote", lines: quoteLines });
      continue;
    }

    if (trimmed.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = parseTableRow(trimmed);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push({ kind: "table", headers, rows });
      continue;
    }

    const listMatch = line.match(/^([-*]|\d+\.)\s+(.*)$/);
    if (listMatch) {
      const ordered = /^\d+\./.test(listMatch[1]);
      const items: { text: string; checked?: boolean; subitems: string[] }[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        const top = ordered ? cur.match(/^\d+\.\s+(.*)$/) : cur.match(/^[-*]\s+(.*)$/);
        const nested = cur.match(/^\s{2,}(?:[-*]|\d+\.)\s+(.*)$/);
        if (top) {
          const check = !ordered ? top[1].match(/^\[( |x|X)\]\s+(.*)$/) : null;
          items.push(
            check
              ? { text: check[2], checked: check[1].toLowerCase() === "x", subitems: [] }
              : { text: top[1], subitems: [] },
          );
          i++;
        } else if (nested && items.length > 0) {
          items[items.length - 1].subitems.push(nested[1]);
          i++;
        } else if (cur.trim() === "") {
          break;
        } else if (/^\s{2,}/.test(cur) && items.length > 0) {
          items[items.length - 1].text += ` ${cur.trim()}`;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      lines[i].trim() !== "<details>" &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^([-*]|\d+\.)\s+/.test(lines[i]) &&
      !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: "paragraph", text: paraLines.join(" ") });
    } else {
      i++;
    }
  }

  return blocks;
}

// A link destination may hold one level of balanced parentheses, as CommonMark allows
const LINK = /\[[^\]]+\]\((?:[^()]|\([^()]*\))+\)/;
const INLINE = new RegExp("(\\*\\*[^*]+\\*\\*|\\*[^*]+\\*|`[^`]+`|" + LINK.source + ")", "g");

export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;

  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const token = match[0];

    if (token.startsWith("**") && token.endsWith("**")) {
      out.push(
        <strong key={key++} className="font-semibold text-foreground">
          {renderInline(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      out.push(<em key={key++}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      out.push(
        <code key={key++} className="rounded-xs bg-card-secondary px-1.5 py-0.5 font-mono text-[0.88em] wrap-anywhere text-foreground">
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const link = token.match(/^\[([^\]]+)\]\((.+)\)$/);
      if (link) {
        const [, label, href] = link;
        if (href.startsWith("glossary:")) {
          const slug = href.slice("glossary:".length);
          out.push(
            <Link
              key={key++}
              href={`/glossary/#${slug}`}
              className="text-accent-text underline decoration-accent/50 underline-offset-3 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {label}
            </Link>,
          );
        } else if (href.startsWith("https://") || href.startsWith("http://")) {
          out.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="wrap-anywhere text-accent-text underline underline-offset-3 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {label}
            </a>,
          );
        } else {
          out.push(
            <Link
              key={key++}
              href={href}
              className="text-accent-text underline underline-offset-3 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {label}
            </Link>,
          );
        }
      } else {
        out.push(token);
      }
    }

    last = start + token.length;
  }

  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Renders a curriculum lesson's Markdown body using the site's typography and Plate tokens. */
export function LessonContent({ markdown }: { markdown: string }) {
  const blocks = parseBlocks(markdown);

  return (
    <article className="grid min-w-0 gap-s text-step--1 leading-relaxed text-foreground">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2 key={index} className="mt-s border-t border-line pt-s font-heading text-step-1 font-bold first:mt-0 first:border-t-0 first:pt-0">
                  {renderInline(block.text)}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={index} className="mt-xs font-heading text-step-0 font-bold">
                  {renderInline(block.text)}
                </h3>
              );
            }
            return (
              <h4 key={index} className="mt-2xs font-heading text-step--1 font-bold">
                {renderInline(block.text)}
              </h4>
            );

          case "paragraph":
            return <p key={index}>{renderInline(block.text)}</p>;

          case "hr":
            return <hr key={index} className="my-xs border-line" />;

          case "quote":
            return (
              <blockquote key={index} className="grid gap-2xs border-l-2 border-accent bg-card px-s py-xs text-step--1 text-foreground">
                {block.lines.map((line, i) => (
                  <p key={i}>{renderInline(line)}</p>
                ))}
              </blockquote>
            );

          case "code":
            if (block.lang === "mermaid") {
              return <MermaidDiagram key={index} code={block.code} />;
            }
            return (
              <Plate key={index} corners="tr-bl" cut="sm" className="overflow-hidden">
                {block.lang && (
                  <div className="border-b border-line bg-card-secondary px-s py-3xs font-heading text-step--3 font-bold tracking-[0.08em] text-muted uppercase">
                    {block.lang}
                  </div>
                )}
                <pre className="overflow-x-auto p-s font-mono text-step--2 leading-relaxed">
                  <code>{block.code}</code>
                </pre>
              </Plate>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            const hasCheckboxes = block.items.some((item) => item.checked !== undefined);
            return (
              <ListTag
                key={index}
                className={
                  hasCheckboxes
                    ? "grid gap-2xs pl-0"
                    : block.ordered
                      ? "grid list-decimal gap-2xs pl-m"
                      : "grid list-disc gap-2xs pl-m"
                }
              >
                {block.items.map((item, i) => (
                  <li key={i} className={hasCheckboxes ? "flex min-w-0 items-start gap-2xs" : "min-w-0"}>
                    {item.checked !== undefined ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="mt-1 grid size-4 flex-none place-items-center border border-control-line bg-card font-heading text-step--3"
                        >
                          {item.checked ? "✓" : ""}
                        </span>
                        <span className="min-w-0 flex-1">{renderInline(item.text)}</span>
                      </>
                    ) : (
                      <>
                        <span>{renderInline(item.text)}</span>
                        {item.subitems.length > 0 && (
                          <ul className="mt-3xs grid list-disc gap-3xs pl-m">
                            {item.subitems.map((sub, j) => (
                              <li key={j}>{renderInline(sub)}</li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ListTag>
            );
          }

          case "table":
            return (
              <div key={index} className="overflow-x-auto border border-line">
                <table className="w-full border-collapse text-left text-step--2">
                  <thead>
                    <tr className="border-b border-line bg-card-secondary">
                      {block.headers.map((header, i) => (
                        <th key={i} className="px-xs py-2xs font-heading font-bold tracking-[0.04em] uppercase">
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="border-b border-line last:border-b-0 odd:bg-background even:bg-card">
                        {row.map((cell, c) => (
                          <td key={c} className="px-xs py-2xs align-top">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "details":
            return (
              <Plate key={index} as="details" corners="tr-bl" cut="sm" className="group overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-s px-s py-xs font-heading text-step--1 font-bold select-none hover:text-accent-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden">
                  <span>{renderInline(block.summary)}</span>
                  <Icon
                    name="caret"
                    className="size-2.5 flex-none text-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent"
                  />
                </summary>
                <div className="grid gap-2xs border-t border-line bg-background/60 px-s py-xs text-step--1 text-foreground">
                  {parseBlocks(block.body).map((child, c) =>
                    child.kind === "paragraph" ? <p key={c}>{renderInline(child.text)}</p> : null,
                  )}
                </div>
              </Plate>
            );

          default:
            return <Fragment key={index} />;
        }
      })}
    </article>
  );
}
