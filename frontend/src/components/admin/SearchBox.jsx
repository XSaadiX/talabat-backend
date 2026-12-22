import { useState } from "react";

export default function SearchBox({ placeholder, initialText = "", onSearch }) {
  const [text, setText] = useState(initialText);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };

  const handleClear = () => {
    setText("");
    onSearch("");
  };

  return (
    <form className="input-group" onSubmit={handleSubmit}>
      <input
        type="search"
        className="form-control"
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn btn-dark">
        Search
      </button>
      {text && (
        <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>
          Clear
        </button>
      )}
    </form>
  );
}
