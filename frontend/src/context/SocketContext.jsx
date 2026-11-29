import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const s = getSocket();
    setSocket(s);

    if (user && s) {
      s.emit('join_user_room', user._id || user.id);

      s.on('notification', () => {
        setUnreadNotifications((prev) => prev + 1);
      });
    }

    return () => {
      if (s) {
        s.off('notification');
      }
    };
  }, [user]);

  const joinAuction = (auctionId) => {
    if (socket && auctionId) {
      socket.emit('join_auction', auctionId);
    }
  };

  const leaveAuction = (auctionId) => {
    if (socket && auctionId) {
      socket.emit('leave_auction', auctionId);
    }
  };

  const placeSocketBid = (auctionId, amount) => {
    return new Promise((resolve, reject) => {
      if (!socket) return reject(new Error('Real-time connection unavailable'));
      socket.emit('place_bid', { auctionId, amount }, (response) => {
        if (!response.success) {
          reject(new Error(response.message || 'Bid rejected'));
        } else {
          resolve(response.data);
        }
      });
    });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        joinAuction,
        leaveAuction,
        placeSocketBid,
        unreadNotifications,
        setUnreadNotifications
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
