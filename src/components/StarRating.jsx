import { useState } from "react";

// Interactive 1-5 star input (value / onChange) or read-only display (readOnly)
export default function StarRating({ value = 0, onChange, readOnly = false }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div role={readOnly ? "img" : "radiogroup"} aria-label={`Rating: ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          className={`star-btn ${n <= shown ? "on" : ""}`}
          style={readOnly ? { cursor: "default" } : undefined}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
