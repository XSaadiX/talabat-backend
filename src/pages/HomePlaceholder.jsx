import { Link } from "react-router-dom";

// Placeholder: the Restaurants & Menu Catalog belongs to another teammate.
export default function HomePlaceholder() {
  return (
    <div className="container py-5 text-center">
      <h1 className="h4">Restaurants</h1>
      <p className="text-muted">The restaurant catalog page is built by another teammate and plugs in here.</p>
      <Link to="/cart" className="btn btn-primary">Go to cart</Link>
    </div>
  );
}
