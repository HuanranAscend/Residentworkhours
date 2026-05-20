import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, XCircle } from 'lucide-react';

type ToastKind = 'success' | 'error';

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  description?: string;
  duration: number;
}

type Listener = (items: ToastItem[]) => void;

let _id = 0;
let _items: ToastItem[] = [];
const _listeners: Set<Listener> = new Set();

function notify() {
  _listeners.forEach(l => l([..._items]));
}

function add(kind: ToastKind, message: string, description?: string, duration = 1500) {
  const id = _id++;
  _items = [{ id, kind, message, description, duration }];
  notify();
  setTimeout(() => {
    _items = _items.filter(t => t.id !== id);
    notify();
  }, duration);
}

export const frameToast = {
  success: (message: string, opts?: { description?: string; duration?: number }) =>
    add('success', message, opts?.description, opts?.duration ?? 1500),
  error: (message: string, opts?: { description?: string; duration?: number }) =>
    add('error', message, opts?.description, opts?.duration ?? 3000),
};

export function FrameToaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener: Listener = (next) => setItems(next);
    _listeners.add(listener);
    return () => { _listeners.delete(listener); };
  }, []);

  const container = typeof document !== 'undefined'
    ? document.getElementById('mobile-frame-container')
    : null;

  if (!container) return null;

  return createPortal(
    <div
      style={{
        position: 'absolute',
        bottom: 76,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 200,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {items.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.8 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: t.kind === 'error' ? '#1c1c1e' : '#1c1c1e',
              color: '#ffffff',
              borderRadius: 20,
              padding: t.description ? '9px 14px' : '9px 16px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.28)',
              maxWidth: 320,
              pointerEvents: 'auto',
            }}
          >
            {t.kind === 'success'
              ? <CheckCircle style={{ width: 15, height: 15, color: '#4ade80', flexShrink: 0 }} />
              : <XCircle style={{ width: 15, height: 15, color: '#f87171', flexShrink: 0 }} />
            }
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>{t.message}</p>
              {t.description && (
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 1 }}>{t.description}</p>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    container,
  );
}
