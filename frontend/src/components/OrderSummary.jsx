import { formatPrice } from "../utils/format";

export default function OrderSummary({ subtotal, deliveryFee, total, children }) {
  return (
    <div className="card sticky-summary">
      <div className="card-body">
        <h2 className="h5 mb-3">Order summary</h2>
        <dl className="row mb-0">
          <dt className="col-6 fw-normal">Subtotal</dt>
          <dd className="col-6 text-end">{formatPrice(subtotal)}</dd>
          <dt className="col-6 fw-normal">Delivery fee</dt>
          <dd className="col-6 text-end">{formatPrice(deliveryFee)}</dd>
          <dt className="col-6 border-top pt-2">Total</dt>
          <dd className="col-6 text-end border-top pt-2 fw-bold">{formatPrice(total)}</dd>
        </dl>
        {children}
      </div>
    </div>
  );
}
