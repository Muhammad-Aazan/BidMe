import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  PlusCircle, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  Code, 
  Layers, 
  DollarSign, 
  Clock, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user, isSeller } = useAuth();

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    softwareType: 'saas',
    deliveryType: 'source-code',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    technologies: 'React, Node.js, TypeScript, Tailwind, MongoDB',
    description: '',
    demoUrl: '',
    startingPrice: 1000,
    reservePrice: 2000,
    buyNowPrice: 5000,
    minimumBidIncrement: 50,
    durationHours: 72,
    transferNotes: ''
  });

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.data) {
          setCategories(res.data.data);
          if (res.data.data.length > 0) {
            setFormData(prev => ({ ...prev, category: res.data.data[0]._id }));
          }
        }
      } catch (e) {
        console.warn('Failed to load categories');
      }
    };
    fetchCats();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.title.trim()) {
      setError('Please provide a listing title');
      return;
    }
    setError(null);
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError(null);
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        softwareType: formData.softwareType,
        deliveryType: formData.deliveryType,
        sourceCodeIncluded: formData.sourceCodeIncluded,
        ownershipTransfer: formData.ownershipTransfer,
        technologies: formData.technologies.split(',').map(s => s.trim()).filter(Boolean),
        description: formData.description,
        demoUrl: formData.demoUrl,
        startingPrice: Number(formData.startingPrice),
        reservePrice: Number(formData.reservePrice),
        buyNowPrice: formData.buyNowPrice ? Number(formData.buyNowPrice) : undefined,
        minimumBidIncrement: Number(formData.minimumBidIncrement),
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + formData.durationHours * 3600 * 1000).toISOString()
      };

      const res = await api.post('/auctions', payload);
      const createdAuction = res.data?.data;

      // Submit for admin review
      if (createdAuction?._id) {
        await api.post(`/auctions/${createdAuction._id}/submit-approval`);
      }

      setStep(4); // Published / submitted confirmation screen
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to publish listing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 py-12 flex-1">
        
        {/* Step Indicator Header matching Figma */}
        <div className="mb-10 text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            SELLER / ONBOARDING & LISTING
          </span>
          <h1 className="text-3xl font-black text-body">
            List Software for Auction
          </h1>
          <p className="text-sm text-body-secondary max-w-lg mx-auto">
            Put your digital product in front of global buyers. Fast approval with verified escrow protection.
          </p>

          {/* Stepper Progress */}
          <div className="flex items-center justify-center gap-3 pt-6">
            {['1. Product Info', '2. Pricing & Timing', '3. Handover & Assets', '4. Submitted'].map((title, idx) => {
              const current = idx + 1 === step;
              const completed = idx + 1 < step;
              return (
                <div key={title} className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      current
                        ? 'bg-primary text-white'
                        : completed
                        ? 'bg-success text-canvas'
                        : 'bg-raised text-body-muted'
                    }`}
                  >
                    {title}
                  </span>
                  {idx < 3 && <span className="text-body-muted">→</span>}
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Container */}
        <div className="bg-surface border border-border rounded-xl p-8 shadow-xl">
          
          {/* ─── STEP 1: PRODUCT INFO ─── */}
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-body border-b border-border pb-3">
                Step 1: Software Specification
              </h3>

              <Input
                label="Auction Title *"
                name="title"
                placeholder="e.g. AI Resume Builder SaaS with 4.8k MRR"
                value={formData.title}
                onChange={handleChange}
                helperText="Clear, descriptive title highlighting key capability or revenue."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-body-secondary mb-1.5">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full bg-surface border border-border text-body text-sm rounded-md px-3.5 py-2.5 focus:outline-none focus:border-primary"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-body-secondary mb-1.5">Software Type *</label>
                  <select
                    name="softwareType"
                    value={formData.softwareType}
                    onChange={handleChange}
                    className="w-full bg-surface border border-border text-body text-sm rounded-md px-3.5 py-2.5 focus:outline-none focus:border-primary"
                  >
                    <option value="saas">SaaS Application</option>
                    <option value="fullstack-web-app">Websites & Web Apps</option>
                    <option value="mobile-app">Mobile Applications</option>
                    <option value="ai-agent">AI Tools & AI Agents</option>
                    <option value="desktop-utility">Desktop Applications</option>
                    <option value="browser-extension">Browser Extensions</option>
                    <option value="automation-script">Scripts & Automation</option>
                    <option value="complete-business">Complete Software Business</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-body-secondary mb-1.5">Selling Model *</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { id: 'source-code', title: 'Source Code Transfer', desc: 'Transfer complete code repository & rights' },
                    { id: 'lifetime-access', title: 'Lifetime Access', desc: 'Ready-made software with commercial license' },
                    { id: 'ownership-transfer', title: 'Complete Business', desc: 'Domain, customers, codebase & assets' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, deliveryType: m.id }))}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        formData.deliveryType === m.id
                          ? 'bg-raised border-primary text-body'
                          : 'bg-surface border-border text-body-secondary hover:border-body-muted'
                      }`}
                    >
                      <strong className="text-xs font-bold block mb-1">{m.title}</strong>
                      <span className="text-[11px] text-body-muted block">{m.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Technologies & Tech Stack (comma separated)"
                name="technologies"
                placeholder="Next.js, Node.js, TypeScript, Tailwind, PostgreSQL"
                value={formData.technologies}
                onChange={handleChange}
              />

              <Input
                label="Live Demo URL (optional)"
                name="demoUrl"
                placeholder="https://demo.myapp.com"
                value={formData.demoUrl}
                onChange={handleChange}
              />

              <div>
                <label className="block text-xs font-medium text-body-secondary mb-1.5">
                  Detailed Software Description *
                </label>
                <textarea
                  name="description"
                  rows="5"
                  placeholder="Detail the architecture, features, business metrics (MRR/ARR), included APIs, and developer requirements..."
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full bg-surface border border-border text-body text-sm rounded-md p-3 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button variant="primary" size="md" onClick={handleNext} className="gap-2">
                  <span>Continue to Pricing</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* ─── STEP 2: PRICING & TIMING ─── */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-body border-b border-border pb-3">
                Step 2: Auction Pricing & Rules
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Starting Price ($ USD) *"
                  name="startingPrice"
                  type="number"
                  min="1"
                  value={formData.startingPrice}
                  onChange={handleChange}
                  helperText="Initial opening bid threshold."
                />

                <Input
                  label="Reserve Price ($ USD)"
                  name="reservePrice"
                  type="number"
                  min="1"
                  value={formData.reservePrice}
                  onChange={handleChange}
                  helperText="Minimum price you are willing to sell for."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Buy Now Price ($ USD, optional)"
                  name="buyNowPrice"
                  type="number"
                  min="1"
                  value={formData.buyNowPrice}
                  onChange={handleChange}
                  helperText="Instant purchase price that ends the auction immediately."
                />

                <Input
                  label="Minimum Bid Increment ($ USD)"
                  name="minimumBidIncrement"
                  type="number"
                  min="10"
                  value={formData.minimumBidIncrement}
                  onChange={handleChange}
                  helperText="Default: $50 minimum jump between bids."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-body-secondary mb-1.5">
                  Auction Duration
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {[24, 48, 72, 168].map((hours) => (
                    <button
                      key={hours}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, durationHours: hours }))}
                      className={`p-3 rounded-lg border text-center transition-all ${
                        formData.durationHours === hours
                          ? 'bg-raised border-primary font-bold text-body'
                          : 'bg-surface border-border text-body-secondary hover:bg-raised'
                      }`}
                    >
                      <span className="text-sm block">{hours / 24} {hours === 24 ? 'Day' : 'Days'}</span>
                      <span className="text-[10px] text-body-muted block">{hours} hours</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button variant="outline" size="md" onClick={handleBack} className="gap-2">
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button variant="primary" size="md" onClick={handleNext} className="gap-2">
                  <span>Continue to Deliverables</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* ─── STEP 3: HANDOVER & ASSETS ─── */}
          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-body border-b border-border pb-3">
                Step 3: Transfer & Deliverables Instructions
              </h3>

              <div className="space-y-4">
                <label className="flex items-center gap-3 p-4 bg-raised rounded-lg border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    name="sourceCodeIncluded"
                    checked={formData.sourceCodeIncluded}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary bg-surface border-border rounded focus:ring-primary"
                  />
                  <div>
                    <strong className="text-sm font-semibold text-body block">Source Code Repository Included</strong>
                    <span className="text-xs text-body-secondary">Full git repository with git history, dependencies, and deployment scripts.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 bg-raised rounded-lg border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    name="ownershipTransfer"
                    checked={formData.ownershipTransfer}
                    onChange={handleChange}
                    className="w-4 h-4 text-primary bg-surface border-border rounded focus:ring-primary"
                  />
                  <div>
                    <strong className="text-sm font-semibold text-body block">Complete Legal Ownership Transfer</strong>
                    <span className="text-xs text-body-secondary">Commercial rights, domain names, customer database, and copyright release.</span>
                  </div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-body-secondary mb-1.5">
                  Private Handover Instructions (Visible to Winner Only after Payment)
                </label>
                <textarea
                  name="transferNotes"
                  rows="4"
                  placeholder="Private instructions, onboarding support Slack/Discord link, or transfer checklist..."
                  value={formData.transferNotes}
                  onChange={handleChange}
                  className="w-full bg-surface border border-border text-body text-sm rounded-md p-3 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button variant="outline" size="md" onClick={handleBack} className="gap-2">
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  loading={submitting}
                  onClick={handleSubmit}
                  className="gap-2"
                >
                  <PlusCircle size={16} />
                  <span>Submit for Admin Approval</span>
                </Button>
              </div>
            </div>
          )}

          {/* ─── STEP 4: SUBMITTED CONFIRMATION (Matching Figma 5:371) ─── */}
          {step === 4 && (
            <div className="py-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-success-surface border border-success-border flex items-center justify-center mx-auto text-success">
                <CheckCircle2 size={32} />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-body">Auction Submitted for Moderation!</h3>
                <p className="text-sm text-body-secondary max-w-md mx-auto leading-relaxed">
                  Your listing has been submitted for admin verification. Once our technical review verifies the source code structure, your live auction will be activated.
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 pt-4">
                <Link to="/seller">
                  <Button variant="primary" size="md">
                    Return to Seller Studio
                  </Button>
                </Link>
                <Link to="/marketplace">
                  <Button variant="secondary" size="md">
                    Explore Marketplace
                  </Button>
                </Link>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
