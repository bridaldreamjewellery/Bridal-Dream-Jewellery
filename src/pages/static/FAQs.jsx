import { useState } from "react";
import FaqArt from "../../ui/art/images/FaqArt";
import StaticPage, { Reveal } from "./StaticPage";
import sectionId from "./sectionId";
import { shop } from "../../data/shop";

const phones = shop.contacts.map((c) => c.display).join(" or ");

const groups = [
  {
    title: "Ordering",
    items: [
      ["How do I place an order?", "Message us on WhatsApp with the product, colour, quantity and your delivery details. Our team will confirm availability and the total, then you choose how to pay."],
      ["Do I need to create an account or password?", "No. You never need an account or password. We only ask for the details needed to deliver your order."],
      ["Can I visit the shop instead?", `Yes. We are in ${shop.area}. Message us first so we can confirm the items you want to see are in stock.`],
      ["Is an item in stock if it is on the website?", "Our team confirms stock when you place your order. If something is sold out, we will tell you and suggest similar pieces."],
    ],
  },
  {
    title: "Payment",
    items: [
      ["What payment options do you offer?", "Cash on Delivery (COD) and advance payment. You choose when your order is confirmed."],
      ["How does advance payment work?", "Our team contacts you first and explains how to send the payment. Your order is prepared and dispatched after we receive it."],
      ["Do you ever ask for my password, PIN or OTP?", "Never. Please do not share these with anyone, including people claiming to be us."],
    ],
  },
  {
    title: "Delivery",
    items: [
      ["Do you deliver across Pakistan?", "We deliver online by courier. Message us with your city and we will confirm delivery and any delivery charges."],
      ["How long will delivery take?", "Timing depends on your city and the courier. Our team will give you an estimate when confirming your order. Delays can happen around holidays or bad weather."],
      ["What if I am not available when the parcel arrives?", "Please keep your phone reachable. If the rider cannot reach you, we may contact you to arrange another attempt."],
    ],
  },
  {
    title: "Returns",
    items: [
      ["Can I return my order?", "Only products marked as returnable can be returned. Items not marked as returnable cannot be returned or refunded."],
      ["What condition must a return be in?", "Unused, in original condition and packaging, and reported to us within the time stated for that product."],
      ["I received a damaged or wrong item. What do I do?", "Message us the same day with photos of the item and parcel, and we will put it right."],
    ],
  },
  {
    title: "Products",
    items: [
      ["Is your jewellery real gold or silver?", "No. All our jewellery is artificial. It is not made of precious metals or stones."],
      ["Will the colour match the photo exactly?", "It may differ slightly because of screen settings, lighting and small variations between pieces. Ask us for extra photos or a video before ordering if colour matters to you."],
      ["How do I make my jewellery last longer?", "Keep it dry, avoid perfume, sweat and chemicals, and store it in a pouch or box when not in use."],
      ["I have sensitive skin. Is it safe?", "Some people react to fashion jewellery. Ask us about materials before you buy, and stop wearing a piece if it irritates your skin."],
    ],
  },
  {
    title: "Sales and discounts",
    items: [
      ["Do you run sales?", "Yes, from time to time. Sales and discounts are time-limited. When one ends, the regular price returns and new offers may follow."],
      ["Can I get a sale price after the offer ends?", "No. The offer valid on the day your order is confirmed applies. Offers are not applied to earlier orders."],
      ["Can I combine two offers?", "Not unless the offer says so."],
    ],
  },
  {
    title: "Your information",
    items: [
      ["What personal information do you collect?", "Your name, phone number, delivery address and order details, only so we can deliver your order. Read more in our Privacy Policy."],
    ],
  },
];

function Question({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-medium transition-colors hover:text-accent"
      >
        {question}
        <span
          aria-hidden="true"
          className={`grid size-8 shrink-0 place-items-center rounded-full text-lg transition-[rotate,background-color] duration-300 ${
            open ? "rotate-45 bg-accent text-on-accent" : "bg-accent-soft text-accent"
          }`}
        >
          +
        </span>
      </button>
      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-prose pb-4 leading-relaxed text-muted">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function FAQs() {
  return (
    <StaticPage
      art={<FaqArt className="w-full" />}
      title="Frequently Asked Questions"
      intro={`Quick answers about ordering, payment, delivery and returns. Can't find yours? WhatsApp us on ${phones}.`}
      sectionTitles={groups.map((group) => group.title)}
    >
      {groups.map((g) => (
        <section key={g.title} id={sectionId(g.title)} className="scroll-mt-24">
          <Reveal>
            <div className="rounded-2xl border border-border bg-surface px-5 pt-5 pb-2 sm:px-7">
              <h2 className="text-xl font-semibold">{g.title}</h2>
              <div className="mt-2 divide-y divide-border">
                {g.items.map(([q, a]) => (
                  <Question key={q} question={q} answer={a} />
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      ))}
    </StaticPage>
  );
}