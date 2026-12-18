// Reusable Bootstrap form field: label + input/textarea/checkbox + validation message.
export default function FormField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  as = "input",
  placeholder,
  help,
  ...rest
}) {
  const id = `field-${name}`;

  if (type === "checkbox") {
    return (
      <div className="form-check form-switch mb-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          className="form-check-input"
          checked={Boolean(value)}
          onChange={onChange}
          {...rest}
        />
        <label htmlFor={id} className="form-check-label">
          {label}
        </label>
      </div>
    );
  }

  const Tag = as;
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Tag
        id={id}
        name={name}
        type={as === "input" ? type : undefined}
        className={`form-control ${error ? "is-invalid" : ""}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...rest}
      />
      {error && <div className="invalid-feedback">{error}</div>}
      {help && !error && <div className="form-text">{help}</div>}
    </div>
  );
}
