import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import CountdownTimer from '../../components/common/CountdownTimer';
import api from '../../services/api';
import { Gavel, Trophy, Zap, AlertTriangle, ArrowUpRight } from 'lucide-react';

export default function BuyerAuctionsPage() {
  const [bids, setBids] = useState([]);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'winning' | 'outbid'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBids = async () => {
      try {
        const res = await api.get('/buyers/bids');
        setBids(res.data?.data || []);
      } catch (e) {
        console.warn('Failed to load buyer bids');
      } finally {
        setLoading(false);
      }
    };
    fetchBids();
  }, []);

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const filteredBids = bids.filter((b) => {
    if (filterTab === 'winning') return b.status === 'winning';
    if (filterTab === 'outbid') return b.status === 'outbid';
    return true;
  });

  return (
    <DashboardLayout type="buyer">
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            BIDDING ACTIVITY
          </span>
          <h1 className="text-2xl font-black text-body">My Active Auctions ({bids.length})</h1>
          <p className="text-sm text-body-secondary">
            Live real-time monitoring of all auctions you have bid on.
          </p>
        </div>

        {/* Filter Tabs matching Figma */}
        <div className="flex items-center gap-2 border-b border-border pb-3 text-xs font-semibold">
          {[
            { id: 'all', label: `All Bids (${bids.length})` },
            { id: 'winning', label: `Leading (${bids.filter(b => b.status === 'winning').length})` },
            { id: 'outbid', label: `Outbid (${bids.filter(b => b.status === 'outbid').length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                filterTab === tab.id
                  ? 'bg-primary text-white'
                  : 'text-body-secondary hover:text-body hover:bg-raised'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredBids.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-12 text-center text-xs text-body-secondary space-y-3">
            <p>No auctions found in this filter.</p>
            <Link to="/marketplace">
              <Button variant="primary" size="sm">Browse Live Auctions</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBids.map((b) => (
              <div
                key={b._id}
                className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-body-secondary">{b.auction?.category?.name || 'Software'}</span>
                    <Badge variant={b.status === 'winning' ? 'active' : 'outbid'} dot={b.status === 'winning'}>
                      {b.status === 'winning' ? 'You are Leading' : 'You are Outbid'}
                    </Badge>
                  </div>
                  <Link to={`/auctions/${b.auction?.slug || b.auction?._id}`} className="text-base font-bold text-body hover:text-primary transition-colors block">
                    {b.auction?.title}
                  </Link>
                  <div className="flex items-center gap-4 text-xs text-body-secondary pt-1">
                    <span>Your Bid: <strong className="text-body font-bold">{formatPrice(b.amount)}</strong></span>
                    <span>·</span>
                    <span>Highest Bid: <strong className="text-accent-light font-bold">{formatPrice(b.auction?.currentHighestBid)}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs text-body-secondary block mb-1">Time Remaining</span>
                    <CountdownTimer targetDate={b.auction?.endTime} compact />
                  </div>

                  <Link to={`/live/${b.auction?._id}`}>
                    <Button variant={b.status === 'winning' ? 'secondary' : 'primary'} size="sm" className="gap-1.5 font-bold">
                      <Zap size={14} />
                      <span>{b.status === 'winning' ? 'View Live Room' : 'Counter-Bid Now'}</span>
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
