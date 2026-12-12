import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { CloseIcon } from "../../ui/custom/Icons/Icons";
import { OrderError, OrderService } from "../../lib/appwrite/order";
import { customerStore } from "../../lib/local/LocalStore";
import { shop, waLink } from "../../data/shop";
import { placeOrder } from "../../store/features/ordersSlice";
import { getProductPricing, money } from "./useProductCardActions";
import useSheet from "./useSheet";

/* "Buy now" checkout. A bottom sheet on phones, a side panel on larger screens.
   - Saved customer details (this browser only) are used when they exist, so the
     visitor is not asked again. "Change" lets them edit and the new details are saved.
   - When nothing is saved yet, the details are asked once and saved after the order.
   - No account is created anywhere. */

const MAX_PER_LINE = 20;
const empty = { name: "", phone: "", email: "", city: "", address: "" };

const inputCls =
  "h-11 w-full rounded-xl border bg-surface px-3 text-base text-text placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent";
const btn =
  "inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btn} bg-accent text-on-accent hover:bg-accent-hover`;
const secondary = `${btn} border border-border hover:bg-accent-soft`;
const round =
  "grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50";

/** Saved details are used only when they are complete and valid. */
function loadSaved() {
  const stored = customerStore.get();
  const values = stored
    ? Object.fromEntries(Object.keys(empty).map((k) => [k, String(stored[k] ?? "")]))
    : empty;
  if (!stored) return { saved: null, values };
  try {
    OrderService.cleanCustomer(values);
    return { saved: values, values };
  } catch {
    return { saved: null, values }; // incomplete: prefill the form, ask for the rest
  }
}

