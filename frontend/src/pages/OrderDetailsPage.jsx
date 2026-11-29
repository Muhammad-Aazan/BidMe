import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import api from '../services/api';
import { 
  Download, 
  CheckCircle2, 
  FileCode, 
  ShieldAlert, 
  Star, 
  KeyRound, 
  Clock, 
  ArrowLeft,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [disputeReason, setDisputeReason] = useState('software-defective');
  const [disputeDescription, setDisputeDescription] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const res = await api.get(`/deliveries/${id}`);
        setDelivery(res.data?.data);
      } catch (err) {
        console.warn('Failed to fetch delivery record:', err.message);
        // Fallback demo delivery object
        setDelivery({
          _id: id,
          auction: {
            _id: id,
            title: 'DevDocu Automated Documentation Generator SaaS',
            softwareType: 'saas',
            currentHighestBid: 2450
          },
          seller: { name: 'Alex Developer', username: 'alexdev' },
          deliveryStatus: 'delivered',
          buyerConfirmation: { isConfirmed: false },
          files: [
            {
              _id: 'file-1',
              fileName: 'devdocu-v1.4.0-source-code.zip',
              fileSize: 48500000,
              mimeType: 'application/zip'
            }
          ],
          downloadLinks: [
            { label: 'GitHub Repository Transfer', url: 'https://github.com/orgs/devdocu-archive' }
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    fetchDelivery();
  }, [id]);

  // Request signed temporary download token
  const handleDownload = async (fileId) => {
    setDownloading(true);
    setFeedbackMessage(null);
    try {
      const res = await api.get(`/deliveries/${delivery._id}/token/${fileId}`);
      const { downloadToken } = res.data?.data;
      // Open signed expiring download stream
      window.open(`/api/v1/deliveries/download/${downloadToken}`, '_blank');
      setFeedbackMessage({ type: 'success', text: 'Secure download started with signed token.' });
    } catch (err) {
      setFeedbackMessage({ type: 'error', text: err.response?.data?.message || 'Download token error' });
    } finally {
      setDownloading(false);
    }
  };

  // Confirm receipt and release payout to seller
  const handleConfirmReceipt = async () => {
    setConfirming(true);
    try {
      await api.post(`/deliveries/${delivery._id}/confirm`);
      setDelivery(prev => ({
        ...prev,
        buyerConfirmation: { isConfirmed: true, confirmedAt: new Date().toISOString() }
      }));
      setFeedbackMessage({ type: 'success', text: 'Delivery confirmed! Seller payout has been unlocked.' });
    } catch (err) {
      setFeedbackMessage({ type: 'error', text: err.response?.data?.message || 'Confirmation failed' });
    } finally {
      setConfirming(false);
    }
  };

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        auctionId: delivery.auction?._id || delivery.auction,
        rating: reviewRating,
        comment: reviewComment
      });
      setReviewModalOpen(false);
      setFeedbackMessage({ type: 'success', text: 'Review published successfully! Thank you for rating the seller.' });
    } catch (err) {
      setFeedbackMessage({ type: 'error', text: err.response?.data?.message || 'Review failed' });
    }
  };

  // Submit dispute
  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    try {
      await api.post('/disputes', {
        deliveryId: delivery._id,
        reason: disputeReason,
        description: disputeDescription
      });
      setDisputeModalOpen(false);
      setFeedbackMessage({ type: 'success', text: 'Dispute submitted. Admin moderation team will review evidence.' });
    } catch (err) {
      setFeedbackMessage({ type: 'error', text: err.response?.data?.message || 'Dispute failed' });
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 py-12 flex-1 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link to="/buyer" className="inline-flex items-center gap-1.5 text-xs text-body-secondary hover:text-body mb-2">
              <ArrowLeft size={14} />
              <span>Back to Buyer Dashboard</span>
            </Link>
            <h1 className="text-3xl font-black text-body">Deliverables & Handover</h1>
            <p className="text-sm text-body-secondary">
              Order #{String(delivery?._id || id).slice(-8).toUpperCase()} · Sold by {delivery?.seller?.name || 'Seller'}
            </p>
          </div>

          <Badge variant={delivery?.buyerConfirmation?.isConfirmed ? 'verified' : 'active'}>
            {delivery?.buyerConfirmation?.isConfirmed ? 'Handover Confirmed' : 'Delivery Ready'}
          </Badge>
        </div>

        {feedbackMessage && (
          <div className={`p-4 rounded-lg text-xs flex items-center gap-2 ${
            feedbackMessage.type === 'success'
              ? 'bg-success-surface border border-success-border text-success'
              : 'bg-danger-surface border border-danger-border text-danger'
          }`}>
            {feedbackMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{feedbackMessage.text}</span>
          </div>
        )}

        {/* Deliverables Card */}
        <div className="bg-surface border border-border rounded-xl p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">PACKAGE INVENTORY</span>
              <h3 className="text-lg font-bold text-body">{delivery?.auction?.title}</h3>
            </div>
            <span className="text-xs text-body-secondary">
              Protected by signed temporary tokens
            </span>
          </div>

          {/* Files List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-body-muted">
              Private Source Code Archives
            </h4>
            {(delivery?.files || []).map((file) => (
              <div
                key={file._id}
                className="p-4 bg-raised border border-border rounded-lg flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-canvas flex items-center justify-center text-primary">
                    <FileCode size={20} />
                  </div>
                  <div>
                    <strong className="text-sm font-semibold text-body block">{file.fileName}</strong>
                    <span className="text-xs text-body-secondary">
                      {(file.fileSize / (1024 * 1024)).toFixed(1)} MB · ZIP Archive
                    </span>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  loading={downloading}
                  onClick={() => handleDownload(file._id)}
                  className="gap-2 shrink-0"
                >
                  <Download size={14} />
                  <span>Download (Signed Token)</span>
                </Button>
              </div>
            ))}
          </div>

          {/* Additional Links */}
          {delivery?.downloadLinks?.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-body-muted">
                External Transfer Links & Repositories
              </h4>
              {delivery.downloadLinks.map((link, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-raised rounded-md border border-border text-xs">
                  <span className="font-semibold text-body">{link.label}</span>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>{link.url}</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Handover Confirmation & Release */}
          <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-body">Confirm Handover & Release Escrow</h4>
              <p className="text-xs text-body-secondary max-w-md">
                Once you have verified the codebase and credentials run properly, click confirm to release funds to the seller.
              </p>
            </div>

            {delivery?.buyerConfirmation?.isConfirmed ? (
              <Badge variant="verified">Handover Completed</Badge>
            ) : (
              <Button
                variant="success"
                size="md"
                loading={confirming}
                onClick={handleConfirmReceipt}
                className="gap-2 shrink-0"
              >
                <CheckCircle2 size={16} />
                <span>Confirm Delivery Receipt</span>
              </Button>
            )}
          </div>
        </div>

        {/* Dispute & Review Action Bar */}
        <div className="flex items-center justify-between pt-4">
          <button
            onClick={() => setDisputeModalOpen(true)}
            className="text-xs text-danger hover:underline flex items-center gap-1"
          >
            <ShieldAlert size={14} />
            <span>Open a Dispute</span>
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setReviewModalOpen(true)}
            className="gap-1.5"
          >
            <Star size={14} className="text-warning" />
            <span>Leave Seller Review</span>
          </Button>
        </div>

      </main>

      {/* Review Modal */}
      <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Rate Seller & Experience">
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-body-secondary mb-2">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`p-1.5 rounded transition-colors ${reviewRating >= star ? 'text-warning' : 'text-body-muted'}`}
                >
                  <Star size={24} fill={reviewRating >= star ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-body-secondary mb-1.5">Feedback Comment</label>
            <textarea
              rows="4"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How clean was the code? Was the seller responsive during handover?..."
              className="w-full bg-raised border border-border text-body text-sm rounded-md p-3 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setReviewModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Publish Review</Button>
          </div>
        </form>
      </Modal>

      {/* Dispute Modal */}
      <Modal isOpen={disputeModalOpen} onClose={() => setDisputeModalOpen(false)} title="Open Dispute Resolution">
        <form onSubmit={handleSubmitDispute} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-body-secondary mb-1.5">Dispute Reason</label>
            <select
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              className="w-full bg-raised border border-border text-body text-sm rounded-md p-2.5 focus:outline-none focus:border-primary"
            >
              <option value="software-defective">Software is defective / cannot be built</option>
              <option value="missing-features">Listing description misrepresented features</option>
              <option value="missing-source-code">Source code repository is missing or incomplete</option>
              <option value="seller-unresponsive">Seller is unresponsive during domain/asset transfer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-body-secondary mb-1.5">Details & Evidence</label>
            <textarea
              rows="4"
              value={disputeDescription}
              onChange={(e) => setDisputeDescription(e.target.value)}
              placeholder="Describe what occurred, include error logs, and attach any relevant links..."
              className="w-full bg-raised border border-border text-body text-sm rounded-md p-3 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDisputeModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="danger" size="sm">Submit Dispute to Moderation</Button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
