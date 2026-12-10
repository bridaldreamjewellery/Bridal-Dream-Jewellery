import PrivacyArt from "../../ui/art/images/PrivacyArt";
import StaticPage, { Section } from "./StaticPage";
import { shop } from "../../data/shop";

export default function Privacy() {
  return (
    <StaticPage
      art={<PrivacyArt className="w-full" />}
      title="Privacy Policy"
      updated="December 2026"
      intro="We keep this simple: we only collect what we need to deliver your order. We do not ask for passwords or any other confidential information."
    >
      <Section title="What we collect">
        <p>When you place an order or contact us, we may ask for:</p>
        <ul>
          <li>Your name</li>
          <li>Your phone or WhatsApp number</li>
          <li>Your delivery address and city</li>
          <li>The products, colours and quantities you want</li>
        </ul>
      </Section>

      <Section title="What we never ask for">
        <ul>
          <li>Passwords of any kind. You do not need an account to order from us.</li>
          <li>Card PINs, one-time codes (OTP) or your online banking login.</li>
          <li>CNIC copies or any other identity documents.</li>
        </ul>
        <p>If anyone claiming to be from {shop.name} asks for these, please do not share them and tell us right away.</p>
      </Section>

      <Section title="Advance payments">
        <p>
          If you choose to pay in advance, our team will contact you directly, confirm your order, and
          explain how to send the payment. We only ask for the payment amount for your own order,
          and we do not store your banking credentials.
        </p>
      </Section>

      <Section title="How we use your information">
        <ul>
          <li>To confirm, prepare and deliver your order.</li>
          <li>To contact you about your order, such as confirming details or advance payment.</li>
          <li>To handle returns of products marked as returnable, and to answer your questions.</li>
        </ul>
        <p>We do not sell your information, and we do not use it for anything unrelated to your order.</p>
      </Section>

      <Section title="Who we share it with">
        <p>
          We share your name, phone number and address only with the delivery company that carries
          your parcel, and only so they can deliver it. We may also disclose information if the law requires it.
        </p>
      </Section>

      <Section title="WhatsApp and third-party links">
        <p>
          Our contact buttons open WhatsApp. Messages you send there are handled under WhatsApp's own
          privacy policy as well as this one. We are not responsible for the content or privacy practices of other websites.
        </p>
      </Section>

      <Section title="Your device">
        <p>
          The site saves your light or dark theme choice in your browser's local storage so it looks
          the way you left it. This stays on your device and does not identify you.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep order details only as long as needed to complete your order, handle any return, and
          meet our record-keeping needs. You can ask us to delete your details at any time, unless we must keep them by law.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          You can ask us to show, correct or delete the information we hold about you. Message us on
          WhatsApp at {shop.contacts.map((c) => c.display).join(" or ")}.
        </p>
      </Section>

      <Section title="Changes">
        <p>If we change this policy, the updated version will appear on this page with a new date.</p>
      </Section>
    </StaticPage>
  );
}