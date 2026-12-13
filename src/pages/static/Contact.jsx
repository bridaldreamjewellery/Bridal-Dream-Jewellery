import ContactArt from "../../ui/art/images/ContactArt";
import StaticPage, { Reveal, Section } from "./StaticPage";
import { shop, waLink } from "../../data/shop";

export default function Contact() {
  return (
    <StaticPage
      art={<ContactArt className="w-full" />}
      title="Contact Us"
      intro="The quickest way to reach us is WhatsApp. Message either number below and our team will reply as soon as possible."
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {shop.contacts.map((contact, i) => (
          <li key={contact.wa}>
            <Reveal delay={i * 120} className="h-full">
              <a
                href={waLink(contact.wa)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 text-text transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
              >
                <span className="text-sm text-muted">
                  {contact.name}
                  {contact.role && ` (${contact.role})`}
                </span>
                <span className="mt-1 text-2xl font-semibold tabular-nums">{contact.display}</span>
                <span className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-on-accent transition-colors group-hover:bg-accent-hover">
                  Chat on WhatsApp
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>

      <Section title="Visit the shop">
        <p>
          Bridal Dream is a physical artificial jewellery shop in <strong>{shop.area}</strong>.
          Please message us before visiting so we can confirm the designs you want to see are in stock.
        </p>
      </Section>

      <Section title="When you message us">
        <p>To help us answer faster, please include:</p>
        <ul>
          <li>The product name or a screenshot of the item.</li>
          <li>The colour and quantity you want.</li>
          <li>Your city, so we can confirm delivery.</li>
        </ul>
        <p>
          We will never ask for a password, card PIN or any one-time code. See our{" "}
          <a href="/p/privacy" className="text-accent underline underline-offset-4">
            Privacy Policy
          </a>.
        </p>
      </Section>
    </StaticPage>
  );
}