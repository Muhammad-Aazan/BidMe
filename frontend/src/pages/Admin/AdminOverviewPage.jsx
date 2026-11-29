import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import api from '../../services/api';
import { 
  DollarSign, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  Users, 
  Gavel, 
  ArrowUpRight,
  TrendingUp,
  Receipt
} from 'lucide-react';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [statsRes, pendRes] = await Promise.allSettled([
          api.get('/admin/dashboard-stats'),
          api.get('/admin/pending-auctions')
        ]);

        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data?.data);
        if (pendRes.status === 'fulfilled') setPending(pendRes.value.data?.data || []);
      } catch (e) {
        console.warn('Admin overview fetch error:', e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const dataStats = stats || {
    totalUsers: 1420,
    totalAuctions: 384,
    activeAuctions: 48,
    pendingApprovals: 6,
    totalGMV: 480000,
    platformRevenue: 48000,
    activeDisputes: 1
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-8">
        
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-warning">
            ADMIN / CONTROL CENTER
          </span>
          <h1 className="text-2xl font-black text-body">Platform Performance & Moderation</h1>
          <p className="text-sm text-body-secondary">
            Global marketplace governance, transaction auditing, and auction approval queue.
          </p>
        </div>

        {/* 4 Financial & System Metric Cards matching Figma */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Gross Merchandise Volume (GMV)</span>
            <span className="text-2xl font-black text-body block">{formatPrice(dataStats.totalGMV)}</span>
            <span className="text-xs text-success flex items-center gap-1">
              <TrendingUp size={13} />
              <span>Transacted volume</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Platform Commission</span>
            <span className="text-2xl font-black text-accent-light block">{formatPrice(dataStats.platformRevenue)}</span>
            <span className="text-xs text-accent-light flex items-center gap-1">
              <Receipt size={13} />
              <span>10% fee captured</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Pending Review</span>
            <span className="text-2xl font-black text-warning block">{dataStats.pendingApprovals}</span>
            <span className="text-xs text-warning flex items-center gap-1">
              <Clock size={13} />
              <span>Requires approval</span>
            </span>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-2">
            <span className="text-xs font-semibold text-body-secondary block">Active Disputes</span>
            <span className="text-2xl font-black text-danger block">{dataStats.activeDisputes}</span>
            <span className="text-xs text-danger flex items-center gap-1">
              <AlertTriangle size={13} />
              <span>Awaiting mediation</span>
            </span>
          </div>
        </div>

        {/* Pending Moderation Queue Table */}
        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-body">Auction Moderation Queue</h3>
            <Link to="/admin/moderation" className="text-xs text-accent-light hover:underline flex items-center gap-1">
              <span>Full review queue</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {pending.length === 0 ? (
            <p className="text-xs text-body-secondary py-6 text-center">
              All submitted software listings have been reviewed and approved.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-body-muted font-semibold">
                    <th className="py-3">Software Listing</th>
                    <th className="py-3">Seller</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Starting Bid</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {pending.map((p) => (
                    <tr key={p._id}>
                      <td className="py-3 font-semibold text-body">{p.title}</td>
                      <td className="py-3 text-body-secondary">{p.seller?.name || 'Seller'}</td>
                      <td className="py-3 text-body-secondary">{p.category?.name || 'SaaS'}</td>
                      <td className="py-3 text-accent-light font-bold">{formatPrice(p.startingPrice)}</td>
                      <td className="py-3 text-right">
                        <Link to="/admin/moderation">
                          <Button variant="primary" size="sm">Review</Button>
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
