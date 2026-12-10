import ContactArt from "../../ui/art/images/ContactArt";
import StaticPage, { Section } from "./StaticPage";
import { shop, waLink } from "../../data/shop";

export default function Contact() {
  return (
    <StaticPage
      art={<ContactArt className="w-full" />}
      title="Contact Us"
      intro="The quickest way to reach us is WhatsApp. Message either number below and our team will reply as soon as possible."
    >
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {shop.contacts.map((c) => (
          <li key={c.wa}>
            <a
              href={waLink(c.wa)}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-sm border border-thread/50 px-5 py-4 transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <span className="block text-sm opacity-70">
                {c.name}
                {c.role && ` (${c.role})`}
              </span>
              <span className="block font-heading text-2xl font-medium">{c.display}</span>
              <span className="block text-sm opacity-70">Chat on WhatsApp</span>
            </a>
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