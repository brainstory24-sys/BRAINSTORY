import type { ReactNode } from "react";
import sanitizeHtml from "sanitize-html";
import { parseEditorDocument } from "@/lib/editor-document";

/**
 * Renders saved article content on the public site WITHOUT trusting it.
 *
 * - Editor content (TipTap JSON) is turned into React elements. No HTML string is ever built, so
 *   nothing in the content can inject markup, and URLs are checked before they reach href/src.
 * - Old content that was saved as an HTML string is passed through an allow-list sanitizer.
 */

type Mark = { type?: string; attrs?: Record<string, unknown> };
type DocNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: Mark[];
};

const SAFE_LINK = /^(https?:\/\/[^\s"'<>`]+|mailto:[^\s"'<>`]+|tel:[+\d\s().-]+|\/(?!\/)[^\s"'<>`]*|#[\w-]*)$/i;
const SAFE_IMAGE = /^(https?:\/\/[^\s"'<>`]+|\/uploads\/[\w.-]+)$/i;

function safeLink(value: unknown): string | null {
  const href = typeof value === "string" ? value.trim() : "";
  return href && !href.includes("\\") && SAFE_LINK.test(href) ? href : null;
}

function safeImage(value: unknown): string | null {
  const src = typeof value === "string" ? value.trim() : "";
  return src && SAFE_IMAGE.test(src) ? src : null;
}

function toInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

function renderText(node: DocNode, key: string): ReactNode {
  let output: ReactNode = (node.text ?? "").replace(/\u00a0/g, " ");
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        output = <strong>{output}</strong>;
        break;
      case "italic":
        output = <em>{output}</em>;
        break;
      case "underline":
        output = <u>{output}</u>;
        break;
      case "strike":
        output = <s>{output}</s>;
        break;
      case "code":
        output = <code>{output}</code>;
        break;
      case "link": {
        const href = safeLink(mark.attrs?.href);
        if (href) {
          output = (
            <a href={href} rel="noopener noreferrer nofollow" target="_blank">
              {output}
            </a>
          );
        }
        break;
      }
      default:
        break;
    }
  }
  return <span key={key}>{output}</span>;
}

const isImageNode = (node: DocNode) => node.type === "customImage" || node.type === "image";
const plainText = (node: DocNode): string =>
  (node.text ?? "") + (node.content ?? []).map(plainText).join("");
/** A paragraph with nothing visible in it (no content, or only spaces and line breaks). */
const isBlankParagraph = (node: DocNode) =>
  node.type === "paragraph" && plainText(node).replace(/ /g, " ").trim() === "";

/** Photos that sit one after another are shown together as a tidy grid instead of a tall stack. */
function renderChildren(node: DocNode, key: string): ReactNode[] {
  const children = node.content ?? [];
  const output: ReactNode[] = [];
  let index = 0;
  while (index < children.length) {
    const child = children[index];
    if (isImageNode(child)) {
      // Blank paragraphs between photos do not split the group.
      let end = index;
      let probe = index + 1;
      while (probe < children.length && (isImageNode(children[probe]) || isBlankParagraph(children[probe]))) {
        if (isImageNode(children[probe])) end = probe;
        probe += 1;
      }
      const run = children.slice(index, end + 1).filter((item) => isImageNode(item) && safeImage(item.attrs?.src));
      if (run.length >= 2) {
        output.push(
          <div
            key={`${key}.${index}`}
            style={{
              display: "grid",
              gap: "0.75rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              margin: "1.75rem 0",
            }}
          >
            {run.map((item, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                alt={typeof item.attrs?.alt === "string" ? item.attrs.alt : ""}
                loading="lazy"
                src={safeImage(item.attrs?.src) as string}
                style={{ aspectRatio: "4 / 3", borderRadius: "0.75rem", height: "100%", objectFit: "cover", width: "100%" }}
              />
            ))}
          </div>,
        );
        index = end + 1;
        continue;
      }
    }
    output.push(renderNode(child, `${key}.${index}`));
    index += 1;
  }
  return output;
}

