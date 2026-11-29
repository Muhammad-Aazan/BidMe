import { io } from 'socket.io-client';

let socket = null;

export const initSocket = () => {
  if (socket) return socket;

  const token = localStorage.getItem('bidme_token');

  socket = io(window.location.origin, {
    auth: {
      token: token ? `Bearer ${token}` : ''
    },
    autoConnect: true,
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('[BidMe Real-Time] Connected with socket ID:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.warn('[BidMe Real-Time] Socket connection error:', err.message);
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
    socket.disconnect();
    socket = null;
  }
};
