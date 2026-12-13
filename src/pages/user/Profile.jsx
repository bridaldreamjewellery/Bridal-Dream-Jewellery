import { useState } from "react";
import { useSelector } from "react-redux";
import CustomerFields from "../../components/user/CustomerFields";
import { money } from "../../components/shop/useProductCardActions";
import { OrderService } from "../../lib/appwrite/order";
import { customerStore } from "../../lib/local/LocalStore";
import { selectOrderHistory } from "../../store/features/ordersSlice";

const card = "rounded-2xl border border-border bg-surface p-4 sm:p-5";

export default function Profile() {
  const orders = useSelector(selectOrderHistory);
  const [values, setValues] = useState(() => ({ name: "", phone: "", email: "", city: "", address: "", ...customerStore.get() }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");

  const change = (next) => {
    setValues(next);
    setErrors({});
    setStatus("");
  };

  const save = (event) => {
    event.preventDefault();
    try {
      const ok = customerStore.save(OrderService.cleanCustomer(values));
      setStatus(ok ? "Saved on this device." : "Your browser did not allow saving.");
    } catch (error) {
      if (error.field) setErrors({ [error.field]: error.message });
      else setStatus(error.message);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold">Profile</h1>
      <form onSubmit={save} noValidate className={`${card} flex flex-col gap-4`}>
        <CustomerFields values={values} errors={errors} onChange={change} />
        <button type="submit" className="h-11 rounded-xl bg-accent px-5 text-sm font-medium text-on-accent hover:bg-accent-hover sm:self-start">Save details</button>
        <p role="status" className="text-sm text-muted">{status}</p>
      </form>

      <div className={card}>
        <h2 className="text-xl font-semibold">Your orders</h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-muted">Orders placed on this device will appear here.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {orders.map((order) => (
              <li key={order.id} className="flex justify-between gap-3 py-3">
                <span>
                  {order.orderNumber}
                  <span className="block text-sm text-muted">{order.createdAt && new Date(order.createdAt).toLocaleDateString("en-PK")}</span>
                </span>
                <span className="font-semibold tabular-nums">{money(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}