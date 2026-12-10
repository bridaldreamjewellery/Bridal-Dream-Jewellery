import { Children, isValidElement } from "react";
import SimpleButton from "../../ui/custom/buttons/SimpleButton";
import sectionId from "./sectionId";

/* The site body is fixed and non-scrolling (see index.css), so every
   content page scrolls inside its own fixed container. */
export default function StaticPage({
  title,
  updated,
  intro,
  art,
  sectionTitles,
  children,
}) {
  const childSectionTitles = Children.toArray(children)
    .filter((child) => isValidElement(child) && child.type === Section)
    .map((child) => child.props.title);
  const sections = sectionTitles ?? childSectionTitles;

  function scrollToSection(sectionTitle) {
    document
      .getElementById(sectionId(sectionTitle))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-bg font-body text-text">
      <main className="mx-auto max-w-3xl px-6 pt-12 pb-16 sm:pt-16">
        <div className={art ? "grid items-center gap-8 sm:grid-cols-[1fr_16rem]" : ""}>
          <div>
            <h1 className="font-heading text-4xl font-light sm:text-5xl">{title}</h1>
            {updated && <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>}
            {intro && <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">{intro}</p>}
          </div>
          {art && (
            <div className="order-first mx-auto w-full max-w-xs sm:order-none" aria-hidden="true">
              {art}
            </div>
          )}
        </div>
        {sections.length > 0 && (
          <nav className="mt-8 flex flex-wrap items-center gap-2" aria-label="On this page">
            <span className="mr-1 text-sm text-muted">On this page:</span>
            {sections.map((sectionTitle) => (
              <SimpleButton
                key={sectionTitle}
                variant="outline"
                size="sm"
                onClick={() => scrollToSection(sectionTitle)}
              >
                {sectionTitle}
              </SimpleButton>
            ))}
          </nav>
        )}
        <div className="mt-4">{children}</div>
      </main>
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <section
      id={sectionId(title)}
      className="mt-10 scroll-mt-24 border-t border-thread/30 pt-6"
    >
      <h2 className="font-heading text-2xl font-medium">{title}</h2>
      <div className="mt-3 max-w-prose space-y-3 leading-relaxed text-muted [&_strong]:font-medium [&_strong]:text-text [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}