import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AuctionCard from '../../components/auction/AuctionCard';
import QuickBidModal from '../../components/auction/QuickBidModal';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { Heart, Inbox } from 'lucide-react';

export default function WatchlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickBidAuction, setQuickBidAuction] = useState(null);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const res = await api.get('/watchlist');
        setItems(res.data?.data || []);
      } catch (err) {
        console.warn('Watchlist fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchWatchlist();
  }, []);

  return (
    <DashboardLayout type="buyer">
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            SAVED LISTINGS
          </span>
          <h1 className="text-2xl font-black text-body">
            My Watchlist ({items.length})
          </h1>
          <p className="text-sm text-body-secondary">
            Keep track of active auctions you are interested in and receive ending soon reminders.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-surface border border-border h-64 rounded-lg" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mx-auto text-body-secondary">
              <Heart size={24} />
            </div>
            <h3 className="text-base font-bold text-body">Your watchlist is empty</h3>
            <p className="text-xs text-body-secondary max-w-sm mx-auto">
              Save software auctions to your watchlist by clicking the heart icon on any auction card.
            </p>
            <Link to="/marketplace">
              <Button variant="primary" size="sm">Explore Auctions</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items.map((item) => (
              item.auction && (
                <AuctionCard
                  key={item._id || item.auction._id}
                  auction={item.auction}
                  onQuickBid={(auc) => setQuickBidAuction(auc)}
                />
              )
            ))}
          </div>
        )}

        {quickBidAuction && (
          <QuickBidModal
            isOpen={!!quickBidAuction}
            onClose={() => setQuickBidAuction(null)}
            auction={quickBidAuction}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
