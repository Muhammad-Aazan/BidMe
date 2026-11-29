import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import { ShieldCheck, XCircle, CheckCircle2, AlertCircle, Eye, ExternalLink } from 'lucide-react';

export default function AdminModerationPage() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModalAuction, setRejectModalAuction] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/pending-auctions');
      setPending(res.data?.data || []);
    } catch (e) {
      console.warn('Failed to load pending auctions:', e.message);
      // Fallback demo pending item
      setPending([
        {
          _id: 'pending-1',
          title: 'AutoDocu Code AST Parser SaaS',
          category: { name: 'SaaS Applications' },
          softwareType: 'saas',
          seller: { name: 'Alex Developer', email: 'alex@example.com' },
          startingPrice: 1500,
          reservePrice: 2500,
          technologies: ['React', 'Node.js', 'MongoDB'],
          description: 'AST analysis tool generating interactive documentation with source code transfer included.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (auctionId) => {
    try {
      await api.patch(`/admin/auctions/${auctionId}/approve`);
      setPending(prev => prev.filter(p => p._id !== auctionId));
      setActionSuccess('Auction approved and activated on marketplace!');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectModalAuction) return;

    try {
      await api.patch(`/admin/auctions/${rejectModalAuction._id}/reject`, {
        reason: rejectReason || 'Incomplete software specification or assets'
      });
      setPending(prev => prev.filter(p => p._id !== rejectModalAuction._id));
      setRejectModalAuction(null);
      setRejectReason('');
      setActionSuccess('Auction rejected and feedback notification sent to seller.');
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection failed');
    }
  };

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  return (
    <DashboardLayout type="admin">
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warning">
            LISTING VERIFICATION
          </span>
          <h1 className="text-2xl font-black text-body">Auction Moderation Queue ({pending.length})</h1>
          <p className="text-sm text-body-secondary">
            Review code scopes, verify software demo links, and approve auctions for public bidding.
          </p>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-lg bg-success-surface border border-success-border text-success text-xs flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{actionSuccess}</span>
          </div>
        )}

        {pending.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-16 text-center space-y-3">
            <CheckCircle2 size={32} className="text-success mx-auto" />
            <h3 className="text-base font-bold text-body">Queue is clean!</h3>
            <p className="text-xs text-body-secondary">No pending software listings awaiting review.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((auc) => (
              <div key={auc._id} className="bg-surface border border-border rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h3 className="text-base font-bold text-body">{auc.title}</h3>
                    <span className="text-xs text-body-secondary">
                      Seller: <strong>{auc.seller?.name}</strong> ({auc.seller?.email}) · Category: {auc.category?.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-body-secondary block">Starting Price</span>
                    <span className="text-lg font-black text-accent-light">{formatPrice(auc.startingPrice)}</span>
                  </div>
                </div>

                <p className="text-xs text-body-secondary leading-relaxed line-clamp-3">
                  {auc.description}
                </p>

                {auc.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {auc.technologies.map(t => (
                      <span key={t} className="bg-raised px-2 py-0.5 rounded text-[11px] text-body">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setRejectModalAuction(auc)}
                    className="gap-1.5"
                  >
                    <XCircle size={14} />
                    <span>Reject with Feedback</span>
                  </Button>

                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleApprove(auc._id)}
                    className="gap-1.5 font-bold"
                  >
                    <CheckCircle2 size={14} />
                    <span>Approve & Activate Listing</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reject Modal with feedback reason */}
        {rejectModalAuction && (
          <Modal
            isOpen={!!rejectModalAuction}
            onClose={() => setRejectModalAuction(null)}
            title="Reject Listing with Seller Feedback"
          >
            <form onSubmit={handleReject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-body-secondary mb-1.5">
                  Feedback Reason *
                </label>
                <textarea
                  rows="4"
                  required
                  placeholder="Explain why this listing cannot be approved (e.g. missing source code repository link, invalid demo URL, trademark conflict)..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full bg-raised border border-border text-body text-xs rounded-md p-3 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" size="sm" onClick={() => setRejectModalAuction(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" size="sm">
                  Confirm Rejection
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
}
