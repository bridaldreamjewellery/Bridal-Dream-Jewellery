import TermsArt from "../../ui/art/images/TermsArt";
import StaticPage, { Section } from "./StaticPage";
import { shop } from "../../data/shop";

export default function TermsAndConditions() {
  return (
    <StaticPage
      art={<TermsArt className="w-full" />}
      title="Terms and Conditions"
      updated="December 2026"
      intro={`By ordering from ${shop.name}, you agree to these terms. Please read them before you place an order.`}
    >
      <Section title="About us">
        <p>
          {shop.name} is an artificial jewellery shop in {shop.area}. We sell in our physical shop
          and deliver orders to customers online.
        </p>
      </Section>

      <Section title="How to order">
        <ul>
          <li>Choose the product, colour and quantity you want.</li>
          <li>Send us your order and delivery details on WhatsApp.</li>
          <li>Our team confirms availability, the total price and the delivery charges with you.</li>
          <li>Choose Cash on Delivery or Advance Payment. We dispatch once the order is confirmed.</li>
        </ul>
        <p>An order is only confirmed after our team has confirmed it with you.</p>
      </Section>

      <Section title="Payment options">
        <p>
          <strong>Cash on Delivery (COD):</strong> you pay the delivery rider when the parcel arrives.
        </p>
        <p>
          <strong>Advance payment:</strong> if you choose this, our team will contact you first and
          explain how to pay. Your order is prepared and sent after we receive the advance. We never
          ask for passwords, PINs or one-time codes.
        </p>
        <p>
          We may ask for an advance on some orders, such as large or custom orders. If so, we will tell you before confirming.
        </p>
      </Section>

      <Section title="Prices">
        <p>
          Prices are in Pakistani Rupees (PKR). Prices can change without notice, but the price we
          confirm with you when you order is the price you pay. Delivery charges, if any, are shared before you confirm.
        </p>
      </Section>

      <Section title="Sales, discounts and offers">
        <ul>
          <li>Sales and discounts run for a limited time. Once an offer expires, the regular price applies and new offers may take its place.</li>
          <li>The offer valid on the day your order is confirmed is the one that applies. Offers are not applied to earlier orders.</li>
          <li>Unless an offer says otherwise, it cannot be combined with other offers.</li>
          <li>Offers may be limited to selected products or to available stock.</li>
        </ul>
      </Section>

      <Section title="Colours and appearance">
        <ul>
          <li>Colours can look different in real life because of screen settings, lighting and camera quality.</li>
          <li>Artificial jewellery may vary slightly in shade, size, finish or stone placement between pieces.</li>
          <li>If colour matters to you, ask us before ordering and we can send you more photos or a short video.</li>
        </ul>
        <p>A small difference in shade is not counted as a defect.</p>
      </Section>

      <Section title="Delivery">
        <p>
          We deliver through courier services. Delivery times are estimates and can be affected by
          location, weather, holidays and courier delays. Please provide a complete and correct
          address and a phone number that is reachable. If a parcel cannot be delivered because of a
          wrong address or because nobody answers, we may contact you to arrange another attempt.
        </p>
        <p>Please check the parcel when you receive it, and tell us the same day if it looks damaged.</p>
      </Section>

      <Section title="Returns and exchanges">
        <ul>
          <li><strong>Only products marked as returnable can be returned.</strong> Products not marked as returnable cannot be returned or refunded.</li>
          <li>Returnable items must be unused, in their original condition and packaging.</li>
          <li>You must contact us within the time stated on the product or by our team when you order.</li>
          <li>Return conditions and who pays for return shipping will be explained before you confirm the order.</li>
          <li>If you receive a wrong or damaged item, contact us right away with photos so we can put it right.</li>
        </ul>
      </Section>

      <Section title="Cancelling an order">
        <p>
          You can cancel before your order is dispatched by messaging us. Once dispatched, the order
          can only be cancelled by refusing delivery, which may not be possible for orders where an advance was paid.
        </p>
      </Section>

      <Section title="Product care">
        <p>
          Artificial jewellery lasts longer when kept dry and away from perfume, water, sweat and
          chemicals, and stored in a pouch or box. Wear and fading over time is normal and is not a defect.
        </p>
      </Section>

      <Section title="Using this website">
        <p>
          All content on this site, including text, designs and logos, belongs to {shop.name}. Please
          do not copy it without our permission. We may update the site, products and these terms at
          any time, and the version on this page applies.
        </p>
      </Section>

      <Section title="Governing law">
        <p>These terms are governed by the laws of Pakistan.</p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms? WhatsApp {shop.contacts.map((c) => `${c.name} on ${c.display}`).join(" or ")}.
        </p>
      </Section>
    </StaticPage>
  );
}