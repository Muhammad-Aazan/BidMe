import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Zap, Code, ExternalLink } from 'lucide-react';
import CountdownTimer from '../common/CountdownTimer';
import Badge from '../common/Badge';
import { useAuctions } from '../../context/AuctionContext';

export default function AuctionCard({ auction, onQuickBid }) {
  const { isWatched, toggleWatchlist } = useAuctions();
  const [imgError, setImgError] = useState(false);
  const watched = isWatched(auction._id || auction.id);

  // Format currency
  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const highestBid = auction.currentHighestBid || auction.startingPrice || 0;
  const bidCount = auction.totalBids || auction.bidsCount || 0;
  const isEndingSoon = auction.status === 'active' && new Date(auction.endTime).getTime() - Date.now() < 3600000;

  // Handle fallback images
  const defaultImages = [
    '/assets/macbook.png',
    '/assets/camera-kit.png',
    '/assets/headphones.png',
    '/assets/watch.png',
    '/assets/chair.png',
    '/assets/porsche.png'
  ];
  const photoUrl = !imgError && auction.images?.[0]?.url 
    ? auction.images[0].url 
    : defaultImages[(auction.title?.length || 0) % defaultImages.length];

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(auction._id || auction.id);
  };

  const handleQuickBidClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickBid) {
      onQuickBid(auction);
    }
  };

  return (
    <div className="group bg-surface border border-border hover:border-primary/50 rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:shadow-xl hover:shadow-primary/5">
      {/* Product Photo Box */}
      <div className="relative aspect-[16/10] bg-canvas overflow-hidden">
        <Link to={`/auctions/${auction.slug || auction._id || auction.id}`}>
          <img
            src={photoUrl}
            alt={auction.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {auction.softwareType && (
            <span className="bg-canvas/80 backdrop-blur-md px-2.5 py-1 rounded text-xs font-medium text-accent-light border border-border">
              {auction.softwareType.replace(/-/g, ' ')}
            </span>
          )}
          {auction.deliveryType === 'source-code' && (
            <span className="bg-canvas/80 backdrop-blur-md p-1 rounded text-xs text-success border border-border" title="Source Code Included">
              <Code size={13} />
            </span>
          )}
        </div>

        {/* Watchlist button */}
        <button
          onClick={handleWatchlistClick}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors ${
            watched
              ? 'bg-danger text-white'
              : 'bg-canvas/60 text-body-secondary hover:text-white hover:bg-canvas/80'
          }`}
          title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Heart size={15} fill={watched ? 'currentColor' : 'none'} />
        </button>

        {/* Status indicator pill bottom left */}
        <div className="absolute bottom-3 left-3">
          {auction.status === 'active' ? (
            <Badge variant={isEndingSoon ? 'ending-soon' : 'active'} dot dotColor={isEndingSoon ? 'bg-warning' : 'bg-success'}>
              {isEndingSoon ? 'Ending soon' : 'Live bidding'}
            </Badge>
          ) : (
            <Badge variant="sold">
              {auction.status === 'sold' ? 'Sold' : auction.status}
            </Badge>
          )}
        </div>
      </div>

      {/* Auction Summary */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-body-secondary mb-1">
            <span>{auction.category?.name || 'Software'}</span>
            <span>·</span>
            <span className="flex items-center gap-1 text-success">
              <ShieldCheck size={12} />
              <span>Verified seller</span>
            </span>
          </div>

          <Link to={`/auctions/${auction.slug || auction._id || auction.id}`}>
            <h3 className="text-base font-semibold text-body group-hover:text-primary transition-colors line-clamp-1 mb-1">
              {auction.title}
            </h3>
          </Link>

          <p className="text-xs text-body-secondary line-clamp-2 mb-3">
            {auction.description || 'Verified production-ready software listing with complete ownership transfer.'}
          </p>
        </div>

        {/* Metrics Row: Price · Bids · Time remaining */}
        <div className="pt-3 border-t border-border/60">
          <div className="flex items-baseline justify-between mb-1.5">
            <div>
              <span className="text-xs text-body-secondary block">Current bid</span>
              <span className="text-lg font-bold text-body">{formatPrice(highestBid)}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-body-secondary block">Time left</span>
              <CountdownTimer targetDate={auction.endTime} compact />
            </div>
          </div>

          {/* Quick Bid action on hover */}
          <div className="mt-3 flex items-center gap-2">
            <Link
              to={`/auctions/${auction.slug || auction._id || auction.id}`}
              className="flex-1 bg-raised hover:bg-btn-secondary text-body hover:text-white text-xs font-semibold py-2 px-3 rounded text-center transition-colors border border-border"
            >
              View auction
            </Link>
            {auction.status === 'active' && onQuickBid && (
              <button
                onClick={handleQuickBidClick}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold py-2 px-3 rounded transition-colors flex items-center gap-1 shadow-sm shadow-primary/20"
              >
                <Zap size={13} />
                <span>Bid</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
