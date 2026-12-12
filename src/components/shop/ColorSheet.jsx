import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { CloseIcon } from "../../ui/custom/Icons/Icons";
import { selectCartItems } from "../../store/features/cartSlice";
import { getProductPricing, money } from "./useProductCardActions";
import useSheet from "./useSheet";

/* Small sheet that slides up from the bottom, like the checkout one.
   Tapping a colour calls onPick(color) (which adds the item to the cart) and closes the sheet.
   A colour already at the per-line limit is disabled. */

const MAX_PER_LINE = 20;

export default function ColorSheet({ product, onPick, onClose }) {
  const titleId = useId();
  const closeRef = useRef(null);
  const cartItems = useSelector(selectCartItems);
  const { shown, close } = useSheet({ onClose, focusRef: closeRef });

  const colors = product.colors ?? [];
  const limit = Math.min(product.maxQuantity ?? MAX_PER_LINE, MAX_PER_LINE);
  const { finalPrice } = getProductPricing(product);
  const atLimit = (option) =>
    (cartItems.find((i) => i.productId === product.id && (i.color ?? null) === option)?.quantity ?? 0) >= limit;

  const pick = (option) => {
    if (atLimit(option)) return;
    onPick(option);
    close();
  };

  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div
        className={`absolute inset-0 bg-overlay backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        onClick={close}
        aria-hidden="true"
      />

      <div
        className={`absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-md flex-col rounded-t-2xl border border-b-0 border-border bg-bg text-text shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none sm:bottom-6 sm:rounded-2xl sm:border-b ${
          shown ? "translate-y-0" : "translate-y-[calc(100%+2rem)]"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2">
          <h2 id={titleId} className="text-xl font-semibold">
            Choose a colour
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            onClick={close}
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex flex-col gap-4 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3">
            <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-alt">
              {product.thumbnailUrl && <img src={product.thumbnailUrl} alt="" className="size-full object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{product.name}</p>
              <p className="font-semibold tabular-nums">{money(finalPrice)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Colour">
            {colors.map((option) => {
              const full = atLimit(option);
              return (
                <button
                  key={option}
                  type="button"
                  disabled={full}
                  onClick={() => pick(option)}
                  className="min-h-11 rounded-xl border border-border px-4 text-sm transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {option}
                  {full && <span className="ml-1 text-muted">(limit reached)</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}