# Talabat Frontend — Person 6: Admin / Restaurant Manager Dashboard (Labs edition)

Built **only with what was taught in Labs 1–7**: React functional components + Hooks, React Router (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`), the **Fetch API** with `async/await` + `try/catch/finally`, ES6 (destructuring, spread, template literals, `map/filter/find/reduce`), Bootstrap classes (no inline styles), and the JWT `Authorization: Bearer` flow from Lab 7.

## Setup
```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL to the ASP.NET Core API (e.g. http://localhost:5265/api)
npm run dev
```
The login page (Person 4) must save the JWT in `localStorage` under the key `token`. The backend must put the user's role in the token (Lab 7: `[Authorize(Roles = "Admin")]` needs the role claim).

## Pages (all protected for `Admin` / `RestaurantOwner`)
| Route | What it does |
|---|---|
| `/admin` | Dashboard: total revenue, orders, pending orders, active restaurants, top restaurant, bar charts (orders by status, revenue by restaurant) |
| `/admin/restaurants` | Restaurants table (server search + pagination), add / edit (validated form), activate / deactivate, and **Menu** button |
| (inside the same page) Menu panel | Menu items table for the chosen restaurant: search, pagination, add / edit (validated form) / delete with confirmation |
| `/admin/orders` | Orders & revenue summary + incoming orders (refresh every 10 s), status filter, button to move the order forward: Pending → Preparing → OutForDelivery → Delivered |

The restaurant form, the menu screen and the menu form are shown by **conditional rendering** (a `view` state) inside the page, so no route parameters are needed.

## Project structure
```
src/
  main.jsx                       BrowserRouter + NotificationProvider
  App.jsx                        routes + AdminRoute (role check + layout)
  services/api.js                apiFetch(): fetch + Bearer token + 401/403/error handling
  services/adminService.js       one function per API call
  utils/auth.js                  read token / role from the JWT payload
  utils/constants.js             order statuses, labels, price/date formatting
  context/NotificationContext    toasts: useContext + useReducer + useRef + useMemo
  components/ProtectedRoute.jsx  role guard
  components/ConfirmModal.jsx, OrderStatusBadge.jsx
  components/admin/              AdminLayout, StatCard, BarChart (SVG), FormField, Pagination,
                                 SearchBox, RestaurantForm, MenuItemForm, MenuItemsPanel
  pages/admin/                   AdminDashboardPage, AdminRestaurantsPage, AdminOrdersPage
```

## Where each technique comes from (for your defense)
| Technique | Lab |
|---|---|
| Bootstrap layout/classes, external CSS file (`index.css`) instead of inline styles | Lab 2 |
| `fetch`, `async/await`, `response.ok`, `try/catch/finally`, query-string params, GET/POST/PUT/PATCH/DELETE, status codes 401/403/204 | Lab 4 |
| Destructuring, spread (`{...form}`, `[...list]`), template literals, `map`, `filter`, `find`, `reduce` | Lab 4 |
| Components, props (`children`, callbacks like `onSave`), reusable components, `key` in lists | Lab 5 + 6 |
| `useState`, `useEffect` (run once / on dependency change / cleanup), `useContext`, `useReducer`, `useRef`, `useMemo`, rules of Hooks | Lab 6 |
| Event handling, conditional rendering (ternary, `&&`, `return null`) | Lab 6 |
| React Router: `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink` | Lab 6 |
| JWT payload readable (Base64), `Authorization: Bearer`, token in localStorage, `[Authorize(Roles)]` → 401/403 | Lab 7 |

## API the backend must provide
| Method | Endpoint | Body / query | Response |
|---|---|---|---|
| GET | `/admin/stats` | – | `{ totalRevenue, totalOrders, pendingOrders, activeRestaurants, ordersByStatus:{Pending:n,…}, revenueByRestaurant:[{restaurantId,name,revenue}] }` |
| GET | `/admin/restaurants` | `?page&pageSize&search` | `{ items:[{restaurantId,name,cuisineCategory,deliveryFee,estimatedDeliveryMinutes,isActive}], totalCount }` (includes inactive) |
| POST | `/restaurants` | `{ name, cuisineCategory, deliveryFee, estimatedDeliveryMinutes, isActive }` | created |
| PUT | `/restaurants/{id}` | same body | updated |
| PATCH | `/restaurants/{id}/active` | `{ isActive }` | – |
| GET | `/admin/restaurants/{id}/menu-items` | `?page&pageSize&search` | `{ items:[{menuItemId,title,description,price,imageUrl,isAvailable}], totalCount }` |
| POST | `/restaurants/{id}/menu-items` | `{ title, description, price, imageUrl, isAvailable }` | created |
| PUT / DELETE | `/menu-items/{id}` | body for PUT | updated / 204 |
| GET | `/admin/orders` | `?page&pageSize&status` (empty status = all) | `{ items:[{orderId,restaurantName,customerName,deliveryAddress,items:[{orderItemId,title,quantity}],totalPrice,status,createdAt}], totalCount }` |
| PATCH | `/orders/{id}/status` | `{ status }` | – (backend validates the allowed transitions) |

Rules for the backend: `status` must be sent as a string (`Pending`, `Preparing`, `OutForDelivery`, `Delivered`, `Cancelled`) – use `JsonStringEnumConverter`; enable CORS for the React dev server; restaurant owners should only see their own data (enforce in the Services layer).
