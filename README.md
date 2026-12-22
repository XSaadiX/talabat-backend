# Talabat – Customer Ordering Frontend (Person 5)

React + Vite SPA, Bootstrap 5, React Router, Axios.

## My part
- **Shopping Cart** – add/remove items, change quantity, subtotal + delivery fee + total (`CartContext`, `useReducer`, saved in localStorage)
- **Checkout** – delivery address, validation, place order
- **My Orders** – live status tracking (polls every 10 s), cancel while `Pending`
- **Reviews & Ratings** – 1–5 stars + comment, only for `Delivered` orders

## Tech stack / packages
react, react-dom, react-router-dom, axios, bootstrap, vite, @vitejs/plugin-react

## Setup
```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5265/api
npm run dev              # http://localhost:5173
```
Backend must be running on `http://localhost:5265` (CORS already allows 5173).

## Environment config
`VITE_API_URL` – backend base URL (defaults to `http://localhost:5265/api`).

## Folder structure
```
src/
  api/         axios instance (JWT interceptor), orders.js, auth.js
  context/     AuthContext, CartContext (useReducer), ToastContext
  components/  CartItemRow, OrderSummary, OrderCard, OrderProgress, ReviewForm, StarRating, ProtectedRoute, Navbar
  pages/       CartPage, CheckoutPage, MyOrdersPage, Login/Register (basic), HomePlaceholder
```

## Integration with teammates
Menu page (Person 4) adds to the cart like this:
```jsx
const { addItem } = useCart();
addItem(
  { restaurantId: r.restaurantId, name: r.name, deliveryFee: r.deliveryFee },
  { menuItemId: m.menuItemId, title: m.title, price: m.price, imageUrl: m.imageUrl },
  1
);
```
Cart holds one restaurant at a time (adding from another restaurant starts a new cart).

## API endpoints used (edit in `src/api/orders.js` if the backend differs)
| Action | Request |
|---|---|
| Place order | `POST /orders` `{ restaurantId, deliveryAddress, items:[{menuItemId, quantity}] }` |
| My orders | `GET /orders/my` |
| Cancel | `POST /orders/{id}/cancel` |
| Review | `POST /reviews` `{ orderId, rating, comment }` |
