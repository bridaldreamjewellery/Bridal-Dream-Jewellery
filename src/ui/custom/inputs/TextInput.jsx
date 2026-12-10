export default function TextInput({ id, label, ...inputProps }) {
  return (
    <label htmlFor={id}>
      <span>{label}</span>
      <input id={id} {...inputProps} />
    </label>
  );
}
