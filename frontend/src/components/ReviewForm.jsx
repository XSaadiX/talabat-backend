import { useState } from "react";
import StarRating from "./StarRating";
import { submitReview } from "../api/orders";
import { useNotification } from "../context/NotificationContext";

// Shown only for orders with status "Delivered"
export default function ReviewForm({ orderId, onSubmitted }) {
  const { notify } = useNotification();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Choose a rating from 1 to 5 stars.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const review = await submitReview(orderId, { rating, comment: comment.trim() });
      notify("success", "Thanks! Your review was submitted.");
      onSubmitted(orderId, review);
    } catch (err) {
      setError(err.message);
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
        aria-label="Comment"
        placeholder="Tell others what you thought (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <div className="text-danger small mt-1">{error}</div>}
      <button className="btn btn-primary btn-sm mt-2" disabled={busy}>
        {busy ? "Sending" : "Submit review"}
      </button>
    </form>
  );
}
