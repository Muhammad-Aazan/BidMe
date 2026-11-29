import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import AuctionCard from '../components/auction/AuctionCard';
import QuickBidModal from '../components/auction/QuickBidModal';
import CategoryFilterChips from '../components/auction/CategoryFilterChips';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import api from '../services/api';
import { 
  Search, 
  SlidersHorizontal, 
  Grid3X3, 
  List, 
  FilterX, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Inbox
} from 'lucide-react';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'ending-soon';

  const [auctions, setAuctions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedSoftwareType, setSelectedSoftwareType] = useState('');
  const [selectedDeliveryType, setSelectedDeliveryType] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [quickBidAuction, setQuickBidAuction] = useState(null);

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.data) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.warn('Failed to load categories:', err.message);
      }
    };
    fetchCats();
  }, []);

  // Fetch auctions based on query filters
  useEffect(() => {
    const fetchAuctions = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categoryParam) params.append('category', categoryParam);
        if (searchQuery) params.append('search', searchQuery);
        if (selectedSoftwareType) params.append('softwareType', selectedSoftwareType);
        if (selectedDeliveryType) params.append('deliveryType', selectedDeliveryType);
        if (priceMin) params.append('minPrice', priceMin);
        if (priceMax) params.append('maxPrice', priceMax);
        if (sortParam) params.append('sort', sortParam);

        const res = await api.get(`/auctions?${params.toString()}`);
        if (res.data?.data) {
          setAuctions(res.data.data);
        } else {
          setAuctions([]);
        }
      } catch (err) {
        console.warn('Failed to fetch marketplace auctions:', err.message);
        // Fallback demo auctions so page is never broken
        setAuctions([
          {
            _id: 'demo-1',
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
            _id: 'demo-2',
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
            _id: 'demo-3',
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
          },
          {
            _id: 'demo-4',
            title: 'ReactFlow Workflow Builder & Engine',
            slug: 'reactflow-workflow-builder',
            softwareType: 'fullstack-web-app',
            deliveryType: 'source-code',
            category: { name: 'Web Applications' },
            images: [{ url: '/assets/chair.png' }],
            currentHighestBid: 1800,
            startingPrice: 900,
            totalBids: 15,
            endTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
            status: 'active',
            description: 'Interactive node-based canvas automation tool with custom triggers, actions, and REST webhooks.'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, [categoryParam, sortParam, searchQuery, selectedSoftwareType, selectedDeliveryType, priceMin, priceMax]);

  const handleCategorySelect = (slug) => {
    if (slug) {
      searchParams.set('category', slug);
    } else {
      searchParams.delete('category');
    }
    setSearchParams(searchParams);
  };

  const handleSortChange = (e) => {
    searchParams.set('sort', e.target.value);
    setSearchParams(searchParams);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedSoftwareType('');
    setSelectedDeliveryType('');
    setPriceMin('');
    setPriceMax('');
    searchParams.delete('category');
    searchParams.delete('sort');
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Page Title & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-body">
              Explore Auctions
            </h1>
            <p className="text-sm text-body-secondary mt-1">
              Find verified SaaS, full-stack software, AI agents, and digital products open for live bidding.
            </p>
          </div>

          {/* Search Box matching Figma Field */}
          <div className="w-full md:w-80">
            <Input
              icon={Search}
              placeholder="Search anything worth bidding on"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Category Filter Chips Bar */}
        <div className="mb-8">
          <CategoryFilterChips
            selectedCategory={categoryParam}
            onSelect={handleCategorySelect}
            categories={categories}
          />
        </div>

        {/* Filter controls row */}
        <div className="bg-surface border border-border rounded-lg p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* Software Type Dropdown */}
            <select
              value={selectedSoftwareType}
              onChange={(e) => setSelectedSoftwareType(e.target.value)}
              className="bg-raised border border-border rounded-md px-3 py-2 text-body focus:outline-none focus:border-primary"
            >
              <option value="">All Software Types</option>
              <option value="saas">SaaS</option>
              <option value="fullstack-web-app">Web Apps</option>
              <option value="mobile-app">Mobile Apps</option>
              <option value="ai-agent">AI Tools & Agents</option>
              <option value="desktop-utility">Desktop Apps</option>
              <option value="browser-extension">Browser Extensions</option>
              <option value="complete-business">Complete Business</option>
            </select>

            {/* Delivery Type Dropdown */}
            <select
              value={selectedDeliveryType}
              onChange={(e) => setSelectedDeliveryType(e.target.value)}
              className="bg-raised border border-border rounded-md px-3 py-2 text-body focus:outline-none focus:border-primary"
            >
              <option value="">All Selling Models</option>
              <option value="source-code">Source Code Transfer</option>
              <option value="lifetime-access">Lifetime Access</option>
              <option value="ownership-transfer">Complete Business Transfer</option>
            </select>

            {/* Price Range inputs */}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                placeholder="Min $"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="w-20 bg-raised border border-border rounded-md px-2 py-1.5 text-body placeholder:text-body-muted text-xs focus:outline-none focus:border-primary"
              />
              <span className="text-body-secondary">-</span>
              <input
                type="number"
                placeholder="Max $"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-20 bg-raised border border-border rounded-md px-2 py-1.5 text-body placeholder:text-body-muted text-xs focus:outline-none focus:border-primary"
              />
            </div>

            {(categoryParam || searchQuery || selectedSoftwareType || selectedDeliveryType || priceMin || priceMax) && (
              <button
                onClick={handleClearFilters}
                className="flex items-center gap-1 text-danger hover:underline px-2 py-1"
              >
                <FilterX size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right: Sort and View mode */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-body-secondary">Sort:</span>
              <select
                value={sortParam}
                onChange={handleSortChange}
                className="bg-raised border border-border rounded-md px-3 py-2 text-body focus:outline-none focus:border-primary"
              >
                <option value="ending-soon">Ending soonest</option>
                <option value="newest">Newly listed</option>
                <option value="highest-bid">Highest bid</option>
                <option value="most-bids">Most bids</option>
                <option value="price-asc">Price: Low to High</option>
              </select>
            </div>

            {/* Grid vs List toggle */}
            <div className="flex items-center bg-raised border border-border rounded-md p-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-btn-secondary text-white' : 'text-body-secondary hover:text-body'}`}
                title="Grid view"
              >
                <Grid3X3 size={15} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-btn-secondary text-white' : 'text-body-secondary hover:text-body'}`}
                title="List view"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-surface border border-border rounded-lg h-80 p-4 space-y-4">
                <div className="w-full h-44 bg-raised rounded" />
                <div className="w-3/4 h-4 bg-raised rounded" />
                <div className="w-1/2 h-3 bg-raised rounded" />
              </div>
            ))}
          </div>
        ) : auctions.length === 0 ? (
          /* Empty State matching Figma "BIDME / Marketplace Empty" */
          <div className="bg-surface border border-border rounded-xl p-16 text-center space-y-4 max-w-lg mx-auto my-12">
            <div className="w-12 h-12 rounded-full bg-raised border border-border flex items-center justify-center mx-auto text-body-secondary">
              <Inbox size={24} />
            </div>
            <h3 className="text-lg font-bold text-body">No matching auctions found</h3>
            <p className="text-xs text-body-secondary leading-relaxed">
              We couldn't find any listings matching your active filters. Try adjusting your search query, clearing filters, or exploring all categories.
            </p>
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear all filters
            </Button>
          </div>
        ) : (
          /* Auctions Grid or List */
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
                : 'space-y-4'
            }
          >
            {auctions.map((auction) => (
              <AuctionCard
                key={auction._id || auction.id}
                auction={auction}
                onQuickBid={(auc) => setQuickBidAuction(auc)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      {/* Quick Bid Modal */}
      {quickBidAuction && (
        <QuickBidModal
          isOpen={!!quickBidAuction}
          onClose={() => setQuickBidAuction(null)}
          auction={quickBidAuction}
          onBidSuccess={(amount) => {
            setAuctions(prev => prev.map(a => 
              (a._id === quickBidAuction._id) ? { ...a, currentHighestBid: amount, totalBids: (a.totalBids || 0) + 1 } : a
            ));
          }}
        />
      )}
    </div>
  );
}
