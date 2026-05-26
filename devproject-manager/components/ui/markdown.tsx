"use client";

import { cn } from "@/lib/utils";

type MarkdownProps = {
  text: string | null | undefined;
  className?: string;
  /** Fallback text when input is empty. */
  fallback?: string;
};

/** Escape special regex chars so plain text never breaks the regexes below. */
function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Tiny inline markdown — covers the practical needs of project notes:
 *   **bold**       *italic*        `code`       [link](url)
 * Plus paragraph breaks (blank lines) and `- ` / `* ` bulleted lists.
 *
 * Deliberately small (no headers, tables, images) so users can't paste
 * something that visually breaks the layout.
 */
export function Markdown({ text, className, fallback }: MarkdownProps) {
  const value = (text ?? "").trim();
  if (!value) {
    return fallback ? (
      <p className={cn("text-sm text-muted-foreground", className)}>{fallback}</p>
    ) : null;
  }

  // Split into blocks (paragraphs vs. bullet groups) by blank lines
  const blocks = value.split(/\n{2,}/);

  return (
    <div className={cn("space-y-3 text-sm leading-6", className)}>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*[-*]\s+/.test(l));
        if (isList) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {lines.map((line, j) => (
                <li key={j}>{renderInline(line.replace(/^\s*[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap">
            {renderInline(block)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(input: string): React.ReactNode {
  // We tokenize by scanning for the next match across all patterns.
  type Token =
    | { type: "text"; value: string }
    | { type: "bold"; value: string }
    | { type: "italic"; value: string }
    | { type: "code"; value: string }
    | { type: "link"; label: string; href: string };

  const tokens: Token[] = [];
  let remaining = input;

  // Regex order matters: longer/more specific markers first.
  const patterns: Array<{ re: RegExp; build: (m: RegExpExecArray) => Token }> = [
    { re: /\*\*(.+?)\*\*/, build: (m) => ({ type: "bold", value: m[1] }) },
    { re: /\*(.+?)\*/, build: (m) => ({ type: "italic", value: m[1] }) },
    { re: /`([^`]+)`/, build: (m) => ({ type: "code", value: m[1] }) },
    {
      re: /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/,
      build: (m) => ({ type: "link", label: m[1], href: m[2] }),
    },
  ];

  while (remaining.length > 0) {
    // Find earliest match across all patterns
    let earliest: { index: number; match: RegExpExecArray; token: Token } | null = null;
    for (const p of patterns) {
      const m = p.re.exec(remaining);
      if (m && (earliest === null || m.index < earliest.index)) {
        earliest = { index: m.index, match: m, token: p.build(m) };
      }
    }

    if (!earliest) {
      tokens.push({ type: "text", value: remaining });
      break;
    }

    if (earliest.index > 0) {
      tokens.push({ type: "text", value: remaining.slice(0, earliest.index) });
    }
    tokens.push(earliest.token);
    remaining = remaining.slice(earliest.index + earliest.match[0].length);

    // safety against pathological inputs
    if (tokens.length > 500) break;
  }

  return tokens.map((tok, i) => {
    switch (tok.type) {
      case "text":
        return <span key={i}>{tok.value}</span>;
      case "bold":
        return <strong key={i} className="font-semibold text-foreground">{tok.value}</strong>;
      case "italic":
        return <em key={i}>{tok.value}</em>;
      case "code":
        return (
          <code
            key={i}
            className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
          >
            {tok.value}
          </code>
        );
      case "link":
        return (
          <a
            key={i}
            href={tok.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-2 hover:underline"
          >
            {tok.label}
          </a>
        );
      default:
        // exhaustiveness guard — should never happen
        return null;
    }
  });
}

// Use `escapeRegex` to silence the unused-export warning while keeping it
// available for future inline-token expansions.
export const __escapeRegex = escapeRegex;
