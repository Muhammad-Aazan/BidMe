import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Code, CheckCircle2, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';

export default function SellerOnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleActivate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/sellers/become-seller', {
        companyName,
        website
      });
      updateUser({ role: 'seller', sellerProfile: res.data?.data?.sellerProfile });
      navigate('/seller');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to activate seller profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-xl w-full mx-auto px-4 py-16 flex-1 flex flex-col justify-center">
        <div className="bg-surface border border-border rounded-xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-raised border border-border flex items-center justify-center mx-auto text-primary">
              <Code size={28} />
            </div>
            <h1 className="text-2xl font-black text-body">Activate Seller Capabilities</h1>
            <p className="text-xs text-body-secondary max-w-sm mx-auto">
              Start auctioning your SaaS applications, developer scripts, and software businesses on BidMe.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border text-xs">
              <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
              <div>
                <strong className="text-body block">Direct Escrow Payouts</strong>
                <span className="text-body-secondary">Funds held securely and released instantly upon buyer confirmation.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border text-xs">
              <ShieldCheck size={16} className="text-primary shrink-0 mt-0.5" />
              <div>
                <strong className="text-body block">Live Real-Time Auction Engine</strong>
                <span className="text-body-secondary">Atomic concurrency, anti-sniping extensions, and global buyers.</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleActivate} className="space-y-4 pt-2">
            <Input
              label="Company or Studio Name (Optional)"
              placeholder="e.g. Acme Software Labs"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />

            <Input
              label="Website or GitHub Profile (Optional)"
              type="url"
              placeholder="https://github.com/yourhandle"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center gap-2 font-bold shadow-lg shadow-primary/20"
            >
              <span>Activate Seller Studio</span>
              <ArrowRight size={16} />
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