function renderNode(node: DocNode, key: string): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      if (isBlankParagraph(node)) return null;
      return <p key={key}>{renderChildren(node, key)}</p>;
    case "heading": {
      const level = toInt(node.attrs?.level, 1, 6, 2);
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return <Tag key={key}>{renderChildren(node, key)}</Tag>;
    }
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "blockquote":
      return <blockquote key={key}>{renderChildren(node, key)}</blockquote>;
    case "bulletList":
    case "taskList":
      return <ul key={key}>{renderChildren(node, key)}</ul>;
    case "orderedList":
      return (
        <ol key={key} start={toInt(node.attrs?.start, 1, 100000, 1)}>
          {renderChildren(node, key)}
        </ol>
      );
    case "listItem":
      return <li key={key}>{renderChildren(node, key)}</li>;
    case "taskItem":
      return (
        <li key={key} style={{ listStyle: "none" }}>
          <input checked={node.attrs?.checked === true} disabled readOnly style={{ marginRight: "0.5rem" }} type="checkbox" />
          {renderChildren(node, key)}
        </li>
      );
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{(node.content ?? []).map((child) => child.text ?? "").join("")}</code>
        </pre>
      );
    case "table":
      return (
        <table key={key}>
          <tbody>{renderChildren(node, key)}</tbody>
        </table>
      );
    case "tableRow":
      return <tr key={key}>{renderChildren(node, key)}</tr>;
    case "tableHeader":
      return (
        <th
          key={key}
          colSpan={toInt(node.attrs?.colspan, 1, 20, 1)}
          rowSpan={toInt(node.attrs?.rowspan, 1, 20, 1)}
        >
          {renderChildren(node, key)}
        </th>
      );
    case "tableCell":
      return (
        <td
          key={key}
          colSpan={toInt(node.attrs?.colspan, 1, 20, 1)}
          rowSpan={toInt(node.attrs?.rowspan, 1, 20, 1)}
        >
          {renderChildren(node, key)}
        </td>
      );
    case "customImage":
    case "image": {
      const src = safeImage(node.attrs?.src);
      if (!src) return null;
      const rawWidth = Number(node.attrs?.width);
      const width = rawWidth > 0 ? toInt(rawWidth, 1, 100, 100) : 100;
      const alignment = node.attrs?.alignment;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={key}
          alt={typeof node.attrs?.alt === "string" ? node.attrs.alt : ""}
          loading="lazy"
          src={src}
          style={{
            display: "block",
            height: "auto",
            borderRadius: "0.75rem",
            margin: "1.75rem auto",
            marginLeft: alignment === "right" ? "auto" : undefined,
            marginRight: alignment === "left" ? "auto" : undefined,
            width: `${width}%`,
          }}
        />
      );
    }
    case "gallery": {
      const images = Array.isArray(node.attrs?.images) ? (node.attrs.images as { src?: unknown; alt?: unknown }[]) : [];
      const columns = toInt(node.attrs?.columns, 2, 4, 2);
      return (
        <div key={key} style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {images.slice(0, 40).map((image, index) => {
            const src = safeImage(image?.src);
            if (!src) return null;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${key}.${index}`}
                alt={typeof image.alt === "string" ? image.alt : ""}
                loading="lazy"
                src={src}
                style={{ height: "auto", width: "100%" }}
              />
            );
          })}
        </div>
      );
    }
    default:
      // Unknown node types are skipped rather than rendered.
      return null;
  }
}

function sanitizeLegacyHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "a", "b", "blockquote", "br", "code", "div", "em", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img",
      "li", "ol", "p", "pre", "s", "span", "strong", "sub", "sup", "table", "tbody", "td", "th", "thead", "tr",
      "u", "ul",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedClasses: { "*": [/^ql-[\w-]+$/] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow", target: "_blank" }),
    },
  });
}

type ContentRendererProps = {
  value: string;
  className?: string;
};

export default function ContentRenderer({ value, className }: ContentRendererProps) {
  const raw = value.trim();
  if (!raw) return null;

  const doc = raw.startsWith("{") ? parseEditorDocument(raw) as DocNode | null : null;

  if (doc) {
    return <div className={className}>{renderChildren(doc, "n")}</div>;
  }

  return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeLegacyHtml(raw) }} />;
}
