import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ThemeToggle from "../../ui/custom/controls/ThemeToggle";
import { customerStore } from "../../lib/local/LocalStore";
import { settingsStore } from "../../lib/local/settingsStore";
import { clearCart } from "../../store/features/cartSlice";
import { forgetOrder, selectOrderHistory } from "../../store/features/ordersSlice";

const card = "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5";

export default function Settings() {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrderHistory);
  const [payment, setPayment] = useState(() => settingsStore.read().payment);
  const [confirming, setConfirming] = useState(null);
  const [status, setStatus] = useState("");

  const actions = [
    { key: "details", label: "Delete saved details", run: () => customerStore.clear() },
    { key: "cart", label: "Empty the cart", run: () => dispatch(clearCart()) },
    { key: "orders", label: "Delete order history", run: () => orders.forEach((o) => dispatch(forgetOrder(o.id))) },
  ];

  // the first tap asks, the second tap does it
  const press = ({ key, label, run }) => {
    if (confirming !== key) return setConfirming(key);
    run();
    setConfirming(null);
    setStatus(`Done: ${label.toLowerCase()}.`);
  };

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <div className={card}>
        <span>Light or dark theme</span>
        <ThemeToggle />
      </div>
      <label className={card}>
        <span>Preferred payment in cart</span>
        <select
          value={payment}
          onChange={(e) => {
            setPayment(e.target.value);
            settingsStore.write({ payment: e.target.value });
          }}
          className="h-11 rounded-xl border border-border bg-surface px-3 text-text"
        >
          <option value="cod">Cash on delivery</option>
          <option value="advance">Advance payment</option>
        </select>
      </label>
      <div className={card}>
        <p className="w-full">Data on this device</p>
        {actions.map((action) => (
          <button key={action.key} type="button" onClick={() => press(action)} className="h-11 rounded-xl border border-border px-4 text-sm text-error transition-colors hover:border-error">
            {confirming === action.key ? "Tap again to confirm" : action.label}
          </button>
        ))}
        <p role="status" className="w-full text-sm text-muted">{status}</p>
      </div>
    </section>
  );
}