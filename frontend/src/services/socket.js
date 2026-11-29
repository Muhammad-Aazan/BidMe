import { io } from 'socket.io-client';

let socket = null;

export const initSocket = () => {
  if (socket) return socket;

  const customUrl = import.meta.env.VITE_SOCKET_URL;
  const isVercel = typeof window !== 'undefined' && window.location.hostname.includes('vercel.app');

  // Vercel serverless functions are stateless and do not host persistent WebSockets
  // If no external WebSocket server is configured, provide a graceful mock socket
  if (isVercel && !customUrl) {
    console.log('[BidMe Real-Time] Serverless environment: HTTP fallback active');
    socket = {
      id: 'serverless-fallback',
      isMock: true,
      on: () => {},
      off: () => {},
      emit: () => {},
      disconnect: () => {}
    };
    return socket;
  }

  const token = localStorage.getItem('bidme_token');
  const targetUrl = customUrl || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');

  socket = io(targetUrl, {
    auth: {
      token: token ? `Bearer ${token}` : ''
    },
    autoConnect: true,
    reconnectionAttempts: 2,
    timeout: 5000,
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('[BidMe Real-Time] Connected with socket ID:', socket.id);
  });

  socket.on('connect_error', () => {
    // Suppress verbose reconnect errors on serverless
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    if (typeof socket.disconnect === 'function') socket.disconnect();
    socket = null;
  }
};