function TextField({ label, name, value, onChange, error, optional, multiline, ...rest }) {
  const id = useId();
  const Tag = multiline ? "textarea" : "input";
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-muted">
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <Tag
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        rows={multiline ? 3 : undefined}
        className={`${inputCls} ${error ? "border-error" : "border-border"} ${multiline ? "h-auto py-2.5" : ""}`}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutDrawer({ product, color: initialColor, onClose }) {
  const dispatch = useDispatch();
  const titleId = useId();
  const closeRef = useRef(null);
  const [init] = useState(loadSaved);
  const hadSaved = Boolean(init.saved);
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(init.values);
  const [errors, setErrors] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [order, setOrder] = useState(null);
  // The colour is chosen here, in the form. A single colour is picked for the visitor.
  const colors = product.colors ?? [];
  const [color, setColor] = useState(colors.length === 1 ? colors[0] : initialColor ?? null);
  const colourRef = useRef(null);

  const showFields = !hadSaved || editing;
  const max = Math.max(0, Math.min(product.maxQuantity ?? MAX_PER_LINE, MAX_PER_LINE));
  const tracked = product.stock > 0;
  const { finalPrice, originalPrice, hasDiscount } = getProductPricing(product);
  const subtotal = finalPrice * quantity;
  const delivery = OrderService.DELIVERY_CHARGE;
  const total = subtotal + delivery;

  // Quantity can never go below 1 or above what is available
  const changeQuantity = (step) => setQuantity((q) => Math.min(max, Math.max(1, q + step)));

  // Slides up from the bottom, slides away on close; also freezes the page, handles focus and Escape
  const { shown, close: closeRequest } = useSheet({ onClose, focusRef: closeRef, canClose: !submitting });

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || max < 1) return;
    setServerError("");

    if (colors.length > 1 && !color) {
      setErrors({ color: "Please choose a colour." });
      colourRef.current?.querySelector("button")?.focus();
      return;
    }

    let customer;
    try {
      customer = OrderService.cleanCustomer(showFields ? values : init.saved);
    } catch (error) {
      if (error instanceof OrderError && error.field) {
        if (!showFields) setEditing(true);
        setErrors({ [error.field]: error.message });
        requestAnimationFrame(() => document.querySelector(`[name="${error.field}"]`)?.focus());
      } else {
        setServerError(error.message);
      }
      return;
    }

    setSubmitting(true);
    try {
      const placed = await dispatch(
        placeOrder({
          customer,
          paymentMethod: payment,
          lines: [{ productId: product.id, quantity, color: color ?? null }],
        })
      ).unwrap();
      // keep the details for next time, only when none were saved or the visitor changed them
      if (!hadSaved || editing) customerStore.save(customer);
      setOrder(placed);
    } catch (error) {
      setServerError(error?.message || "We could not place your order. Please try again.");
      if (error?.field) {
        setEditing(true);
        setErrors({ [error.field]: error.message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = order
    ? `Hello ${shop.name}, I placed order ${order.orderNumber}${
        order.paymentMethod === "advance" ? " and would like to pay the advance" : ""
      }.`
    : "";

  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div
        className={`absolute inset-0 bg-overlay backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeRequest}
        aria-hidden="true"
      />

      <div className={`absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-2xl border border-border bg-bg text-text shadow-xl sm:top-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[28rem] sm:rounded-none sm:rounded-l-2xl sm:border-r-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          shown ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-y-0 sm:translate-x-full"
        }`}>
        <div className="flex items-center justify-between border-b border-border px-5 py-2">
          <h2 id={titleId} className="text-xl font-semibold">
            {order ? "Order placed" : "Checkout"}
          </h2>
          <button ref={closeRef} type="button" className={round} aria-label="Close" onClick={closeRequest} disabled={submitting}>
            <CloseIcon />
          </button>
        </div>

        {order ? (
          <div className="flex flex-col gap-4 overflow-y-auto px-5 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <p>
              Thank you{order.customer?.name ? `, ${order.customer.name}` : ""}. We have received your order and will
              contact you to confirm it.
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl border border-border bg-surface p-4 text-sm">
              <dt className="text-muted">Order number</dt>
              <dd className="font-medium">{order.orderNumber}</dd>
              <dt className="text-muted">Payment</dt>
              <dd>{order.paymentMethod === "advance" ? "Advance payment" : "Cash on delivery"}</dd>
              <dt className="text-muted">Total</dt>
              <dd className="font-semibold">{money(order.total)}</dd>
            </dl>
            {order.paymentMethod === "advance" && (
              <p className="text-sm text-muted">
                We will send you the payment details. You can also message us on WhatsApp now.
              </p>
            )}
            <div className="flex flex-col gap-2">
              {order.paymentMethod === "advance" && (
                <a
                  className={secondary}
                  href={waLink(shop.contacts[0].wa, whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message us on WhatsApp
                </a>
              )}
              <button type="button" className={primary} onClick={closeRequest}>
                Continue shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
              {/* the item and its quantity */}
              <section aria-label="Your item" className="flex gap-3">
                <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-alt">
                  {product.thumbnailUrl && <img src={product.thumbnailUrl} alt="" className="size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{product.name}</p>
                  {color && <p className="text-sm text-muted">Colour: {color}</p>}
                  <p className="mt-0.5 tabular-nums">
                    <span className="font-semibold">{money(finalPrice)}</span>
                    {hasDiscount && <del className="ml-2 text-sm text-muted">{money(originalPrice)}</del>}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <button
                      type="button"
                      className={`${secondary} w-11 px-0 text-lg`}
                      onClick={() => changeQuantity(-1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-10 text-center tabular-nums" aria-live="polite" aria-label={`Quantity ${quantity}`}>
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className={`${secondary} w-11 px-0 text-lg`}
                      onClick={() => changeQuantity(1)}
                      disabled={quantity >= max}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  {tracked && max > 0 && (quantity >= max || product.stock <= 5) && (
                    <p className="mt-1 text-sm text-muted">
                      {quantity >= max ? `Only ${max} available` : `Only ${product.stock} left`}
                    </p>
                  )}
                  {max < 1 && <p className="mt-1 text-sm text-error">This item is sold out.</p>}
                </div>
              </section>

              {/* colour: chosen here, so nothing on the page has to scroll or change */}
              {colors.length > 1 && (
                <section aria-label="Colour" className="flex flex-col gap-2">
                  <h3 className="font-semibold">Colour</h3>
                  <div ref={colourRef} className="flex flex-wrap gap-2" role="group" aria-label="Colour">
                    {colors.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={option === color}
                        onClick={() => {
                          setColor(option);
                          setErrors((e) => (e.color ? { ...e, color: undefined } : e));
                        }}
                        className={`min-h-11 rounded-xl border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                          option === color
                            ? "border-accent bg-accent-soft text-text"
                            : "border-border text-muted hover:bg-accent-soft"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {errors.color && (
                    <p className="text-sm text-error" role="alert">
                      {errors.color}
                    </p>
                  )}
                </section>
              )}

              {/* delivery details: saved ones are not asked again */}
              <section aria-label="Delivery details" className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Delivery details</h3>
                  {hadSaved && !editing && (
                    <button type="button" className="py-2 text-sm text-accent hover:underline" onClick={() => setEditing(true)}>
                      Change
                    </button>
                  )}
                </div>

                {showFields ? (
                  <>
                    <TextField label="Full name" name="name" value={values.name} onChange={setField} error={errors.name} autoComplete="name" />
                    <TextField label="Phone number" name="phone" value={values.phone} onChange={setField} error={errors.phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" />
                    <TextField label="Email" name="email" value={values.email} onChange={setField} error={errors.email} optional type="email" autoComplete="email" />
                    <TextField label="City" name="city" value={values.city} onChange={setField} error={errors.city} autoComplete="address-level2" />
                    <TextField label="Full address" name="address" value={values.address} onChange={setField} error={errors.address} multiline autoComplete="street-address" />
                  </>
                ) : (
                  <div className="rounded-2xl border border-border bg-surface p-4 text-sm">
                    <p className="font-medium">{init.saved.name}</p>
                    <p className="text-muted">{init.saved.phone}</p>
                    {init.saved.email && <p className="text-muted">{init.saved.email}</p>}
                    <p className="mt-1 text-muted">
                      {init.saved.address}, {init.saved.city}
                    </p>
                  </div>
                )}
              </section>

              {/* payment */}
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 font-semibold">Payment</legend>
                {[
                  { value: "cod", title: "Cash on delivery", note: "Pay when your order arrives." },
                  { value: "advance", title: "Advance payment", note: "Pay first. We will send you the payment details." },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      payment === option.value ? "border-accent bg-accent-soft" : "border-border hover:bg-accent-soft"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={payment === option.value}
                      onChange={() => setPayment(option.value)}
                      className="mt-1 size-4 accent-accent"
                    />
                    <span>
                      <span className="block font-medium">{option.title}</span>
                      <span className="block text-sm text-muted">{option.note}</span>
                    </span>
                  </label>
                ))}
              </fieldset>

              {serverError && (
                <p className="rounded-xl border border-error p-3 text-sm text-error" role="alert">
                  {serverError}
                </p>
              )}
            </div>

            <div className="border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <dl className="mb-3 grid grid-cols-[1fr_auto] gap-y-1 text-sm tabular-nums">
                <dt className="text-muted">Subtotal</dt>
                <dd>{money(subtotal)}</dd>
                <dt className="text-muted">Delivery</dt>
                <dd>{delivery > 0 ? money(delivery) : "Free"}</dd>
                <dt className="font-semibold">Estimated total</dt>
                <dd className="font-semibold">{money(total)}</dd>
              </dl>
              <button type="submit" className={`${primary} w-full`} disabled={submitting || max < 1}>
                {submitting ? "Placing order…" : "Place order"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}