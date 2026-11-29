import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { connectDB, disconnectDB } from '../config/db.js';
import {
  User,
  Category,
  Auction,
  Bid,
  Transaction,
  Delivery,
  Notification,
  Report,
  Review,
  Conversation,
  Message,
  Watchlist,
  AuditLog
} from '../models/index.js';

const seedData = async () => {
  try {
    logger.info('Starting BidMe database seed process...');
    await connectDB();

    // Clean up existing data for fresh seed
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Auction.deleteMany({}),
      Bid.deleteMany({}),
      Transaction.deleteMany({}),
      Delivery.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
      Review.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Watchlist.deleteMany({}),
      AuditLog.deleteMany({})
    ]);

    logger.info('Cleared existing collections.');

    // 1. Seed Categories
    const categoriesData = [
      {
        name: 'SaaS Applications',
        slug: 'saas-applications',
        description: 'Complete multi-tenant cloud-hosted software businesses and subscriptions.',
        displayOrder: 1,
        image: { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'AI Tools & AI Agents',
        slug: 'ai-tools-agents',
        description: 'Autonomous AI agents, prompt wrappers, and machine learning software.',
        displayOrder: 2,
        image: { url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Web Applications',
        slug: 'web-applications',
        description: 'Full-stack web applications, portals, and marketplace platforms.',
        displayOrder: 3,
        image: { url: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Mobile Applications',
        slug: 'mobile-applications',
        description: 'iOS, Android, React Native, and Flutter mobile applications.',
        displayOrder: 4,
        image: { url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Desktop Applications',
        slug: 'desktop-applications',
        description: 'Cross-platform desktop utilities and native desktop software tools.',
        displayOrder: 5,
        image: { url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Browser Extensions',
        slug: 'browser-extensions',
        description: 'Chrome, Firefox, Safari browser extensions with active userbases.',
        displayOrder: 6,
        image: { url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Scripts & Automation',
        slug: 'scripts-automation',
        description: 'Data scraping, workflow automation scripts, and developer bots.',
        displayOrder: 7,
        image: { url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' }
      },
      {
        name: 'Complete Software Businesses',
        slug: 'complete-software-businesses',
        description: 'Profitable turnkey digital businesses with customers, domain, and revenue.',
        displayOrder: 8,
        image: { url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80' }
      }
    ];

    const categories = await Category.insertMany(categoriesData);
    logger.info(`Seeded ${categories.length} categories.`);

    // 2. Seed Users
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const adminPasswordHash = await bcrypt.hash('AdminPassword123!', 10);

    const adminUser = await User.create({
      name: 'BidMe Super Admin',
      username: 'admin',
      email: 'admin@bidme.com',
      password: adminPasswordHash,
      role: 'admin',
      isVerified: true,
      country: 'United States',
      avatar: { url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80' }
    });

    const sellerAlex = await User.create({
      name: 'Alex Rivera',
      username: 'alexdev',
      email: 'alex@example.com',
      password: passwordHash,
      role: 'seller',
      isVerified: true,
      country: 'Canada',
      bio: 'Full-stack SaaS founder & senior TypeScript architect with 4 successful exits.',
      avatar: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80' },
      sellerProfile: {
        companyName: 'Rivera Software Labs',
        website: 'https://riveralabs.dev',
        bio: 'Building and monetizing micro-SaaS products.',
        githubUrl: 'https://github.com/riveralabs',
        isApproved: true
      },
      rating: { average: 4.9, count: 18 },
      totalSales: 12
    });

    const sellerSarah = await User.create({
      name: 'Sarah Chen',
      username: 'sarahcode',
      email: 'sarah@example.com',
      password: passwordHash,
      role: 'seller',
      isVerified: true,
      country: 'Singapore',
      bio: 'AI researcher and creator of autonomous agents and productivity tools.',
      avatar: { url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80' },
      sellerProfile: {
        companyName: 'NeuralStack AI',
        website: 'https://neuralstack.ai',
        bio: 'Applied AI pipelines and automated workflows.',
        githubUrl: 'https://github.com/neuralstack',
        isApproved: true
      },
      rating: { average: 5.0, count: 8 },
      totalSales: 5
    });

    const buyerJohn = await User.create({
      name: 'John Miller',
      username: 'johnbuyer',
      email: 'john@example.com',
      password: passwordHash,
      role: 'buyer',
      isVerified: true,
      country: 'United Kingdom',
      bio: 'Digital software investor acquiring SaaS & web utilities.',
      avatar: { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80' }
    });

    const buyerElena = await User.create({
      name: 'Elena Rostova',
      username: 'elenainvest',
      email: 'elena@example.com',
      password: passwordHash,
      role: 'buyer',
      isVerified: true,
      country: 'Germany',
      bio: 'Angel investor looking for profitable software businesses.',
      avatar: { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80' }
    });

    logger.info('Seeded users (admin, sellers, buyers).');

    // 3. Seed Sample Auctions across all 3 selling models
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;

    const saasCategory = categories.find((c) => c.slug === 'saas-applications') || categories[0];
    const aiCategory = categories.find((c) => c.slug === 'ai-tools-agents') || categories[1];
    const bizCategory = categories.find((c) => c.slug === 'complete-software-businesses') || categories[7];

    // Model 1: Source Code & Ownership Transfer
    const auction1 = await Auction.create({
      seller: sellerAlex._id,
      title: 'DevDocu: Automated API Documentation Generator (Next.js 15, Rust CLI)',
      slug: 'devdocu-automated-api-documentation-generator',
      description:
        'DevDocu is a production-ready developer platform that parses OpenAPI/Swagger specifications, Rust crates, and TypeScript repositories to automatically build lightning-fast interactive documentation portals. Includes custom domain support, dark mode, code snippet execution sandbox, and GitHub Actions sync.',
      category: saasCategory._id,
      technologies: ['Next.js', 'React', 'TypeScript', 'TailwindCSS', 'Rust', 'MongoDB', 'Redis', 'Docker'],
      softwareType: 'saas_application',
      sellingModel: 'source_code_transfer',
      deliveryType: 'instant_download',
      sourceCodeIncluded: true,
      ownershipTransfer: true,
      startingPrice: 2000,
      currentHighestBid: 2800,
      minimumBidIncrement: 100,
      reservePrice: 2500,
      buyNowPrice: 7500,
      startTime: new Date(now.getTime() - 2 * oneDay),
      endTime: new Date(now.getTime() + 3 * oneDay), // 3 days remaining
      status: 'active',
      totalBids: 5,
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
          isPrimary: true
        },
        {
          url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
          isPrimary: false
        }
      ],
      demoUrl: 'https://devdocu-demo.bidme.com'
    });

    // Model 2: Ready-Made Software with Lifetime Access
    const auction2 = await Auction.create({
      seller: sellerSarah._id,
      title: 'VoiceFlow AI: Desktop Video Subtitle & Speech Translation Suite',
      slug: 'voiceflow-ai-desktop-video-subtitle-translation-suite',
      description:
        'Electron and Python powered desktop software providing offline, high-precision voice transcription, speaker diarization, and multilingual subtitle translation powered by Whisper and local LLM quantization. Sold with lifetime developer & commercial redistribution access.',
      category: aiCategory._id,
      technologies: ['Electron', 'Python', 'PyTorch', 'Whisper', 'React', 'TailwindCSS', 'FFmpeg'],
      softwareType: 'desktop_application',
      sellingModel: 'lifetime_access',
      deliveryType: 'instant_download',
      sourceCodeIncluded: true,
      ownershipTransfer: false,
      startingPrice: 800,
      currentHighestBid: 1250,
      minimumBidIncrement: 50,
      reservePrice: 1000,
      buyNowPrice: 3000,
      startTime: new Date(now.getTime() - oneDay),
      endTime: new Date(now.getTime() + 18 * 60 * 60 * 1000), // ending in 18 hours (ending soon!)
      status: 'active',
      totalBids: 4,
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
          isPrimary: true
        }
      ],
      demoUrl: 'https://voiceflow-demo.bidme.com'
    });

    // Model 3: Complete SaaS Business with Domain, Customers, and Assets
    const auction3 = await Auction.create({
      seller: sellerAlex._id,
      title: 'MailPulse: Transactional Email Analytics Micro-SaaS ($4,200 MRR)',
      slug: 'mailpulse-transactional-email-analytics-micro-saas',
      description:
        'Turnkey B2B SaaS monitoring deliverability and spam metrics for transactional emails sent via SendGrid, Mailgun, and Postmark. Currently generates $4,200 recurring monthly revenue with 120+ active paying subscribers. Includes registered domain (mailpulse.io), Stripe billing account, customer mailing list, and complete source code.',
      category: bizCategory._id,
      technologies: ['Node.js', 'Express', 'React', 'PostgreSQL', 'Stripe', 'Docker', 'AWS'],
      softwareType: 'software_business',
      sellingModel: 'complete_business',
      deliveryType: 'service_credentials',
      sourceCodeIncluded: true,
      ownershipTransfer: true,
      startingPrice: 15000,
      currentHighestBid: 24000,
      minimumBidIncrement: 500,
      reservePrice: 20000,
      buyNowPrice: 50000,
      startTime: new Date(now.getTime() - 4 * oneDay),
      endTime: new Date(now.getTime() + 5 * oneDay),
      status: 'active',
      totalBids: 6,
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
          isPrimary: true
        }
      ],
      demoUrl: 'https://mailpulse.io'
    });

    logger.info('Seeded active sample auctions across 3 selling models.');

    // 4. Seed Bids for Auction 1
    await Bid.create([
      {
        auction: auction1._id,
        bidder: buyerJohn._id,
        amount: 2200,
        status: 'outbid',
        timestamp: new Date(now.getTime() - 36 * 60 * 60 * 1000)
      },
      {
        auction: auction1._id,
        bidder: buyerElena._id,
        amount: 2500,
        status: 'outbid',
        timestamp: new Date(now.getTime() - 20 * 60 * 60 * 1000)
      },
      {
        auction: auction1._id,
        bidder: buyerJohn._id,
        amount: 2800,
        status: 'winning',
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000)
      }
    ]);

    // 5. Seed Bids for Auction 2
    await Bid.create([
      {
        auction: auction2._id,
        bidder: buyerElena._id,
        amount: 900,
        status: 'outbid',
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000)
      },
      {
        auction: auction2._id,
        bidder: buyerJohn._id,
        amount: 1100,
        status: 'outbid',
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000)
      },
      {
        auction: auction2._id,
        bidder: buyerElena._id,
        amount: 1250,
        status: 'winning',
        timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000)
      }
    ]);

    logger.info('Seeded bid history for live auctions.');

    logger.info('===========================================================');
    logger.info(' BIDME SEEDING COMPLETE!');
    logger.info(' Default Credentials for Testing:');
    logger.info('   Admin:  admin@bidme.com    / AdminPassword123!');
    logger.info('   Seller: alex@bidme.com     / Password123!');
    logger.info('   Seller: sarah@bidme.com    / Password123!');
    logger.info('   Buyer:  john@bidme.com     / Password123!');
    logger.info('   Buyer:  elena@bidme.com    / Password123!');
    logger.info('===========================================================');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error(`Seed script failed: ${error.message}\n${error.stack}`);
    await disconnectDB();
    process.exit(1);
  }
};

seedData();
