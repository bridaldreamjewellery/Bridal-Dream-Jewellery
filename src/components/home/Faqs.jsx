import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { WHATSAPP_URL } from "./siteLinks";

/* A short list of the most asked questions: one viewport tall.
   Click a question and its answer slides open; opening another closes the first. */
const ITEMS = [
  ["How do I place an order?", "Message us on WhatsApp with the product, colour, quantity and your delivery details. Our team confirms availability and the total, then you choose how to pay."],
  ["What payment options do you offer?", "Cash on Delivery and advance payment. You choose when your order is confirmed."],
  ["Do you deliver across Pakistan?", "Yes, by courier. Message us your city and we will confirm delivery and any delivery charges."],
  ["Can I return my order?", "Only products marked as returnable can be returned, and they must be unused and in their original packaging. If you receive a damaged or wrong item, message us the same day with photos."],
  ["Is your jewellery real gold or silver?", "No. All our jewellery is artificial, so it is not made of precious metals or stones."],
  ["Will the colour match the photo?", "It may differ slightly because of screen settings and lighting. Ask us for extra photos or a video before ordering if colour matters to you."],
];

function Item({ question, answer, open, onToggle }) {
  return (
    <div className="rounded-2xl border border-border bg-surface transition-colors duration-300 hover:border-accent">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left font-medium"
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
          <p className="max-w-prose px-5 pb-4 leading-relaxed text-muted">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faqs() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      aria-labelledby="faqs-title"
      className="relative flex flex-col items-center gap-8 px-6 py-12 sm:py-16"
    >
      <h2 id="faqs-title" className="text-center text-xl font-semibold sm:text-2xl">
        Questions, answered
      </h2>

      <div className="flex w-full max-w-3xl flex-col gap-3">
        {ITEMS.map(([question, answer], i) => (
          <Item
            key={question}
            question={question}
            answer={answer}
            open={openIndex === i}
            onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
          />
        ))}
      </div>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover active:scale-95"
      >
        Ask us on WhatsApp
        <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
      </a>
    </section>
  );
}