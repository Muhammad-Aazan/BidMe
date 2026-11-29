import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import api from '../../services/api';
import { 
  DollarSign, 
  PackageCheck, 
  ShoppingBag, 
  Clock, 
  PlusCircle, 
  ArrowUpRight, 
  TrendingUp, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function SellerOverviewPage() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSellerData = async () => {
      try {
        const [profRes, listRes] = await Promise.allSettled([
          api.get('/sellers/profile'),
          api.get('/sellers/listings?limit=5')
        ]);

        if (profRes.status === 'fulfilled') setProfile(profRes.value.data?.data);
        if (listRes.status === 'fulfilled') setListings(listRes.value.data?.data || []);
      } catch (e) {
        console.warn('Seller overview load error:', e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSellerData();
  }, []);

  const stats = profile?.stats || {
    totalEarnings: 14200,
    activeListings: 4,
    completedSales: 8,
    pendingDeliveries: 1
  };

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  return (
    <DashboardLayout type="seller">
      <div className="space-y-8">
        
        {/* Header Title with Create Listing Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              SELLER / STUDIO
            </span>
            <h1 className="text-2xl font-black text-body">
              Seller Control Center
            </h1>
            <p className="text-sm text-body-secondary">
              Manage your digital inventory, fulfill deliverables, and monitor live bidding revenue.
            </p>
          </div>

          <Link to="/create-listing">
            <Button variant="primary" size="md" className="gap-2 shadow-lg shadow-primary/20">
              <PlusCircle size={16} />
              <span>Create New Listing</span>
            </Button>
          </Link>
        </div>

        {/* 4 Performance Metric Cards matching Figma */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Total Earnings</span>
            <span className="text-2xl font-black text-body block">
              {formatPrice(stats.totalEarnings)}
            </span>
            <span className="text-xs text-success flex items-center gap-1">
              <TrendingUp size={13} />
              <span>Net payout received</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Active Listings</span>
            <span className="text-2xl font-black text-accent-light block">
              {stats.activeListings}
            </span>
            <span className="text-xs text-accent-light flex items-center gap-1">
              <PackageCheck size={13} />
              <span>Open for bids</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Completed Sales</span>
            <span className="text-2xl font-black text-body block">
              {stats.completedSales}
            </span>
            <span className="text-xs text-body-secondary flex items-center gap-1">
              <ShoppingBag size={13} />
              <span>Transfers finalized</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Pending Handover</span>
            <span className="text-2xl font-black text-warning block">
              {stats.pendingDeliveries}
            </span>
            <span className="text-xs text-warning flex items-center gap-1">
              <Clock size={13} />
              <span>Awaiting fulfillment</span>
            </span>
          </div>
        </div>

        {/* Recent Listings Overview */}
        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-body">My Listings</h3>
            <Link to="/seller/listings" className="text-xs text-accent-light hover:underline flex items-center gap-1">
              <span>View all inventory</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="py-12 text-center text-xs text-body-secondary space-y-3">
              <p>You haven't published any software auctions yet.</p>
              <Link to="/create-listing">
                <Button variant="primary" size="sm">List Your First Software</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-body-muted font-semibold">
                    <th className="py-3">Title</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Current Bid</th>
                    <th className="py-3">Total Bids</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {listings.map((item) => (
                    <tr key={item._id}>
                      <td className="py-3 font-semibold text-body">
                        <Link to={`/auctions/${item.slug || item._id}`} className="hover:text-primary">
                          {item.title}
                        </Link>
                      </td>
                      <td className="py-3 text-body-secondary">{item.category?.name || 'Software'}</td>
                      <td className="py-3 text-accent-light font-bold">
                        {formatPrice(item.currentHighestBid || item.startingPrice)}
                      </td>
                      <td className="py-3 text-body">{item.totalBids || 0}</td>
                      <td className="py-3">
                        <Badge variant={item.status === 'active' ? 'active' : 'pill'}>
                          {item.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <Link to={`/auctions/${item.slug || item._id}`}>
                          <button className="text-body-secondary hover:text-body text-xs font-semibold">
                            Preview
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
