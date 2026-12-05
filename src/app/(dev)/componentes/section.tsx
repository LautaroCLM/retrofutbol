import type { ReactNode } from "react";

export function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t-2 border-ink py-8">
      <h2 className="display text-display-sm">{title}</h2>
      {note ? <p className="mt-1 max-w-[70ch] text-sm text-muted">{note}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}
