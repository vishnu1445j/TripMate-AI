import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle size={18} style={{ color: 'var(--success)' }} />,
  error: <AlertCircle size={18} style={{ color: 'var(--danger)' }} />,
  warning: <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />,
  info: <Info size={18} style={{ color: 'var(--primary)' }} />,
};

export default function Toast() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {icons[toast.type] || icons.info}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{toast.message}</div>
          </div>
          <button onClick={() => removeToast(toast.id)} style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
