import type { ReactNode } from "react";
import { BackHomeLink } from "@/components/BackHomeLink";

// Shared layout for the terms, privacy and accessibility pages: a title, the
// date of the last update, and readable long-form text.
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children?: ReactNode }) {
  return (
    <main className="flex-1 bg-ink px-5 pt-28 pb-20 text-white md:px-8">
      <article className="mx-auto max-w-3xl">
        <BackHomeLink />
        <h1 className="text-4xl font-bold md:text-5xl">{title}</h1>
        {updated && <p className="mt-3 text-sm text-white/50">עודכן לאחרונה: {updated}</p>}
        <div className="mt-8 leading-relaxed text-white/80 md:text-lg [&_a]:font-bold [&_a]:text-brand-cyan [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-sans [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-white [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-6">
          {children}
        </div>
      </article>
    </main>
  );
}
