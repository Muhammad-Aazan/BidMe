import React, { useState, useEffect } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import api from '../../services/api';
import { Bell, CheckCheck, Clock, Zap, Gavel, ShieldCheck, Inbox } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data?.data || []);
      } catch (e) {
        // Fallback demo notifications matching Figma
        setNotifications([
          {
            _id: 'n1',
            title: 'Outbid Alert: DevDocu Automated Doc Generator',
            message: 'Another buyer placed a bid of $2,450. Counter-bid now before auction closes!',
            type: 'outbid',
            createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
            isRead: false
          },
          {
            _id: 'n2',
            title: 'Auction Listing Approved: CryptoTrack Pro SaaS',
            message: 'Your listing passed technical moderation and is now live on the marketplace.',
            type: 'listing_approved',
            createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
            isRead: true
          },
          {
            _id: 'n3',
            title: 'Auction Won: VoiceFlow Desktop AI',
            message: 'Congratulations! You won the auction. Please proceed to checkout to access your deliverables.',
            type: 'auction_won',
            createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
            isRead: true
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifs();
  }, []);

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-3xl w-full mx-auto px-4 py-12 flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              ACTIVITY ALERTS
            </span>
            <h1 className="text-2xl font-black text-body">Notifications</h1>
          </div>

          {notifications.some(n => !n.isRead) && (
            <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} className="gap-1.5">
              <CheckCheck size={14} />
              <span>Mark all as read</span>
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          /* Empty state matching Figma 5:10218 */
          <div className="bg-surface border border-border rounded-xl p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mx-auto text-body-secondary">
              <Inbox size={24} />
            </div>
            <h3 className="text-base font-bold text-body">No notifications yet</h3>
            <p className="text-xs text-body-secondary max-w-sm mx-auto">
              You will receive real-time alerts when you are outbid, when an auction you watch is ending soon, or when payments settle.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 rounded-xl border flex items-start gap-4 transition-all ${
                  n.isRead
                    ? 'bg-surface border-border text-body-secondary'
                    : 'bg-raised border-primary/40 text-body shadow-sm'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-btn-secondary flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <Bell size={16} />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <h4 className="text-sm font-bold text-body">{n.title}</h4>
                    <span className="text-[10px] text-body-muted">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
