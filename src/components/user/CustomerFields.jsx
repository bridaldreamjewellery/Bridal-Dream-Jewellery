/* Delivery detail inputs, shared by the cart and profile pages. */
const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", placeholder: "0300 1234567" },
  { name: "email", label: "Email (optional)", type: "email", autoComplete: "email" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "address", label: "Full address", autoComplete: "street-address", wide: true },
];

export default function CustomerFields({ values, errors, onChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map(({ name, label, wide, ...rest }) => (
        <label key={name} className={`block text-sm text-muted ${wide ? "sm:col-span-2" : ""}`}>
          {label}
          <input
            {...rest}
            name={name}
            value={values[name] ?? ""}
            onChange={(e) => onChange({ ...values, [name]: e.target.value })}
            aria-invalid={errors[name] ? true : undefined}
            className={`mt-1 h-11 w-full rounded-xl border bg-surface px-3 text-base text-text ${errors[name] ? "border-error" : "border-border"}`}
          />
          {errors[name] && <span role="alert" className="mt-1 block text-error">{errors[name]}</span>}
        </label>
      ))}
    </div>
  );
}