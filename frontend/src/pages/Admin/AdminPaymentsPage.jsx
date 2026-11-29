import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import api from '../../services/api';
import { DollarSign, CheckCircle2, AlertTriangle, ArrowUpRight, Receipt, Download } from 'lucide-react';

export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTxs = async () => {
      try {
        const res = await api.get('/admin/transactions');
        setTransactions(res.data?.data || []);
      } catch (e) {
        // Fallback demo ledger matching Figma 5:194
        setTransactions([
          {
            _id: 'tx-101',
            paymentReference: 'ref_94821',
            auction: { title: 'DevDocu Automated Documentation SaaS' },
            buyer: { name: 'Elena Rostova' },
            seller: { name: 'Alex Developer' },
            amount: 2450,
            platformCommission: 245,
            sellerAmount: 2205,
            paymentStatus: 'completed',
            payoutStatus: 'pending'
          },
          {
            _id: 'tx-102',
            paymentReference: 'ref_94822',
            auction: { title: 'VoiceFlow Desktop AI Transcription' },
            buyer: { name: 'John Buyer' },
            seller: { name: 'Sarah Connor' },
            amount: 3850,
            platformCommission: 385,
            sellerAmount: 3465,
            paymentStatus: 'completed',
            payoutStatus: 'released'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchTxs();
  }, []);

  const handlePayout = async (txId, status) => {
    try {
      await api.patch(`/admin/transactions/${txId}/payout`, { payoutStatus: status });
      setTransactions(prev => prev.map(t => t._id === txId ? { ...t, payoutStatus: status } : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Payout status update failed');
    }
  };

  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  return (
    <DashboardLayout type="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-warning">
              FINANCIAL AUDITING
            </span>
            <h1 className="text-2xl font-black text-body">Ledger & Payout Settlements</h1>
            <p className="text-sm text-body-secondary">
              Review transaction status, capture platform commission, and release seller payouts.
            </p>
          </div>

          <a href="/api/v1/admin/reports/platform?format=csv" target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download size={14} />
              <span>Export CSV Ledger</span>
            </Button>
          </a>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-body-muted font-semibold">
                  <th className="py-3">Reference</th>
                  <th className="py-3">Auction</th>
                  <th className="py-3">Buyer / Seller</th>
                  <th className="py-3">Gross</th>
                  <th className="py-3">Commission (10%)</th>
                  <th className="py-3">Seller Net</th>
                  <th className="py-3">Payout</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="py-3 font-mono font-bold text-body">{tx.paymentReference}</td>
                    <td className="py-3 font-semibold text-body">{tx.auction?.title}</td>
                    <td className="py-3 text-body-secondary">
                      <span>{tx.buyer?.name}</span> → <span>{tx.seller?.name}</span>
                    </td>
                    <td className="py-3 text-body font-bold">{formatPrice(tx.amount)}</td>
                    <td className="py-3 text-success font-bold">{formatPrice(tx.platformCommission)}</td>
                    <td className="py-3 text-accent-light font-bold">{formatPrice(tx.sellerAmount)}</td>
                    <td className="py-3">
                      <Badge variant={tx.payoutStatus === 'released' ? 'verified' : 'ending-soon'}>
                        {tx.payoutStatus}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {tx.payoutStatus === 'pending' ? (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handlePayout(tx._id, 'released')}
                        >
                          Release Payout
                        </Button>
                      ) : (
                        <span className="text-body-muted">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
