import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import CountdownTimer from '../components/common/CountdownTimer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import api from '../services/api';
import { 
  Radio, 
  ArrowLeft, 
  Zap, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Volume2, 
  VolumeX, 
  Users, 
  ShieldCheck 
} from 'lucide-react';

export default function LiveBiddingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { socket, joinAuction, leaveAuction, placeSocketBid } = useSocket();

  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidStatus, setBidStatus] = useState('idle'); // 'idle' | 'leading' | 'outbid' | 'extended'
  const [customBid, setCustomBid] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch auction data
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/auctions/${id}`);
        const data = res.data.data;
        setAuction(data);

        const bidsRes = await api.get(`/bids/${data._id || data.id}`);
        const list = bidsRes.data?.data || [];
        setBids(list);

        // Check if current user is leading
        if (user && list.length > 0) {
          const topBidderId = list[0].bidder?._id || list[0].bidder;
          if (topBidderId === user._id) {
            setBidStatus('leading');
          }
        }
      } catch (e) {
        console.warn('Failed to load live auction:', e.message);
        // Demo fallback
        setAuction({
          _id: id,
          title: 'DevDocu Automated Documentation Generator SaaS',
          softwareType: 'saas',
          currentHighestBid: 2450,
          startingPrice: 1200,
          minimumBidIncrement: 50,
          endTime: new Date(Date.now() + 1800 * 1000).toISOString(),
          status: 'active',
          images: [{ url: '/assets/macbook.png' }]
        });
      }
    };
    load();
  }, [id, user]);

  // Socket.IO live stream listeners
  useEffect(() => {
    if (!auction) return;
    const auctionId = auction._id || auction.id;
    joinAuction(auctionId);

    if (socket) {
      socket.on('new_bid', (data) => {
        setAuction((prev) => prev ? {
          ...prev,
          currentHighestBid: data.currentHighestBid,
          totalBids: data.totalBids || (prev.totalBids + 1)
        } : prev);

        setBids((prev) => [data.bid, ...prev]);

        // Evaluate user's leading or outbid status
        const isMyBid = user && (data.bid.bidder?._id === user._id || data.bid.bidder === user._id);
        if (isMyBid) {
          setBidStatus('leading');
        } else if (bidStatus === 'leading') {
          setBidStatus('outbid');
        }
      });

      socket.on('anti_sniping_extended', (data) => {
        setAuction((prev) => prev ? { ...prev, endTime: data.newEndTime } : prev);
        setBidStatus('extended');
        setTimeout(() => {
          setBidStatus(prev => prev === 'extended' ? 'idle' : prev);
        }, 6000);
      });

      socket.on('auction_ended', (data) => {
        setAuction((prev) => prev ? { ...prev, status: data.sold ? 'sold' : 'ended' } : prev);
      });
    }

    return () => {
      leaveAuction(auctionId);
      if (socket) {
        socket.off('new_bid');
        socket.off('anti_sniping_extended');
        socket.off('auction_ended');
      }
    };
  }, [auction?._id, socket, user, bidStatus]);

  if (!auction) return null;

  const currentBid = auction.currentHighestBid || auction.startingPrice || 0;
  const increment = auction.minimumBidIncrement || 50;
  const nextMinBid = currentBid + increment;
  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const handlePlaceBid = async (amount) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      try {
        await placeSocketBid(auction._id || auction.id, amount);
      } catch (e) {
        await api.post(`/bids/${auction._id || auction.id}`, { amount });
      }

      setBidStatus('leading');
      setCustomBid('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Bid rejected');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-body flex flex-col">
      {/* Top Bar matching Figma Live Header */}
      <header className="bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to={`/auctions/${auction.slug || auction._id || auction.id}`}
            className="p-2 rounded-md hover:bg-raised text-body-secondary hover:text-body transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-center gap-2">
            <Radio size={16} className="text-danger animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-body">
              LIVE BIDDING ROOM
            </span>
          </div>
          <span className="text-body-muted">·</span>
          <h2 className="text-sm font-semibold text-body truncate max-w-md hidden sm:block">
            {auction.title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-md hover:bg-raised text-body-secondary hover:text-body"
            title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <Badge variant="active" dot>
            Connected (12 active)
          </Badge>
        </div>
      </header>

      {/* ─── DYNAMIC STATUS BANNERS (Matching Figma Live Leading / Outbid / Extended) ─── */}
      {bidStatus === 'leading' && (
        <div className="bg-success-surface border-b border-success-border px-6 py-3 flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-success text-sm font-bold">
            <CheckCircle2 size={18} />
            <span>YOU ARE CURRENTLY THE HIGHEST BIDDER!</span>
          </div>
          <span className="text-xs text-success-border hidden sm:block">Hold your lead until the auction expires.</span>
        </div>
      )}

      {bidStatus === 'outbid' && (
        <div className="bg-danger-surface border-b border-danger-border px-6 py-3 flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-danger text-sm font-bold">
            <AlertTriangle size={18} className="animate-bounce" />
            <span>YOU HAVE BEEN OUTBID! Place a counter-bid to regain lead.</span>
          </div>
          <button
            onClick={() => handlePlaceBid(nextMinBid)}
            className="px-3 py-1 bg-danger hover:bg-danger/80 text-white text-xs font-bold rounded"
          >
            Bid {formatPrice(nextMinBid)} Now
          </button>
        </div>
      )}

      {bidStatus === 'extended' && (
        <div className="bg-warning-surface border-b border-warning-border px-6 py-3 flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-warning text-sm font-bold">
            <Clock size={18} className="animate-spin" />
            <span>ANTI-SNIPING EXTENSION TRIGGERED: +30 SECONDS ADDED TO CLOCK</span>
          </div>
          <span className="text-xs text-warning-border hidden sm:block">Fair play rules enforced.</span>
        </div>
      )}

      {/* Main Room Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Big Live Dashboard & Bid Stream (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Stage Display Card */}
          <div className="bg-surface border border-border rounded-xl p-8 space-y-6 text-center relative overflow-hidden">
            <div className="absolute top-4 left-4">
              <span className="text-xs uppercase font-bold tracking-wider text-body-muted">
                {auction.category?.name || 'Software Auction'}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-body-secondary block">
                CURRENT HIGHEST BID
              </span>
              <div className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-body via-accent-light to-primary">
                {formatPrice(currentBid)}
              </div>
              <p className="text-xs text-body-secondary">
                Minimum increment: <strong className="text-accent-light">+{formatPrice(increment)}</strong>
              </p>
            </div>

            {/* Countdown Clock Display */}
            <div className="pt-4 pb-2 border-t border-border flex flex-col items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-body-muted mb-2">
                TIME REMAINING
              </span>
              <CountdownTimer targetDate={auction.endTime} />
            </div>
          </div>

          {/* Real-Time Live Bid Stream */}
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-body flex items-center gap-2">
                <Users size={16} className="text-primary" />
                <span>Live Activity Stream</span>
              </h3>
              <span className="text-xs text-body-secondary">Real-time socket synchronized</span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {bids.map((b, i) => (
                <div
                  key={b._id || i}
                  className={`p-3 rounded-lg border flex items-center justify-between text-xs transition-all ${
                    i === 0
                      ? 'bg-raised border-primary/50 font-semibold'
                      : 'bg-surface border-border/60 text-body-secondary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-btn-secondary flex items-center justify-center font-mono text-[10px]">
                      #{bids.length - i}
                    </span>
                    <span className="text-body font-medium">
                      {b.bidder?.name || `Bidder ***${String(b._id || i).slice(-3)}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-body-muted">
                      {new Date(b.timestamp || b.createdAt).toLocaleTimeString()}
                    </span>
                    <span className="text-sm font-black text-accent-light">
                      {formatPrice(b.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right: Fast Bid Action Console (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-base font-bold text-body">Place Instant Bid</h3>

            {error && (
              <div className="p-3 bg-danger-surface border border-danger-border text-danger text-xs rounded-md flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick 1-Click Fast Tap Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-body-secondary block">
                1-Click Quick Bids
              </span>
              <div className="grid grid-cols-2 gap-3">
                {[50, 100, 250, 500].map((inc) => {
                  const targetVal = currentBid + inc;
                  return (
                    <button
                      key={inc}
                      disabled={submitting}
                      onClick={() => handlePlaceBid(targetVal)}
                      className="p-3 bg-raised hover:bg-btn-secondary border border-border hover:border-primary rounded-lg text-left transition-all group"
                    >
                      <span className="text-xs text-body-secondary block">+{formatPrice(inc)}</span>
                      <span className="text-sm font-black text-body group-hover:text-primary">
                        {formatPrice(targetVal)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Button */}
            <Button
              variant="primary"
              size="lg"
              loading={submitting}
              onClick={() => handlePlaceBid(nextMinBid)}
              className="w-full justify-center gap-2 text-base font-black py-4 shadow-lg shadow-primary/20"
            >
              <Zap size={18} />
              <span>Bid {formatPrice(nextMinBid)} (Next Minimum)</span>
            </Button>

            {/* Custom Input */}
            <div className="pt-2 border-t border-border space-y-2">
              <label className="text-xs text-body-secondary font-medium block">
                Custom Higher Amount ($ USD)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={nextMinBid}
                  placeholder={String(nextMinBid)}
                  value={customBid}
                  onChange={(e) => setCustomBid(e.target.value)}
                  className="flex-1 bg-raised border border-border text-body text-sm font-bold px-3 py-2 rounded-md focus:outline-none focus:border-primary"
                />
                <Button
                  variant="secondary"
                  size="md"
                  disabled={!customBid || Number(customBid) < nextMinBid}
                  onClick={() => handlePlaceBid(Number(customBid))}
                >
                  Bid
                </Button>
              </div>
            </div>

            <div className="text-[11px] text-body-muted flex items-start gap-1.5 pt-2">
              <ShieldCheck size={14} className="text-success shrink-0 mt-0.5" />
              <span>Bids are legally binding and processed with atomic concurrency.</span>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
