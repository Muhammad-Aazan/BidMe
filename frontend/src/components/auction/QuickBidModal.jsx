import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { Zap, AlertCircle, CheckCircle, ShieldCheck } from 'lucide-react';
import api from '../../services/api';

export default function QuickBidModal({ isOpen, onClose, auction, onBidSuccess }) {
  const { user, isAuthenticated } = useAuth();
  const { placeSocketBid } = useSocket();
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!auction) return null;

  const currentBid = auction.currentHighestBid || auction.startingPrice || 0;
  const increment = auction.minimumBidIncrement || 50;
  const minRequired = currentBid + increment;

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const handlePreset = (add) => {
    setCustomAmount(String(currentBid + add));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please sign in to place a bid');
      return;
    }

    if (auction.seller === user?._id || auction.seller?.id === user?._id) {
      setError('Sellers cannot bid on their own listings');
      return;
    }

    const amount = Number(customAmount || minRequired);
    if (amount < minRequired) {
      setError(`Minimum bid required is ${formatPrice(minRequired)} (+${formatPrice(increment)} increment)`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Attempt Socket.IO fast live bid first
      try {
        await placeSocketBid(auction._id || auction.id, amount);
      } catch (socketErr) {
        // Fallback to REST API
        await api.post(`/bids/${auction._id || auction.id}`, { amount });
      }

      setSuccess(`Bid of ${formatPrice(amount)} submitted successfully!`);
      if (onBidSuccess) onBidSuccess(amount);
      setTimeout(() => {
        setSuccess(null);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to place bid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Place a Live Bid" maxWidth="max-w-md">
      <div className="space-y-5">
        {/* Auction info snapshot */}
        <div className="p-3 bg-raised rounded-md border border-border flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-body line-clamp-1">{auction.title}</h4>
            <span className="text-xs text-body-secondary">{auction.category?.name || 'Software Auction'}</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-body-secondary block">Current highest</span>
            <span className="text-base font-bold text-accent-light">{formatPrice(currentBid)}</span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 rounded-md bg-success-surface border border-success-border text-success text-xs flex items-center gap-2">
            <CheckCircle size={16} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Quick Increment Buttons */}
        <div>
          <label className="block text-xs font-medium text-body-secondary mb-2">
            Quick Bid Presets (Minimum: {formatPrice(minRequired)})
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[50, 100, 250, 500].map((inc) => {
              const val = currentBid + inc;
              return (
                <button
                  key={inc}
                  type="button"
                  onClick={() => handlePreset(inc)}
                  className="p-2 rounded bg-surface hover:bg-btn-secondary border border-border hover:border-primary/50 text-xs font-semibold text-body transition-colors"
                >
                  +{formatPrice(inc)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Amount Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-body-secondary mb-1.5">
              Or enter custom bid amount ($ USD)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-body-muted text-sm">$</span>
              <input
                type="number"
                min={minRequired}
                step="1"
                placeholder={String(minRequired)}
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setError(null);
                }}
                className="w-full bg-surface border border-border text-body text-base font-bold pl-7 pr-3 py-2.5 rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="text-xs text-body-secondary flex items-center gap-1.5 pt-1">
            <ShieldCheck size={14} className="text-success" />
            <span>Server-validated atomic bidding with 30s anti-sniping protection.</span>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button variant="outline" size="md" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="flex-1 gap-1.5"
            >
              <Zap size={15} />
              <span>Confirm Bid</span>
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
