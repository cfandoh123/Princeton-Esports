// Frontend-only mode: provide a tiny no-op socket interface so the UI
// can import it safely even when no backend is running.

const listeners = new Map(); // event -> Set<fn>

const on = (event, fn) => {
  const set = listeners.get(event) || new Set();
  set.add(fn);
  listeners.set(event, set);
};

const off = (event, fn) => {
  if (!listeners.has(event)) return;
  if (!fn) {
    listeners.delete(event);
    return;
  }
  listeners.get(event)?.delete(fn);
};

const emit = (event, payload) => {
  // No backend; if any local listeners exist, call them.
  listeners.get(event)?.forEach(fn => {
    try { fn(payload); } catch { /* ignore */ }
  });
};

const socket = {
  connected: false,
  connect: () => { socket.connected = true; },
  disconnect: () => { socket.connected = false; },
  on,
  off,
  emit
};

export const getSocket = () => socket;
export const connectSocket = () => { socket.connect(); return socket; };
export const disconnectSocket = () => { socket.disconnect(); };
