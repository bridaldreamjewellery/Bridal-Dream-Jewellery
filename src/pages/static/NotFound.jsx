import ErrorArt from "../../ui/art/images/ErrorArt";
import SimpleButton from "../../ui/custom/buttons/SimpleButton";
import paths from "../../router/path";
import StaticPage, { Section } from "./StaticPage";

export default function NotFound() {
  return (
    <StaticPage
      art={<ErrorArt className="w-full" />}
      title="Page not found"
      intro="404 — We could not find the page you were looking for."
    >
      <Section title="Where to go next">
        <p>
          The link may be out of date, or the page may have moved. You can return home or browse
          the collection.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <SimpleButton to={paths.home}>Back to homepage</SimpleButton>
          <SimpleButton to={paths.allProducts} variant="outline">
            Browse products
          </SimpleButton>
        </div>
      </Section>
    </StaticPage>
  );
}
