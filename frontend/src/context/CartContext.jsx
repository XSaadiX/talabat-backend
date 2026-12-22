import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

/*
  Cart state:
  {
    restaurant: { restaurantId, name, deliveryFee } | null,
    items: [{ menuItemId, title, price, imageUrl, quantity }]
  }
  The cart holds items from ONE restaurant only (an order belongs to one restaurant).
*/

const STORAGE_KEY = "cart";
export const MAX_QUANTITY = 50; // same limit as the API
const empty = { restaurant: null, items: [] };

function reducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const { restaurant, item, quantity } = action.payload;
      // Different restaurant: start a new cart (the menu page asks the customer first)
      const base =
        state.restaurant && state.restaurant.restaurantId !== restaurant.restaurantId
          ? empty
          : state;
      const existing = base.items.find((i) => i.menuItemId === item.menuItemId);
      const items = existing
        ? base.items.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...item, quantity: Math.min(MAX_QUANTITY, i.quantity + quantity) }
              : i
          )
        : [...base.items, { ...item, quantity }];
      return { restaurant, items };
    }
    case "SET_QTY": {
      const { menuItemId, quantity } = action.payload;
      const items = state.items
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0);
      return items.length ? { ...state, items } : empty;
    }
    case "REMOVE": {
      const items = state.items.filter((i) => i.menuItemId !== action.payload);
      return items.length ? { ...state, items } : empty;
    }
    case "REFRESH": {
      const { restaurant, menu } = action.payload;
      if (state.restaurant?.restaurantId !== restaurant.restaurantId) return state;
      const items = state.items.map((i) => {
        const current = menu.find((m) => m.menuItemId === i.menuItemId);
        return current ? { ...i, title: current.title, price: current.price } : i;
      });
      return { restaurant: { ...state.restaurant, deliveryFee: restaurant.deliveryFee }, items };
    }
    case "CLEAR":
      return empty;
    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, empty, () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || empty;
    } catch {
      return empty;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const totals = useMemo(() => {
    const subtotal = state.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const deliveryFee = state.items.length ? state.restaurant?.deliveryFee ?? 0 : 0;
    const count = state.items.reduce((s, i) => s + i.quantity, 0);
    return { subtotal, deliveryFee, total: subtotal + deliveryFee, count };
  }, [state]);

  const value = {
    ...state,
    ...totals,
    addItem: (restaurant, item, quantity = 1) =>
      dispatch({ type: "ADD", payload: { restaurant, item, quantity } }),
    setQuantity: (menuItemId, quantity) =>
      dispatch({ type: "SET_QTY", payload: { menuItemId, quantity } }),
    removeItem: (menuItemId) => dispatch({ type: "REMOVE", payload: menuItemId }),
    refreshPrices: (restaurant, menu) => dispatch({ type: "REFRESH", payload: { restaurant, menu } }),
    clearCart: () => dispatch({ type: "CLEAR" }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
