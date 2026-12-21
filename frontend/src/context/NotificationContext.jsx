import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4200) => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  return (
    <NotificationContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          let borderClass = 'border-rule';
          let icon = <Info className="w-4 h-4 text-status-info shrink-0 mt-0.5" strokeWidth={1.75} />;

          if (toast.type === 'success') {
            borderClass = 'border-status-ok-rule';
            icon = <CheckCircle2 className="w-4 h-4 text-status-ok shrink-0 mt-0.5" strokeWidth={1.75} />;
          } else if (toast.type === 'error') {
            borderClass = 'border-status-bad-rule';
            icon = <AlertCircle className="w-4 h-4 text-status-bad shrink-0 mt-0.5" strokeWidth={1.75} />;
          } else if (toast.type === 'warning') {
            borderClass = 'border-status-warn-rule';
            icon = <AlertTriangle className="w-4 h-4 text-status-warn shrink-0 mt-0.5" strokeWidth={1.75} />;
          }

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-card shadow-sheet bg-paper-2 border ${borderClass} text-ink animate-sheet-in`}
            >
              {icon}
              <div className="flex-1 text-[13px] font-medium leading-snug">{toast.message}</div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => removeToast(toast.id)}
                className="text-ink-subtle hover:text-ink p-0.5 rounded transition-colors duration-[120ms]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};
