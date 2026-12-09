import { Fragment, type CSSProperties } from "react";

import { cx } from "@/lib/cx";

import { parseBody, parseInline } from "../body";

function Inline({ text }: { text: string }) {
  return parseInline(text).map((part, i) =>
    part.kind === "bold" ? (
      <strong key={i}>{part.text}</strong>
    ) : part.kind === "link" ? (
      <a key={i} href={part.href} rel="noopener noreferrer" className="underline">
        {part.text}
      </a>
    ) : (
      <Fragment key={i}>{part.text}</Fragment>
    ),
  );
}

/** Texto de una página institucional. Se arma con elementos de React: nunca se inserta HTML. */
export function PageBody({
  body,
  className,
  style,
}: {
  body: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={cx("grid gap-4", className)} style={style}>
      {parseBody(body).map((block, i) =>
        block.type === "heading" ? (
          <h2 key={i} className="display mt-4 text-display-xs">
            {block.text}
          </h2>
        ) : block.type === "list" ? (
          <ul key={i} className="grid list-disc gap-1 pl-6">
            {block.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline text={block.text} />
          </p>
        ),
      )}
    </div>
  );
}
