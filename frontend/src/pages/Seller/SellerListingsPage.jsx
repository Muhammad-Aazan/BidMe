import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import api from '../../services/api';
import { PlusCircle, Edit3, Trash2, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SellerListingsPage() {
  const [listings, setListings] = useState([]);
  const [filterTab, setFilterTab] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get('/sellers/listings');
        setListings(res.data?.data || []);
      } catch (e) {
        console.warn('Failed to load listings');
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const filtered = listings.filter((item) => {
    if (filterTab === 'active') return item.status === 'active';
    if (filterTab === 'draft') return item.status === 'draft';
    if (filterTab === 'pending') return item.status === 'pending_approval';
    if (filterTab === 'sold') return item.status === 'sold';
    return true;
  });

  return (
    <DashboardLayout type="seller">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              INVENTORY MANAGEMENT
            </span>
            <h1 className="text-2xl font-black text-body">My Listings ({listings.length})</h1>
            <p className="text-sm text-body-secondary">
              Create, edit, submit for review, and track public performance.
            </p>
          </div>

          <Link to="/create-listing">
            <Button variant="primary" size="sm" className="gap-1.5 font-bold">
              <PlusCircle size={15} />
              <span>Create Listing</span>
            </Button>
          </Link>
        </div>

        {/* Section Tabs matching Figma (5:134) */}
        <div className="flex items-center gap-2 border-b border-border pb-3 text-xs font-semibold">
          {[
            { id: 'all', label: `All (${listings.length})` },
            { id: 'active', label: `Active (${listings.filter(l => l.status === 'active').length})` },
            { id: 'pending', label: `Pending Approval (${listings.filter(l => l.status === 'pending_approval').length})` },
            { id: 'draft', label: `Drafts (${listings.filter(l => l.status === 'draft').length})` },
            { id: 'sold', label: `Sold (${listings.filter(l => l.status === 'sold').length})` }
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

        <div className="bg-surface border border-border rounded-xl p-6 shadow-xl">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-xs text-body-secondary space-y-3">
              <p>No listings found in this status category.</p>
              <Link to="/create-listing">
                <Button variant="primary" size="sm">Create New Auction</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-body-muted font-semibold">
                    <th className="py-3">Software Product</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Current / Starting</th>
                    <th className="py-3">Bids</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filtered.map((item) => (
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
                      <td className="py-3 text-body font-semibold">{item.totalBids || 0}</td>
                      <td className="py-3">
                        <Badge variant={item.status === 'active' ? 'active' : item.status === 'sold' ? 'verified' : 'pill'}>
                          {item.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <Link to={`/auctions/${item.slug || item._id}`}>
                          <button className="text-body-secondary hover:text-body text-xs font-semibold">
                            View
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
