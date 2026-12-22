import { createContext, useContext, useMemo, useReducer, useRef } from "react";

// notify("success" | "error" | "info" | "warning", "message") from any component
const NotificationContext = createContext(null);

const TYPE_CLASS = {
  success: "text-bg-success",
  error: "text-bg-danger",
  info: "text-bg-info",
  warning: "text-bg-warning",
};

function toastReducer(toasts, action) {
  switch (action.type) {
    case "ADD":
      return [...toasts, action.toast];
    case "REMOVE":
      return toasts.filter((toast) => toast.id !== action.id);
    default:
      return toasts;
  }
}

export function NotificationProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);
  const nextId = useRef(1); // useRef keeps the counter without re-rendering

  // useMemo keeps the same function between renders, so it is safe inside useEffect dependencies.
  const notify = useMemo(
    () => (type, message) => {
      const id = nextId.current;
      nextId.current += 1;
      dispatch({ type: "ADD", toast: { id, type, message } });
      setTimeout(() => dispatch({ type: "REMOVE", id }), 4000);
    },
    []
  );

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div className="toast-stack position-fixed bottom-0 end-0 p-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="alert"
            className={`toast show align-items-center border-0 mb-2 ${
              TYPE_CLASS[toast.type] || TYPE_CLASS.info
            }`}
          >
            <div className="d-flex">
              <div className="toast-body">{toast.message}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() => dispatch({ type: "REMOVE", id: toast.id })}
              />
            </div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}
