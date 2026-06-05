import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const config = {
  success: { icon: CheckCircle2, ring: 'ring-emerald-500/30', text: 'text-emerald-400' },
  error: { icon: XCircle, ring: 'ring-red-500/30', text: 'text-red-400' },
  info: { icon: Info, ring: 'ring-brand-500/30', text: 'text-brand-300' },
};

let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message) => {
      const id = ++counter;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  // Memoized so the context value identity is stable — this keeps effects that
  // depend on `toast` (Dashboard, Logs, ListManager…) from re-running on every toast.
  const value = useMemo(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', m),
      info: (m) => push('info', m),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2">
          {toasts.map((t) => {
            const { icon: Icon, ring, text } = config[t.type] || config.info;
            return (
              <div
                key={t.id}
                className={clsx(
                  'flex animate-fade-in items-start gap-3 rounded-lg border border-line bg-navy-800/95 p-3.5 shadow-glow ring-1 backdrop-blur',
                  ring
                )}
              >
                <Icon className={clsx('mt-0.5 h-5 w-5 shrink-0', text)} />
                <p className="flex-1 text-sm text-slate-200">{t.message}</p>
                <button
                  onClick={() => dismiss(t.id)}
                  className="text-slate-500 transition-colors hover:text-slate-200"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}

export default ToastProvider;
