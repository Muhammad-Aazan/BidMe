import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import CountdownTimer from '../../components/common/CountdownTimer';
import api from '../../services/api';
import { Gavel, Trophy, Heart, Receipt, ArrowUpRight, Zap, ShoppingBag } from 'lucide-react';

export default function BuyerOverviewPage() {
  const [bids, setBids] = useState([]);
  const [wonAuctions, setWonAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bidsRes, wonRes] = await Promise.allSettled([
          api.get('/buyers/bids'),
          api.get('/buyers/won-auctions')
        ]);

        if (bidsRes.status === 'fulfilled') setBids(bidsRes.value.data?.data || []);
        if (wonRes.status === 'fulfilled') setWonAuctions(wonRes.value.data?.data || []);
      } catch (e) {
        console.warn('Buyer overview load error:', e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  return (
    <DashboardLayout type="buyer">
      <div className="space-y-8">
        
        {/* Page Heading matching Figma */}
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            BUYER / OVERVIEW
          </span>
          <h1 className="text-2xl font-black text-body">
            My Bidding & Purchases
          </h1>
          <p className="text-sm text-body-secondary">
            Track your live bids, won auctions, and digital product deliveries.
          </p>
        </div>

        {/* 4 Key Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Active Bids</span>
            <span className="text-2xl font-black text-body block">{bids.length}</span>
            <span className="text-xs text-accent-light flex items-center gap-1">
              <Gavel size={13} />
              <span>Participating</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Won Auctions</span>
            <span className="text-2xl font-black text-success block">{wonAuctions.length}</span>
            <span className="text-xs text-success flex items-center gap-1">
              <Trophy size={13} />
              <span>Ready for download</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Completed Handover</span>
            <span className="text-2xl font-black text-body block">
              {wonAuctions.filter(a => a.status === 'sold').length}
            </span>
            <span className="text-xs text-body-secondary flex items-center gap-1">
              <ShoppingBag size={13} />
              <span>Verified deliveries</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Total Investment</span>
            <span className="text-2xl font-black text-accent-light block">
              {formatPrice(wonAuctions.reduce((sum, a) => sum + (a.currentHighestBid || 0), 0))}
            </span>
            <span className="text-xs text-body-secondary flex items-center gap-1">
              <Receipt size={13} />
              <span>Transacted software</span>
            </span>
          </div>
        </div>

        {/* Live Active Bids Table */}
        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-body">Active Bids</h3>
            <Link to="/buyer/auctions" className="text-xs text-accent-light hover:underline flex items-center gap-1">
              <span>View all</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {bids.length === 0 ? (
            <div className="py-8 text-center text-xs text-body-secondary space-y-3">
              <p>You haven't placed any bids yet.</p>
              <Link to="/marketplace">
                <Button variant="primary" size="sm">Explore Marketplace</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-body-muted font-semibold">
                    <th className="py-3">Auction</th>
                    <th className="py-3">Your Bid</th>
                    <th className="py-3">Highest Bid</th>
                    <th className="py-3">Time Left</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {bids.map((b) => (
                    <tr key={b._id}>
                      <td className="py-3 text-body font-medium">
                        <Link to={`/auctions/${b.auction?.slug || b.auction?._id}`} className="hover:text-primary">
                          {b.auction?.title}
                        </Link>
                      </td>
                      <td className="py-3 text-body">{formatPrice(b.amount)}</td>
                      <td className="py-3 text-accent-light font-bold">
                        {formatPrice(b.auction?.currentHighestBid)}
                      </td>
                      <td className="py-3">
                        <CountdownTimer targetDate={b.auction?.endTime} compact />
                      </td>
                      <td className="py-3">
                        <Badge variant={b.status === 'winning' ? 'active' : 'outbid'} dot={b.status === 'winning'}>
                          {b.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Link to={`/live/${b.auction?._id}`}>
                          <Button variant="secondary" size="sm" className="gap-1">
                            <Zap size={13} />
                            <span>Live Room</span>
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Won Auctions Section */}
        {wonAuctions.length > 0 && (
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-body">Won Auctions & Downloads</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wonAuctions.map((auc) => (
                <div key={auc._id} className="p-4 bg-raised border border-border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-body-secondary">{auc.category?.name}</span>
                    <Badge variant="verified">Won</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-body">{auc.title}</h4>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-body-secondary">Winning price: <strong>{formatPrice(auc.currentHighestBid)}</strong></span>
                    <Link to={`/checkout/${auc._id}`}>
                      <Button variant="primary" size="sm">Access Deliverables</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
