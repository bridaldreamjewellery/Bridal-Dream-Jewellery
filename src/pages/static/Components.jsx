import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Link } from "react-router";
import ActionButton from "../../ui/custom/buttons/ActionButton";
import DualCombination from "../../ui/custom/buttons/DualCombination";
import RoundedWithIcon from "../../ui/custom/buttons/RoundedWithIcon";
import SimpleButton from "../../ui/custom/buttons/SimpleButton";
import TextInput from "../../ui/custom/inputs/TextInput";
import ThemeToggle from "../../ui/custom/controls/ThemeToggle";
import ErrorArt from "../../ui/art/images/ErrorArt";
import FaqArt from "../../ui/art/images/FaqArt";
import NoResultsArt from "../../ui/art/images/NoResultsArt";
import ProductsArt from "../../ui/art/images/ProductsArt";
import ProfileArt from "../../ui/art/images/ProfileArt";
import useTheme from "../../context/useTheme";

const illustrations = [
  { title: "Profile", Component: ProfileArt },
  { title: "Products", Component: ProductsArt },
  { title: "Frequently asked questions", Component: FaqArt },
  { title: "No results", Component: NoResultsArt },
  { title: "Error", Component: ErrorArt },
];

export default function Components() {
  const [feedback, setFeedback] = useState("Try a button to see its response.");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { theme } = useTheme();

  function showButtonFeedback(buttonName) {
    setFeedback(`${buttonName} clicked. No data was sent.`);
  }

  return (
    <main className="bg-bg text-text">
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-10 sm:px-8">
        <header className="flex items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
              UI library
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
              Components
            </h1>
            <p className="mt-3 max-w-2xl text-muted">
              Live examples of the buttons, inputs, theme control, and SVG
              illustrations used across the website.
            </p>
          </div>
          <Link
            to="/"
            className="shrink-0 rounded-sm border border-border px-4 py-2 text-sm hover:border-accent hover:text-accent"
          >
            Home
          </Link>
        </header>

        <section aria-labelledby="buttons-heading" className="space-y-5">
          <div>
            <h2 id="buttons-heading" className="font-heading text-2xl font-semibold">
              Buttons
            </h2>
            <p className="text-sm text-muted">
              Each button below responds locally for demonstration.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <article className="space-y-4 rounded-sm border border-border bg-surface p-5">
              <h3 className="font-semibold">SimpleButton</h3>
              <div className="flex flex-wrap gap-3">
                <SimpleButton onClick={() => showButtonFeedback("Simple button")}>
                  Shop collection
                </SimpleButton>
                <SimpleButton
                  variant="outline"
                  onClick={() => showButtonFeedback("Outline button")}
                >
                  Secondary
                </SimpleButton>
              </div>
            </article>

            <article className="space-y-4 rounded-sm border border-border bg-surface p-5">
              <h3 className="font-semibold">ActionButton</h3>
              <ActionButton
                icon={ShoppingBag}
                onClick={() => showButtonFeedback("Action button")}
              >
                Add to bag
              </ActionButton>
            </article>

            <article className="space-y-4 rounded-sm border border-border bg-surface p-5">
              <h3 className="font-semibold">RoundedWithIcon</h3>
              <RoundedWithIcon
                onClick={() => showButtonFeedback("Rounded icon button")}
              >
                View details
              </RoundedWithIcon>
            </article>

            <article className="space-y-4 rounded-sm border border-border bg-surface p-5">
              <h3 className="font-semibold">DualCombination</h3>
              <DualCombination
                primary={{
                  label: "Primary action",
                  onClick: () => showButtonFeedback("Primary combined action"),
                }}
                secondary={{
                  label: "Secondary action",
                  onClick: () => showButtonFeedback("Secondary combined action"),
                }}
              />
            </article>
          </div>
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {feedback}
          </p>
        </section>

        <section aria-labelledby="inputs-heading" className="space-y-5">
          <div>
            <h2 id="inputs-heading" className="font-heading text-2xl font-semibold">
              Inputs
            </h2>
            <p className="text-sm text-muted">
              Values stay in this page and are not submitted.
            </p>
          </div>
          <div className="grid max-w-2xl gap-5 rounded-sm border border-border bg-surface p-5 sm:grid-cols-2">
            <TextInput
              id="demo-name"
              label="Name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
            <TextInput
              id="demo-email"
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
            <p className="text-sm text-muted sm:col-span-2" aria-live="polite">
              Preview: {name || "Your name"} {email ? `(${email})` : ""}
            </p>
          </div>
        </section>

        <section aria-labelledby="controls-heading" className="space-y-5">
          <div>
            <h2 id="controls-heading" className="font-heading text-2xl font-semibold">
              Controls
            </h2>
            <p className="text-sm text-muted">
              Theme is currently <span className="font-semibold">{theme}</span>.
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-sm border border-border bg-surface p-5">
            <ThemeToggle />
            <span>Switch the site theme</span>
          </div>
        </section>

        <section aria-labelledby="illustrations-heading" className="space-y-5">
          <div>
            <h2
              id="illustrations-heading"
              className="font-heading text-2xl font-semibold"
            >
              SVG illustrations
            </h2>
            <p className="text-sm text-muted">
              These responsive illustrations adapt to the selected theme.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {illustrations.map(({ title, Component }) => (
              <figure
                key={title}
                className="overflow-hidden rounded-sm border border-border bg-surface p-4"
              >
                <Component className="h-auto w-full" />
                <figcaption className="mt-3 text-center text-sm font-medium">
                  {title}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
