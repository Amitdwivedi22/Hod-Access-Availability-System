import { createContext, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

const createToast = (toast) => ({
  id: crypto.randomUUID(),
  variant: "info",
  duration: 3500,
  ...toast,
});

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const pushToast = (toast) => {
    const nextToast = createToast(toast);
    setToasts((currentToasts) => [...currentToasts, nextToast]);

    window.setTimeout(() => {
      setToasts((currentToasts) => currentToasts.filter((item) => item.id !== nextToast.id));
    }, nextToast.duration);
  };

  const removeToast = (id) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));
  };

  const value = useMemo(
    () => ({
      pushToast,
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur ${
              toast.variant === "success"
                ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-50"
                : toast.variant === "error"
                  ? "border-rose-400/30 bg-rose-500/15 text-rose-50"
                  : "border-white/15 bg-slate-900/85 text-white"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.message ? <p className="mt-1 text-sm text-current/90">{toast.message}</p> : null}
              </div>
              <button type="button" onClick={() => removeToast(toast.id)} className="text-xs font-semibold uppercase">
                Close
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
};

export { ToastProvider, useToast };
