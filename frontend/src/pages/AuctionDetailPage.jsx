import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import CountdownTimer from '../components/common/CountdownTimer';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useAuctions } from '../context/AuctionContext';
import api from '../services/api';
import { 
  Heart, 
  ShieldCheck, 
  Zap, 
  ExternalLink, 
  Clock, 
  Code, 
  Layers, 
  FileCheck, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  Share2, 
  Radio
} from 'lucide-react';

export default function AuctionDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { socket, joinAuction, leaveAuction, placeSocketBid } = useSocket();
  const { isWatched, toggleWatchlist } = useAuctions();

  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingBid, setSubmittingBid] = useState(false);
  const [error, setError] = useState(null);
  const [bidSuccess, setBidSuccess] = useState(null);
  const [antiSnipingAlert, setAntiSnipingAlert] = useState(null);

  // Fetch auction details & bid history
  useEffect(() => {
    const fetchAuctionData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/auctions/${idOrSlug}`);
        const data = res.data.data;
        setAuction(data);

        // Fetch bids
        const bidsRes = await api.get(`/bids/${data._id || data.id}`);
        setBids(bidsRes.data?.data || []);
      } catch (err) {
        console.warn('Failed to fetch auction details:', err.message);
        // Fallback demo auction if database is offline
        const mock = {
          _id: idOrSlug,
          title: 'DevDocu Automated Documentation Generator SaaS',
          slug: idOrSlug,
          softwareType: 'saas',
          deliveryType: 'source-code',
          sourceCodeIncluded: true,
          ownershipTransfer: true,
          category: { name: 'SaaS Applications' },
          images: [
            { url: '/assets/macbook.png' },
            { url: '/assets/headphones.png' },
            { url: '/assets/camera-kit.png' }
          ],
          demoUrl: 'https://demo.devdocu.io',
          technologies: ['Next.js 14', 'Node.js', 'TypeScript', 'Tailwind CSS', 'OpenAI API', 'Stripe', 'MongoDB'],
          currentHighestBid: 2450,
          startingPrice: 1200,
          minimumBidIncrement: 50,
          reservePrice: 2000,
          buyNowPrice: 4500,
          totalBids: 28,
          endTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
          status: 'active',
          description: `DevDocu is a production-grade multi-tenant AI developer tool that automatically analyzes GitHub repositories, parses AST structures, and generates comprehensive, beautiful API documentation with interactive code playgrounds.\n\nKey Highlights:\n- $1,800/mo current ARR from 42 recurring subscribers.\n- Complete source code ownership transfer with copyright release.\n- Full Stripe billing automation with webhook listeners.\n- Ready-to-deploy Docker containers and AWS ECS task definitions.\n- Includes production domain, documentation blog, and 30 days developer onboarding handover.`,
          seller: {
            _id: 'seller-1',
            name: 'Alex Developer',
            username: 'alexdev',
            avatar: { url: '/assets/chair.png' },
            country: 'United States',
            rating: { average: 4.9, count: 24 },
            totalSales: 18,
            isVerified: true
          }
        };
        setAuction(mock);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctionData();
  }, [idOrSlug]);

  // Join real-time Socket.IO room for live bid updates and anti-sniping
  useEffect(() => {
    if (!auction) return;
    const auctionId = auction._id || auction.id;

    joinAuction(auctionId);

    if (socket) {
      // Live incoming bid from another user
      socket.on('new_bid', (data) => {
        setAuction(prev => prev ? {
          ...prev,
          currentHighestBid: data.currentHighestBid,
          totalBids: data.totalBids || (prev.totalBids + 1)
        } : prev);

        setBids(prev => [data.bid, ...prev]);
      });

      // Anti-sniping countdown extension
      socket.on('anti_sniping_extended', (data) => {
        setAuction(prev => prev ? { ...prev, endTime: data.newEndTime } : prev);
        setAntiSnipingAlert(`Anti-sniping triggered! 30 seconds added to clock.`);
        setTimeout(() => setAntiSnipingAlert(null), 5000);
      });

      // Auction status changed to sold / ended
      socket.on('auction_ended', (data) => {
        setAuction(prev => prev ? { ...prev, status: data.sold ? 'sold' : 'ended' } : prev);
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
  }, [auction?._id, socket]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-body">
        <Navbar />
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-16 animate-pulse space-y-8">
          <div className="h-8 bg-surface rounded w-1/3" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-surface rounded-xl" />
            <div className="lg:col-span-4 h-96 bg-surface rounded-xl" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-body">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center space-y-4">
          <AlertCircle size={40} className="text-danger mx-auto" />
          <h2 className="text-xl font-bold">Auction not found</h2>
          <p className="text-sm text-body-secondary">The requested software auction does not exist or has been removed.</p>
          <Link to="/marketplace">
            <Button variant="primary" size="md">Back to Marketplace</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const currentBid = auction.currentHighestBid || auction.startingPrice || 0;
  const increment = auction.minimumBidIncrement || 50;
  const minRequired = currentBid + increment;
  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;
  const watched = isWatched(auction._id || auction.id);

  const handlePreset = (add) => {
    setBidAmount(String(currentBid + add));
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const amount = Number(bidAmount || minRequired);
    if (amount < minRequired) {
      setError(`Minimum bid is ${formatPrice(minRequired)}`);
      return;
    }

    setSubmittingBid(true);
    setError(null);

    try {
      try {
        await placeSocketBid(auction._id || auction.id, amount);
      } catch (err) {
        await api.post(`/bids/${auction._id || auction.id}`, { amount });
      }

      setBidSuccess(`Your bid of ${formatPrice(amount)} is now leading!`);
      setAuction(prev => ({
        ...prev,
        currentHighestBid: amount,
        totalBids: (prev.totalBids || 0) + 1
      }));
      setBidAmount('');
      setTimeout(() => setBidSuccess(null), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Bid failed');
    } finally {
      setSubmittingBid(false);
    }
  };

  const images = auction.images?.length > 0 ? auction.images : [{ url: '/assets/macbook.png' }];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Breadcrumb row */}
        <div className="flex items-center gap-2 text-xs text-body-secondary mb-6">
          <Link to="/marketplace" className="hover:text-body">Marketplace</Link>
          <span>/</span>
          <span className="text-body-muted">{auction.category?.name || 'Software'}</span>
          <span>/</span>
          <span className="text-body truncate max-w-xs">{auction.title}</span>
        </div>

        {/* Anti-sniping dynamic alert banner */}
        {antiSnipingAlert && (
          <div className="mb-6 p-4 rounded-lg bg-warning-surface border border-warning text-warning font-semibold text-sm flex items-center gap-2 animate-bounce">
            <Clock size={18} />
            <span>{antiSnipingAlert}</span>
          </div>
        )}

        {/* 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ─── LEFT COLUMN: Visuals, Overview, Stack, Deliverables (8 cols) ─── */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Gallery Frame */}
            <div className="bg-surface border border-border rounded-xl p-4 space-y-4 overflow-hidden">
              <div className="aspect-[16/10] bg-canvas rounded-lg overflow-hidden relative">
                <img
                  src={images[selectedImage]?.url || '/assets/macbook.png'}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <Badge variant="active" dot>
                    {auction.status === 'active' ? 'Live Auction' : auction.status}
                  </Badge>
                  {auction.sourceCodeIncluded && (
                    <span className="bg-canvas/90 backdrop-blur-md px-2.5 py-1 rounded text-xs font-medium text-success border border-border flex items-center gap-1">
                      <Code size={13} />
                      <span>Full Source Code</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnails strip */}
              {images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`w-20 aspect-[16/10] rounded-md overflow-hidden border-2 transition-all shrink-0 ${
                        selectedImage === idx ? 'border-primary' : 'border-border opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Meta Bar */}
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-raised border border-border px-3 py-1 rounded text-xs font-semibold text-accent-light uppercase tracking-wider">
                  {auction.softwareType?.replace(/-/g, ' ')}
                </span>
                <span className="bg-raised border border-border px-3 py-1 rounded text-xs text-body-secondary">
                  Selling model: <strong className="text-body capitalize">{auction.deliveryType?.replace(/-/g, ' ')}</strong>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-body tracking-tight">
                {auction.title}
              </h1>

              {/* Live Demo Link */}
              {auction.demoUrl && (
                <a
                  href={auction.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline pt-1"
                >
                  <ExternalLink size={14} />
                  <span>Launch Interactive Live Demo ↗</span>
                </a>
              )}

              {/* Technologies used */}
              {auction.technologies?.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-body-muted mb-2">
                    Technology Stack & Architecture
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {auction.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="bg-raised border border-border px-2.5 py-1 rounded text-xs font-medium text-body"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Description & Specification */}
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-body">Software Overview & Assets</h3>
              <div className="text-sm text-body-secondary whitespace-pre-line leading-relaxed">
                {auction.description}
              </div>
            </div>

            {/* Deliverables Checklist */}
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-body flex items-center gap-2">
                <FileCheck size={20} className="text-success" />
                <span>What's Included With This Auction</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border">
                  <CheckCircle2 size={16} className="text-success mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-body">Complete Source Code</h5>
                    <p className="text-xs text-body-secondary">Full git repository zip with all backend, frontend, scripts, and database migrations.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border">
                  <CheckCircle2 size={16} className="text-success mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-body">Commercial Ownership Transfer</h5>
                    <p className="text-xs text-body-secondary">IP copyright assignment and commercial transfer deed signed by verified seller.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border">
                  <CheckCircle2 size={16} className="text-success mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-body">Deployment & Setup Guide</h5>
                    <p className="text-xs text-body-secondary">Comprehensive README, environment variable secrets documentation, and Docker compose files.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border">
                  <CheckCircle2 size={16} className="text-success mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-body">30 Days Handover Support</h5>
                    <p className="text-xs text-body-secondary">Direct buyer-seller messaging channel for architecture walkthrough and setup questions.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller Reputation Card */}
            <div className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-raised border border-border overflow-hidden shrink-0">
                  <img
                    src={auction.seller?.avatar?.url || '/assets/chair.png'}
                    alt={auction.seller?.name || 'Seller'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-body">{auction.seller?.name || 'Verified Developer'}</h4>
                    <ShieldCheck size={16} className="text-success" />
                  </div>
                  <p className="text-xs text-body-secondary">
                    @{auction.seller?.username || 'seller'} · {auction.seller?.country || 'Global'}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-accent-light font-medium mt-1">
                    <span>★ {auction.seller?.rating?.average || 4.9} ({auction.seller?.rating?.count || 12} reviews)</span>
                    <span>·</span>
                    <span>{auction.seller?.totalSales || 8} completed sales</span>
                  </div>
                </div>
              </div>

              <Link to={`/messages?user=${auction.seller?._id || auction.seller?.id}`}>
                <Button variant="secondary" size="sm" className="gap-1.5 shrink-0">
                  <MessageSquare size={14} />
                  <span>Message Seller</span>
                </Button>
              </Link>
            </div>

            {/* Bid History Table */}
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-body">Bid History ({bids.length})</h3>
                <span className="text-xs text-body-secondary">Updated in real-time</span>
              </div>

              {bids.length === 0 ? (
                <p className="text-xs text-body-secondary py-4 text-center">No bids placed yet. Be the first to bid!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-body-muted font-semibold">
                        <th className="py-2.5">Bidder</th>
                        <th className="py-2.5">Amount</th>
                        <th className="py-2.5">Time</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {bids.map((b, i) => (
                        <tr key={b._id || i} className={i === 0 ? 'bg-raised/40 font-semibold' : ''}>
                          <td className="py-3 text-body">
                            {b.bidder?.name || `Bidder #${String(b._id || i).slice(-4)}`}
                          </td>
                          <td className="py-3 text-accent-light font-bold">
                            {formatPrice(b.amount)}
                          </td>
                          <td className="py-3 text-body-secondary">
                            {new Date(b.timestamp || b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>
                          <td className="py-3 text-right">
                            {i === 0 ? (
                              <Badge variant="active" dot>Winning</Badge>
                            ) : (
                              <span className="text-body-muted">Outbid</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

          {/* ─── RIGHT COLUMN: Sticky Bidding Console (4 cols) ─── */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            
            <div className="bg-surface border border-border rounded-xl p-6 shadow-xl space-y-6">
              
              {/* Header Status & Countdown */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-body-secondary">
                  AUCTION STATUS
                </span>
                <Badge variant={auction.status === 'active' ? 'active' : 'sold'} dot={auction.status === 'active'}>
                  {auction.status === 'active' ? 'Live Bidding' : auction.status}
                </Badge>
              </div>

              {/* Price & Countdown */}
              <div className="space-y-4">
                <div className="p-4 bg-raised rounded-lg border border-border">
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-xs text-body-secondary">Current Highest Bid</span>
                    <span className="text-xs text-success font-semibold flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      <span>Reserve met</span>
                    </span>
                  </div>
                  <span className="text-3xl font-black text-body block tracking-tight">
                    {formatPrice(currentBid)}
                  </span>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/60 text-xs text-body-secondary">
                    <span>Starting: {formatPrice(auction.startingPrice)}</span>
                    <span>Total Bids: <strong className="text-accent-light">{auction.totalBids || bids.length}</strong></span>
                  </div>
                </div>

                {/* Countdown Timer */}
                <div className="p-4 bg-raised rounded-lg border border-border">
                  <span className="text-xs text-body-secondary block mb-1.5">Auction Closes In</span>
                  <CountdownTimer targetDate={auction.endTime} />
                  <span className="text-[11px] text-body-muted block mt-2">
                    * Bids placed in the final 30 seconds extend the auction by 30s.
                  </span>
                </div>
              </div>

              {/* Feedback Alerts */}
              {error && (
                <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {bidSuccess && (
                <div className="p-3 rounded-md bg-success-surface border border-success-border text-success text-xs flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0" />
                  <span>{bidSuccess}</span>
                </div>
              )}

              {/* Live Bidding Console Form */}
              {auction.status === 'active' && (
                <form onSubmit={handlePlaceBid} className="space-y-4">
                  {/* Preset increments */}
                  <div>
                    <label className="block text-xs font-semibold text-body-secondary mb-2">
                      Quick Increment Presets
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[50, 100, 250, 500].map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => handlePreset(inc)}
                          className="py-2 px-1 text-center bg-raised hover:bg-btn-secondary border border-border hover:border-primary/50 rounded text-xs font-bold text-body transition-colors"
                        >
                          +{formatPrice(inc)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input field */}
                  <div>
                    <label className="block text-xs font-semibold text-body-secondary mb-1.5">
                      Your Bid Amount (Min: {formatPrice(minRequired)})
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-body-muted text-sm font-bold">$</span>
                      <input
                        type="number"
                        min={minRequired}
                        step="1"
                        placeholder={String(minRequired)}
                        value={bidAmount}
                        onChange={(e) => {
                          setBidAmount(e.target.value);
                          setError(null);
                        }}
                        className="w-full bg-raised border border-border text-body text-base font-bold pl-8 pr-3 py-2.5 rounded-md focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submittingBid}
                    className="w-full justify-center gap-2 text-base font-bold shadow-lg shadow-primary/20"
                  >
                    <Zap size={18} />
                    <span>Place Bid ({formatPrice(bidAmount || minRequired)})</span>
                  </Button>
                </form>
              )}

              {/* Live Bidding Room Link */}
              <Link to={`/live/${auction._id || auction.id}`}>
                <Button variant="secondary" size="md" className="w-full justify-center gap-2 mt-2">
                  <Radio size={16} className="text-danger animate-pulse" />
                  <span>Enter Live Bidding Room</span>
                </Button>
              </Link>

              {/* Buy Now Option if configured */}
              {auction.buyNowPrice && auction.status === 'active' && (
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center justify-between mb-2 text-xs">
                    <span className="text-body-secondary">Skip bidding with Buy Now</span>
                    <span className="font-bold text-body">{formatPrice(auction.buyNowPrice)}</span>
                  </div>
                  <Link to={`/checkout/${auction._id || auction.id}?type=buynow`}>
                    <Button variant="outline" size="md" className="w-full justify-center border-accent-light/40 text-accent-light hover:bg-raised">
                      Buy Now Instantly
                    </Button>
                  </Link>
                </div>
              )}

              {/* Watchlist toggle & Share */}
              <div className="pt-2 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleWatchlist(auction._id || auction.id)}
                  className={`flex-1 gap-2 ${watched ? 'text-danger border-danger' : ''}`}
                >
                  <Heart size={15} fill={watched ? 'currentColor' : 'none'} />
                  <span>{watched ? 'Watching' : 'Add to Watchlist'}</span>
                </Button>
              </div>

            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
