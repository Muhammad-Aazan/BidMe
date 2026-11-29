import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import AuctionCard from '../components/auction/AuctionCard';
import QuickBidModal from '../components/auction/QuickBidModal';
import CategoryFilterChips from '../components/auction/CategoryFilterChips';
import CountdownTimer from '../components/common/CountdownTimer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import api from '../services/api';
import { 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Globe, 
  Zap, 
  Layers, 
  Cpu, 
  KeyRound, 
  Gavel, 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [featuredAuctions, setFeaturedAuctions] = useState([]);
  const [endingSoonAuctions, setEndingSoonAuctions] = useState([]);
  const [quickBidAuction, setQuickBidAuction] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fallback mock auctions matching Figma if backend is not yet populated
  const mockFeatured = [
    {
      _id: 'mock-1',
      title: 'DevDocu Automated Documentation Generator',
      slug: 'devdocu-automated-doc-generator',
      softwareType: 'saas',
      deliveryType: 'source-code',
      category: { name: 'SaaS Applications' },
      images: [{ url: '/assets/macbook.png' }],
      currentHighestBid: 2450,
      startingPrice: 1200,
      totalBids: 28,
      endTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
      status: 'active',
      description: 'Full-stack AI documentation tool with Next.js, Stripe subscription billing, and multi-tenant database.'
    },
    {
      _id: 'mock-2',
      title: 'VoiceFlow Desktop AI Transcription Suite',
      slug: 'voiceflow-desktop-ai-transcription',
      softwareType: 'desktop-utility',
      deliveryType: 'source-code',
      category: { name: 'AI Tools & Agents' },
      images: [{ url: '/assets/headphones.png' }],
      currentHighestBid: 3850,
      startingPrice: 1500,
      totalBids: 44,
      endTime: new Date(Date.now() + 14 * 3600 * 1000).toISOString(),
      status: 'active',
      description: 'Local Whisper AI audio engine for macOS and Windows with lifetime commercial licensing.'
    },
    {
      _id: 'mock-3',
      title: 'AutoScrape Cloud Enterprise Bot Engine',
      slug: 'autoscrape-cloud-enterprise',
      softwareType: 'automation-script',
      deliveryType: 'source-code',
      category: { name: 'Scripts & Automation' },
      images: [{ url: '/assets/camera-kit.png' }],
      currentHighestBid: 1650,
      startingPrice: 800,
      totalBids: 19,
      endTime: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      status: 'active',
      description: 'Distributed Puppeteer web scraper with rotating proxy management and real-time webhook streaming.'
    },
    {
      _id: 'mock-4',
      title: 'CryptoTrack Pro Portfolio Tracker SaaS',
      slug: 'cryptotrack-pro-saas',
      softwareType: 'complete-business',
      deliveryType: 'ownership-transfer',
      category: { name: 'Complete Software Businesses' },
      images: [{ url: '/assets/watch.png' }],
      currentHighestBid: 7200,
      startingPrice: 4000,
      totalBids: 53,
      endTime: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
      status: 'active',
      description: 'Turnkey SaaS with $2.4k MRR, Stripe integration, 820 active subscribers, and domain transfer.'
    }
  ];

  useEffect(() => {
    const loadAuctions = async () => {
      try {
        const [featRes, endRes] = await Promise.allSettled([
          api.get('/auctions/featured'),
          api.get('/auctions/ending-soon')
        ]);

        if (featRes.status === 'fulfilled' && featRes.value.data?.data?.length > 0) {
          setFeaturedAuctions(featRes.value.data.data.slice(0, 4));
        } else {
          setFeaturedAuctions(mockFeatured);
        }

        if (endRes.status === 'fulfilled' && endRes.value.data?.data?.length > 0) {
          setEndingSoonAuctions(endRes.value.data.data.slice(0, 2));
        } else {
          setEndingSoonAuctions(mockFeatured.slice(0, 2));
        }
      } catch (e) {
        setFeaturedAuctions(mockFeatured);
        setEndingSoonAuctions(mockFeatured.slice(0, 2));
      } finally {
        setLoading(false);
      }
    };

    loadAuctions();
  }, []);

  const handleCategorySelect = (slug) => {
    navigate(slug ? `/marketplace?category=${slug}` : '/marketplace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      {/* ─── 1. HERO SECTION (1440x576 in Figma) ─── */}
      <section className="relative overflow-hidden border-b border-border py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left: Hero Story (762px in Figma) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-raised border border-border text-xs font-semibold uppercase tracking-wider text-accent-light">
                <Sparkles size={13} className="text-primary" />
                <span>THE WORLD IS FULL OF FINDS</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-body leading-[1.08]">
                Anything you love. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-body via-accent-light to-primary">
                  Everything to bid for.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-body-secondary max-w-xl leading-relaxed">
                From your next big idea to a one-of-a-kind find. Discover exceptional software, SaaS businesses, and developer assets. Make them yours through live real-time auctions.
              </p>

              {/* Hero CTA & Trust row */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link to="/marketplace">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2 text-base shadow-lg shadow-primary/25">
                    <span>Explore auctions</span>
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to="/#how-it-works">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    How it works
                  </Button>
                </Link>
              </div>

              <div className="pt-4 flex items-center gap-6 text-xs text-body-secondary">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-success" />
                  <span>Verified sellers</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1.5">
                  <Lock size={16} className="text-primary" />
                  <span>Protected payments</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1.5">
                  <Globe size={16} className="text-accent-light" />
                  <span>Worldwide</span>
                </div>
              </div>
            </div>

            {/* Right: Curated Find Spotlight Card (510px in Figma) */}
            <div className="lg:col-span-5">
              <div className="relative bg-surface border border-border hover:border-primary/60 rounded-xl p-5 shadow-2xl transition-all duration-300">
                <div className="relative aspect-[16/11] rounded-lg overflow-hidden bg-canvas mb-4">
                  <img
                    src="/assets/camera-kit.png"
                    alt="Curated Find"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-canvas/90 backdrop-blur-md px-3 py-1 rounded text-xs font-bold uppercase tracking-wider text-accent-light border border-border">
                      CURATED FIND / 001
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <Badge variant="active" dot>
                      Live now
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-bold text-body">
                      Creator camera & lens kit
                    </h3>
                    <p className="text-xs text-body-secondary">
                      Full-stack SaaS + AI production tool · Verified seller
                    </p>
                  </div>

                  {/* Bid metric bar */}
                  <div className="p-3 bg-raised rounded-lg border border-border flex items-center justify-between">
                    <div>
                      <span className="text-xs text-body-secondary block">Current bid</span>
                      <span className="text-xl font-black text-body">$3,850</span>
                    </div>
                    <div className="text-center">
                      <span className="text-xs text-body-secondary block">Total bids</span>
                      <span className="text-sm font-semibold text-accent-light">24 bids</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-body-secondary block">Time left</span>
                      <span className="text-sm font-mono font-bold text-accent-light">02h 14m</span>
                    </div>
                  </div>

                  <Link to="/marketplace">
                    <Button variant="primary" size="md" className="w-full justify-center gap-2 mt-2">
                      <Zap size={16} />
                      <span>Place live bid</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 2. CATEGORIES CHIPS BAR (1440x219 in Figma) ─── */}
      <section className="py-8 border-b border-border bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold tracking-tight text-body">
              Find your next obsession
            </h2>
            <Link to="/marketplace" className="text-xs font-semibold text-accent-light hover:text-white flex items-center gap-1">
              <span>View all categories</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <CategoryFilterChips onSelect={handleCategorySelect} />
        </div>
      </section>

      {/* ─── 3. FEATURED AUCTIONS GRID (1440x561 in Figma) ─── */}
      <section className="py-16 border-b border-border bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary block mb-1">
                HANDPICKED BY EXPERTS
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-body">
                Worth a closer look
              </h2>
              <p className="text-sm text-body-secondary mt-1">
                Featured auctions, chosen for what makes them different.
              </p>
            </div>
            <Link to="/marketplace">
              <Button variant="outline" size="sm" className="gap-1.5">
                <span>Browse all auctions</span>
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredAuctions.map((auction) => (
              <AuctionCard
                key={auction._id || auction.id}
                auction={auction}
                onQuickBid={(auc) => setQuickBidAuction(auc)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. ENDING SOON ("Going, going…") (1440x493 in Figma) ─── */}
      <section className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-warning block mb-1">
                FINAL CHANCE
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-body">
                Going, going…
              </h2>
              <p className="text-sm text-body-secondary mt-1">
                Last chance to make your move. These auctions end soon.
              </p>
            </div>
            <Link to="/marketplace?sort=ending-soon">
              <Button variant="outline" size="sm" className="gap-1.5">
                <span>See all ending soon</span>
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          {/* Large Side-by-Side 2-Card Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {endingSoonAuctions.map((auc) => (
              <div
                key={auc._id || auc.id}
                className="bg-surface border border-border hover:border-warning/50 rounded-xl p-6 flex flex-col md:flex-row gap-6 items-center transition-all duration-200"
              >
                <div className="w-full md:w-56 aspect-[4/3] rounded-lg overflow-hidden bg-canvas shrink-0">
                  <img
                    src={auc.images?.[0]?.url || '/assets/watch.png'}
                    alt={auc.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-3 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-body-secondary">{auc.category?.name}</span>
                    <Badge variant="ending-soon" dot dotColor="bg-warning">
                      Ending soon
                    </Badge>
                  </div>

                  <Link to={`/auctions/${auc.slug || auc._id || auc.id}`}>
                    <h3 className="text-lg font-bold text-body hover:text-primary transition-colors line-clamp-1">
                      {auc.title}
                    </h3>
                  </Link>

                  <div className="flex items-baseline justify-between pt-2 border-t border-border">
                    <div>
                      <span className="text-xs text-body-secondary block">Current bid</span>
                      <span className="text-xl font-bold text-body">
                        ${(auc.currentHighestBid || auc.startingPrice).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-body-secondary block">Time left</span>
                      <CountdownTimer targetDate={auc.endTime} />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Link to={`/auctions/${auc.slug || auc._id || auc.id}`} className="flex-1">
                      <Button variant="secondary" size="sm" className="w-full">
                        Details
                      </Button>
                    </Link>
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1 gap-1"
                      onClick={() => setQuickBidAuction(auc)}
                    >
                      <Zap size={14} />
                      <span>Quick Bid</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. MARKETPLACE STATS (1440x195 in Figma) ─── */}
      <section className="py-16 bg-surface/50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-body block tracking-tight">
                $14.2M+
              </span>
              <span className="text-xs uppercase tracking-wider font-semibold text-body-secondary">
                Volume traded
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-accent-light block tracking-tight">
                18,400+
              </span>
              <span className="text-xs uppercase tracking-wider font-semibold text-body-secondary">
                Auctions resolved
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-success block tracking-tight">
                99.4%
              </span>
              <span className="text-xs uppercase tracking-wider font-semibold text-body-secondary">
                Handover satisfaction
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-primary block tracking-tight">
                &lt; 30s
              </span>
              <span className="text-xs uppercase tracking-wider font-semibold text-body-secondary">
                Anti-sniping protection
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. HOW IT WORKS SECTION ("Four steps from find to yours") ─── */}
      <section id="how-it-works" className="py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              TRANSPARENT AUCTION WORKFLOW
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-body">
              Four steps from find to yours
            </h2>
            <p className="text-sm text-body-secondary">
              A secure, developer-first auction experience backed by atomic database operations and protected escrow handovers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="bg-surface border border-border rounded-lg p-6 space-y-3">
              <span className="text-xs font-mono font-bold text-primary block">STEP 01</span>
              <h3 className="text-base font-bold text-body">Discover & inspect</h3>
              <p className="text-xs text-body-secondary leading-relaxed">
                Explore verified SaaS applications, AI models, mobile apps, and scripts. Review live demo URLs, architecture stacks, and verified seller stats.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-surface border border-border rounded-lg p-6 space-y-3">
              <span className="text-xs font-mono font-bold text-primary block">STEP 02</span>
              <h3 className="text-base font-bold text-body">Live real-time bidding</h3>
              <p className="text-xs text-body-secondary leading-relaxed">
                Place instant bids via Socket.IO with atomic concurrency controls. Bids in the final 30 seconds automatically extend the auction by 30 seconds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-surface border border-border rounded-lg p-6 space-y-3">
              <span className="text-xs font-mono font-bold text-primary block">STEP 03</span>
              <h3 className="text-base font-bold text-body">Secure checkout</h3>
              <p className="text-xs text-body-secondary leading-relaxed">
                Winning bidders complete checkout through verified payment providers. Funds are held safely while the seller prepares the deliverable package.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-surface border border-border rounded-lg p-6 space-y-3">
              <span className="text-xs font-mono font-bold text-primary block">STEP 04</span>
              <h3 className="text-base font-bold text-body">Handover & release</h3>
              <p className="text-xs text-body-secondary leading-relaxed">
                Download private source code with signed expiring tokens, receive domain credentials, and confirm delivery before payouts are released.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. CTA BANNER ─── */}
      <section className="py-16 bg-gradient-to-b from-canvas to-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-body">
            Ready to list your software or place your first bid?
          </h2>
          <p className="text-body-secondary max-w-xl mx-auto text-sm">
            Join thousands of founders and software buyers on BidMe. Start exploring live auctions today or turn your code into revenue.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link to="/marketplace">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Explore all auctions
              </Button>
            </Link>
            <Link to="/create-listing">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Sell software
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      {/* Quick Bid Modal */}
      {quickBidAuction && (
        <QuickBidModal
          isOpen={!!quickBidAuction}
          onClose={() => setQuickBidAuction(null)}
          auction={quickBidAuction}
          onBidSuccess={(amount) => {
            // Update local state
            setFeaturedAuctions(prev => prev.map(a => 
              (a._id === quickBidAuction._id) ? { ...a, currentHighestBid: amount, totalBids: (a.totalBids || 0) + 1 } : a
            ));
          }}
        />
      )}
    </div>
  );
}
