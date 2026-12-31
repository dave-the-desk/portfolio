import { readFile } from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import ContentImage from "./ContentImage";

interface ArticleProps {
  slug: string;
  image?: string;
  directory?: string;
}

export default async function Article({
  slug,
  image,
  directory,
}: ArticleProps) {
  const namePattern = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;
  if (!namePattern.test(slug) || (directory && !namePattern.test(directory))) {
    throw new Error("Invalid article path");
  }

  const filePath = path.join(
    process.cwd(), "app", "content", "public", directory ?? "", slug, `${slug}.md`
  );
  const markdown = await readFile(filePath, "utf8");
  const content = markdown.replaceAll("{{image}}", () => image ?? "");

  return (
    <section className="brushed-aluminum instrument-panel article-vfd">
      <h2 className="instrument-label vfd-doc-label">Documentation</h2>

      <article className="vfd-doc-screen vfd-copy">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            h3: ({ children }) => children === "NoProgressForNow"
              ? null
              : <h3>{children}</h3>,
            table: ({ children }) => (
              <div
                className="vfd-doc-table"
                role="region"
                aria-label="Scrollable article table"
                tabIndex={0}
              >
                <table>{children}</table>
              </div>
            ),
            img: ({ src, alt, title }) => {
              if (typeof src !== "string" || !src) return null;

              // vfd-logo floats compact green artwork beside text; original preserves colors.
              const isLogo = title === "vfd-logo";
              const isDiagram =
                isLogo ||
                title === "vfd-diagram" ||
                (title !== "original" &&
                  /architecture|diagram|schematic|flowchart/i.test(
                    `${alt ?? ""} ${src}`
                  ));

              return (
                <span
                  className={
                    isLogo
                      ? "vfd-doc-media vfd-doc-diagram vfd-doc-logo"
                      : isDiagram
                        ? "vfd-doc-media vfd-doc-diagram"
                        : "vfd-doc-media"
                  }
                >
                  <ContentImage
                    src={src}
                    alt={alt ?? ""}
                    title={
                      isLogo || title === "vfd-diagram" || title === "original"
                        ? undefined
                        : title
                    }
                    sizes={isLogo ? "112px" : undefined}
                  />
                </span>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </article>
    </section>
  );
}
