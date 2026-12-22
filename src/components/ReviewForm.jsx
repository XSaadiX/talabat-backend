import { useState } from "react";
import StarRating from "./StarRating";
import { submitReview } from "../api/orders";
import { useToast } from "../context/ToastContext";
import { getErrorMessages } from "../utils/format";

// Shown only for orders with status "Delivered"
export default function ReviewForm({ orderId, onSubmitted }) {
  const { notify } = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setErrors(["Choose a rating from 1 to 5 stars."]);
      return;
    }
    setBusy(true);
    setErrors([]);
    try {
      await submitReview({ orderId, rating, comment: comment.trim() });
      notify("Thanks! Your review was submitted.");
      onSubmitted?.(orderId, { rating, comment: comment.trim() });
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-top pt-3 mt-3">
      <h3 className="h6">Rate this order</h3>
      <StarRating value={rating} onChange={setRating} />
      <textarea
        className="form-control mt-2"
        rows={2}
        maxLength={500}
        placeholder="Tell others what you thought (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {errors.map((m) => (
        <div key={m} className="text-danger small mt-1">{m}</div>
      ))}
      <button className="btn btn-primary btn-sm mt-2" disabled={busy}>
        {busy ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}
