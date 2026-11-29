import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const AuctionContext = createContext(null);

export const AuctionProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [watchlistIds, setWatchlistIds] = useState(new Set());
  const [loadingWatchlist, setLoadingWatchlist] = useState(false);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.data) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.warn('Failed to load categories:', err.message);
      }
    };
    fetchCategories();
  }, []);

  // Load user's watchlist
  useEffect(() => {
    if (!isAuthenticated) {
      setWatchlistIds(new Set());
      return;
    }

    const fetchWatchlist = async () => {
      setLoadingWatchlist(true);
      try {
        const res = await api.get('/watchlist');
        const ids = new Set((res.data?.data || []).map(item => item.auction?._id || item.auction));
        setWatchlistIds(ids);
      } catch (err) {
        console.warn('Failed to load watchlist:', err.message);
      } finally {
        setLoadingWatchlist(false);
      }
    };

    fetchWatchlist();
  }, [isAuthenticated]);

  const toggleWatchlist = async (auctionId) => {
    if (!isAuthenticated) return false;

    const isWatched = watchlistIds.has(auctionId);
    // Optimistic UI update
    setWatchlistIds(prev => {
      const next = new Set(prev);
      if (isWatched) next.delete(auctionId);
      else next.add(auctionId);
      return next;
    });

    try {
      if (isWatched) {
        await api.delete(`/watchlist/${auctionId}`);
      } else {
        await api.post(`/watchlist/${auctionId}`);
      }
      return !isWatched;
    } catch (err) {
      // Revert on error
      setWatchlistIds(prev => {
        const next = new Set(prev);
        if (isWatched) next.add(auctionId);
        else next.delete(auctionId);
        return next;
      });
      throw err;
    }
  };

  const isWatched = (auctionId) => watchlistIds.has(auctionId);

  return (
    <AuctionContext.Provider
      value={{
        categories,
        watchlistIds,
        loadingWatchlist,
        toggleWatchlist,
        isWatched
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuctions = () => {
  const context = useContext(AuctionContext);
  if (!context) {
    throw new Error('useAuctions must be used within an AuctionProvider');
  }
  return context;
};
