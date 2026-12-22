import { useState } from "react";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderProgress from "./OrderProgress";
import ReviewForm from "./ReviewForm";
import StarRating from "./StarRating";
import { formatDate, formatPrice } from "../utils/format";

export default function OrderCard({ order, onCancel, onReviewed }) {
  const [open, setOpen] = useState(false);
  const { items, review } = order; // review is null until the customer rates the order
  const canCancel = order.status === "Pending";
  const canReview = order.status === "Delivered" && !review;

  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          <div>
            <h2 className="h6 mb-1">
              Order #{order.orderId}
              {order.restaurantName && <span className="text-muted fw-normal"> · {order.restaurantName}</span>}
            </h2>
            <div className="small text-muted">{formatDate(order.createdAt)}</div>
          </div>
          <div className="text-end">
            <OrderStatusBadge status={order.status} />
            <div className="fw-semibold mt-1">{formatPrice(order.totalPrice)}</div>
          </div>
        </div>

        <div className="mt-3">
          <OrderProgress status={order.status} />
        </div>

        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => setOpen((o) => !o)}>
            {open ? "Hide details" : "View details"}
          </button>
          {canCancel && (
            <button className="btn btn-sm btn-outline-danger" onClick={() => onCancel(order)}>
              Cancel order
            </button>
          )}
        </div>

        {open && (
          <div className="mt-3">
            <table className="table table-sm mb-2">
              <thead>
                <tr><th>Item</th><th className="text-center">Qty</th><th className="text-end">Price</th></tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.orderItemId}>
                    <td>{i.title}</td>
                    <td className="text-center">{i.quantity}</td>
                    <td className="text-end">{formatPrice(i.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="2" className="text-muted">Delivery fee</td>
                  <td className="text-end text-muted">{formatPrice(order.deliveryFee)}</td>
                </tr>
              </tfoot>
            </table>
            <div className="small text-muted">Delivery address: {order.deliveryAddress}</div>
          </div>
        )}

        {review && (
          <div className="border-top pt-3 mt-3">
            <div className="small text-muted">Your review</div>
            <StarRating value={review.rating} readOnly />
            {review.comment && <p className="mb-0">{review.comment}</p>}
          </div>
        )}

        {canReview && <ReviewForm orderId={order.orderId} onSubmitted={onReviewed} />}
      </div>
    </div>
  );
}
