import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let authenticatedUserId: string | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(window.location.origin, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      autoConnect: false,
    });

    socket.on('connect', () => {
      if (authenticatedUserId) {
        socket?.emit('authenticate', { userId: authenticatedUserId });
      }
    });
  }
  return socket;
};

export const connectSocket = (userId: string) => {
  if (!userId) return;
  authenticatedUserId = userId;
  const s = getSocket();
  if (s.connected) {
    s.emit('authenticate', { userId });
  } else {
    s.connect();
  }
};

export const disconnectSocket = () => {
  authenticatedUserId = null;
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
