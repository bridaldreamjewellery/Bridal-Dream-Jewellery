import DisclaimerArt from "../../ui/art/images/Disclaimer";
import StaticPage, { Section } from "./StaticPage";
import { shop } from "../../data/shop";

export default function Disclaimer() {
  return (
    <StaticPage
      art={<DisclaimerArt className="w-full" />}
      title="Disclaimer"
      updated="December 2026"
      intro="Please read this so you know exactly what to expect from our products and website."
    >
      <Section title="Artificial jewellery">
        <p>
          Everything {shop.name} sells is <strong>artificial (imitation) jewellery</strong>. It is not
          made of gold, silver, diamonds or other precious metals and stones, and should not be
          treated as an investment or a store of value.
        </p>
      </Section>

      <Section title="Colours, sizes and photos">
        <p>
          We try to show our products accurately, but photos and screens can change how colours and
          finishes look. Sizes and weights are approximate. Pieces may differ slightly from the photos.
        </p>
      </Section>

      <Section title="Skin and allergies">
        <p>
          Some people react to metals or coatings used in fashion jewellery. If you have sensitive
          skin or known allergies, ask us about materials before buying. Stop wearing a piece if it irritates your skin.
        </p>
      </Section>

      <Section title="Wear and care">
        <p>
          Plating and finishes naturally wear with time, especially with exposure to water, sweat,
          perfume and chemicals. We do not guarantee how long a piece will keep its original look.
        </p>
      </Section>

      <Section title="Availability and prices">
        <p>
          Products, stock, prices, sales and discounts can change at any time and may run out.
          Offers are time-limited and expire. An item showing on the site is not a guarantee it is in
          stock until our team confirms your order.
        </p>
      </Section>

      <Section title="Delivery estimates">
        <p>
          Delivery times are estimates. Delays caused by couriers, weather, strikes or holidays are outside our control.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p>
          To the extent allowed by law, {shop.name} is not liable for indirect or incidental losses
          arising from the use of our products or this website, beyond the price paid for the product concerned.
        </p>
      </Section>

      <Section title="External links">
        <p>
          Our website links to WhatsApp and may link to other sites. We do not control them and are not responsible for their content.
        </p>
      </Section>

      <Section title="Questions">
        <p>
          Not sure about something? Message us on WhatsApp at {shop.contacts.map((c) => c.display).join(" or ")}. See also our{" "}
          <a href="/p/terms" className="text-accent underline underline-offset-4">
            Terms and Conditions
          </a>.
        </p>
      </Section>
    </StaticPage>
  );
}