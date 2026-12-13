import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import CustomerFields from "../../components/user/CustomerFields";
import SuccessTick from "../../ui/custom/Icons/SuccessTick";
import { money } from "../../components/shop/useProductCardActions";
import { OrderService } from "../../lib/appwrite/order";
import { customerStore } from "../../lib/local/LocalStore";
import { settingsStore } from "../../lib/local/settingsStore";
import { removeFromCart, selectCartEstimate, selectCartItems, updateQuantity } from "../../store/features/cartSlice";
import { placeOrder } from "../../store/features/ordersSlice";
import paths from "../../router/path";

const card = "rounded-2xl border border-border bg-surface p-4 sm:p-5";
const step = "grid size-11 place-items-center rounded-xl border border-border hover:bg-accent-soft disabled:opacity-50";

export default function Cart() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const estimate = useSelector(selectCartEstimate);
  const [values, setValues] = useState(() => ({ name: "", phone: "", email: "", city: "", address: "", ...customerStore.get() }));
  const [payment, setPayment] = useState(() => settingsStore.read().payment);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [order, setOrder] = useState(null);
  const delivery = OrderService.DELIVERY_CHARGE;

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setErrors({});
    setMessage("");
    setSending(true);
    try {
      const customer = OrderService.cleanCustomer(values);
      // no `lines`, so the whole cart is ordered and then emptied
      const placed = await dispatch(placeOrder({ customer, paymentMethod: payment })).unwrap();
      customerStore.save(customer);
      setOrder(placed);
    } catch (error) {
      if (error.field) setErrors({ [error.field]: error.message });
      setMessage(error.message || "We could not place your order. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (order || !items.length) {
    return (
      <section className={`${card} flex flex-col items-center gap-3 py-10 text-center`}>
        {order && <SuccessTick />}
        <h1 className="text-2xl font-semibold">{order ? "Order placed" : "Your cart is empty"}</h1>
        {order && <p className="text-muted">Order number {order.orderNumber}. We will contact you to confirm it.</p>}
        <Link to={paths.allProducts} className="rounded-xl bg-accent px-5 py-3 text-sm font-medium text-on-accent">Continue shopping</Link>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold">Your cart</h1>
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const id = { productId: item.productId, color: item.color };
          const setQuantity = (quantity) => dispatch(updateQuantity({ ...id, quantity }));
          return (
            <li key={`${item.productId}-${item.color}`} className={`${card} flex gap-4`}>
              <Link to={paths.productDetailHref(item.productId)} className="size-20 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                {item.thumbnailUrl && <img src={item.thumbnailUrl} alt={item.name} className="size-full object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.name}</p>
                {item.color && <p className="text-sm text-muted">Colour: {item.color}</p>}
                <p className="font-semibold tabular-nums">{money((item.finalPrice ?? item.price) * item.quantity)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button type="button" className={step} disabled={item.quantity <= 1} onClick={() => setQuantity(item.quantity - 1)} aria-label="Decrease quantity">−</button>
                  <span className="w-8 text-center tabular-nums">{item.quantity}</span>
                  <button type="button" className={step} disabled={item.quantity >= (item.maxQuantity ?? 20)} onClick={() => setQuantity(item.quantity + 1)} aria-label="Increase quantity">+</button>
                  <button type="button" className="ml-auto py-2 text-sm text-error hover:underline" onClick={() => dispatch(removeFromCart(id))}>Remove</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <form onSubmit={submit} noValidate className={`${card} flex flex-col gap-4`}>
        <h2 className="text-xl font-semibold">Delivery details</h2>
        <CustomerFields values={values} errors={errors} onChange={setValues} />
        <label className="text-sm text-muted">
          Payment
          <select value={payment} onChange={(e) => setPayment(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-base text-text">
            <option value="cod">Cash on delivery</option>
            <option value="advance">Advance payment</option>
          </select>
        </label>
        <p className="flex justify-between font-semibold tabular-nums">
          <span>Estimated total{delivery > 0 && " with delivery"}</span>
          <span>{money(estimate + delivery)}</span>
        </p>
        {message && <p role="alert" className="text-sm text-error">{message}</p>}
        <button type="submit" disabled={sending} className="h-11 rounded-xl bg-accent text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50">
          {sending ? "Placing order…" : "Place order"}
        </button>
      </form>
    </section>
  );
}