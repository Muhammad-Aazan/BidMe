import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import { Upload, CheckCircle2, Clock, FileCode, ExternalLink, ShieldCheck } from 'lucide-react';

export default function SellerOrdersPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [activeDelivery, setActiveDelivery] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [repoLink, setRepoLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const res = await api.get('/sellers/deliveries');
        setDeliveries(res.data?.data || []);
      } catch (e) {
        console.warn('Failed to load seller deliveries');
      } finally {
        setLoading(false);
      }
    };
    fetchDeliveries();
  }, []);

  const handleOpenUpload = (d) => {
    setActiveDelivery(d);
    setUploadModalOpen(true);
  };

  const handleFulfill = async (e) => {
    e.preventDefault();
    if (!activeDelivery) return;

    setSubmitting(true);
    try {
      await api.patch(`/deliveries/${activeDelivery._id}/fulfill`, {
        downloadLinks: repoLink ? [{ label: 'GitHub Repository Transfer', url: repoLink }] : []
      });
      setUploadModalOpen(false);
      setRepoLink('');
      // Update local state
      setDeliveries(prev => prev.map(d => d._id === activeDelivery._id ? { ...d, deliveryStatus: 'delivered' } : d));
    } catch (err) {
      alert(err.response?.data?.message || 'Fulfillment update failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout type="seller">
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            ORDERS & FULFILLMENT
          </span>
          <h1 className="text-2xl font-black text-body">Sold Auctions & Deliverables</h1>
          <p className="text-sm text-body-secondary">
            Upload private codebases, domain credentials, and complete handover to release escrow payouts.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 shadow-xl">
          {deliveries.length === 0 ? (
            <div className="text-center py-12 text-xs text-body-secondary space-y-2">
              <CheckCircle2 size={32} className="mx-auto text-success" />
              <p>No pending software deliveries at this time.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-body-muted font-semibold">
                    <th className="py-3">Software Auction</th>
                    <th className="py-3">Buyer</th>
                    <th className="py-3">Delivery Status</th>
                    <th className="py-3">Buyer Confirmation</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {deliveries.map((d) => (
                    <tr key={d._id}>
                      <td className="py-3 font-semibold text-body">{d.auction?.title}</td>
                      <td className="py-3 text-body-secondary">{d.buyer?.name || 'Buyer'}</td>
                      <td className="py-3">
                        <Badge variant={d.deliveryStatus === 'delivered' ? 'verified' : 'ending-soon'}>
                          {d.deliveryStatus}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <span className={d.buyerConfirmation?.isConfirmed ? 'text-success font-semibold' : 'text-body-muted'}>
                          {d.buyerConfirmation?.isConfirmed ? 'Confirmed & Released' : 'Pending Buyer Check'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenUpload(d)}
                        >
                          {d.deliveryStatus === 'delivered' ? 'Update Files' : 'Deliver Assets'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Deliver Assets Modal */}
        <Modal
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          title="Fulfill Software Deliverables"
        >
          <form onSubmit={handleFulfill} className="space-y-4">
            <p className="text-xs text-body-secondary">
              Provide the private repository transfer link or external secure storage link for the buyer.
            </p>

            <div>
              <label className="block text-xs font-medium text-body-secondary mb-1.5">
                GitHub Repository Transfer URL or Archive Link *
              </label>
              <input
                type="url"
                required
                placeholder="https://github.com/organization/repo-transfer"
                value={repoLink}
                onChange={(e) => setRepoLink(e.target.value)}
                className="w-full bg-raised border border-border text-body text-xs rounded-md p-2.5 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Button variant="outline" size="sm" onClick={() => setUploadModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={submitting}>
                Deliver to Buyer
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
