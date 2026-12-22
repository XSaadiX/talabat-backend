import StarRating from "./StarRating";
import { formatDate } from "../utils/format";

export default function ReviewList({ reviews }) {
  if (reviews.length === 0) return <p className="text-muted">No reviews yet.</p>;

  return (
    <ul className="list-unstyled mb-0">
      {reviews.map((review) => (
        <li key={review.reviewId} className="border-bottom py-3">
          <div className="d-flex flex-wrap justify-content-between">
            <span className="fw-semibold">{review.customerName}</span>
            <small className="text-muted">{formatDate(review.createdAt)}</small>
          </div>
          <StarRating value={review.rating} readOnly />
          {review.comment && <p className="mb-0">{review.comment}</p>}
        </li>
      ))}
    </ul>
  );
}
