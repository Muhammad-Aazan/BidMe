export const FALLBACK_CATEGORIES = [
  {
    _id: '60d0fe4f5311236168a109a1',
    name: 'SaaS Applications',
    slug: 'saas-applications',
    description: 'Complete multi-tenant cloud-hosted software businesses and subscriptions.',
    displayOrder: 1,
    image: { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  },
  {
    _id: '60d0fe4f5311236168a109a2',
    name: 'AI Tools & AI Agents',
    slug: 'ai-tools-agents',
    description: 'Autonomous AI agents, prompt wrappers, and machine learning software.',
    displayOrder: 2,
    image: { url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  },
  {
    _id: '60d0fe4f5311236168a109a3',
    name: 'Mobile Apps (iOS & Android)',
    slug: 'mobile-apps',
    description: 'Native and cross-platform production mobile application repositories.',
    displayOrder: 3,
    image: { url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  },
  {
    _id: '60d0fe4f5311236168a109a4',
    name: 'Web Apps & Portals',
    slug: 'web-apps-portals',
    description: 'Full-stack client portals, internal dashboards, and marketplace tools.',
    displayOrder: 4,
    image: { url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  },
  {
    _id: '60d0fe4f5311236168a109a5',
    name: 'APIs & Developer SDKs',
    slug: 'apis-developer-sdks',
    description: 'High-performance backend microservices, developer SDKs, and toolchains.',
    displayOrder: 5,
    image: { url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  },
  {
    _id: '60d0fe4f5311236168a109a6',
    name: 'Desktop & System Utilities',
    slug: 'desktop-system-utilities',
    description: 'Cross-platform native desktop utilities, system tools, and background services.',
    displayOrder: 6,
    image: { url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80' },
    isActive: true
  }
];

export const FALLBACK_AUCTIONS = [
  {
    _id: '60d0fe4f5311236168a109c1',
    title: 'DevDocu SaaS Platform',
    slug: 'devdocu-saas-platform',
    description: 'Complete documentation generation SaaS with markdown sync, real-time collaboration, and custom domains. Includes Stripe subscriptions and multi-tenant database architecture.',
    category: {
      _id: '60d0fe4f5311236168a109a1',
      name: 'SaaS Applications',
      slug: 'saas-applications'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Stripe', 'Docker'],
    softwareType: 'saas',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'github_repository',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 1500,
    currentHighestBid: 2000,
    minimumBidIncrement: 50,
    reservePrice: 1800,
    buyNowPrice: 2500,
    startTime: new Date(Date.now() - 3600000 * 24),
    endTime: new Date(Date.now() + 3600000 * 48),
    demoUrl: 'https://demo-devdocu.example.com',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: true,
    bidCount: 7,
    viewsCount: 342
  },
  {
    _id: '60d0fe4f5311236168a109c2',
    title: 'VoiceFlow Desktop AI',
    slug: 'voiceflow-desktop-ai',
    description: 'Cross-platform Electron desktop app converting real-time microphone stream into clean text summaries and structured action items via local and cloud LLMs.',
    category: {
      _id: '60d0fe4f5311236168a109a2',
      name: 'AI Tools & AI Agents',
      slug: 'ai-tools-agents'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['Electron', 'React', 'Whisper API', 'Node.js', 'WebAudio API'],
    softwareType: 'desktop',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'github_repository',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 800,
    currentHighestBid: 1200,
    minimumBidIncrement: 50,
    reservePrice: 1000,
    buyNowPrice: 1500,
    startTime: new Date(Date.now() - 3600000 * 12),
    endTime: new Date(Date.now() + 3600000 * 36),
    demoUrl: 'https://voiceflow-preview.example.com',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: true,
    bidCount: 5,
    viewsCount: 289
  },
  {
    _id: '60d0fe4f5311236168a109c3',
    title: 'CryptoVault Hardware Wallet UI',
    slug: 'cryptovault-hardware-wallet-ui',
    description: 'Ultra-secure React Native crypto wallet app with biometric authentication, Ledger & Trezor hardware wallet USB/Bluetooth bridge, and multi-chain support (EVM, Solana, Bitcoin).',
    category: {
      _id: '60d0fe4f5311236168a109a3',
      name: 'Mobile Apps (iOS & Android)',
      slug: 'mobile-apps'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['React Native', 'Expo', 'Ethers.js', 'Web3.js', 'Native BLE'],
    softwareType: 'mobile',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'github_repository',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 3500,
    currentHighestBid: 4500,
    minimumBidIncrement: 100,
    reservePrice: 4000,
    buyNowPrice: 5000,
    startTime: new Date(Date.now() - 3600000 * 48),
    endTime: new Date(Date.now() + 3600000 * 72),
    demoUrl: 'https://testflight.apple.com/join/cryptovault',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: true,
    bidCount: 12,
    viewsCount: 512
  },
  {
    _id: '60d0fe4f5311236168a109c4',
    title: 'CyberGuard Endpoint EDR',
    slug: 'cyberguard-endpoint-edr',
    description: 'Enterprise endpoint detection and response system written in Go & Rust. Detects process injection, unauthorized privilege escalation, and lateral movement in real-time.',
    category: {
      _id: '60d0fe4f5311236168a109a5',
      name: 'APIs & Developer SDKs',
      slug: 'apis-developer-sdks'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['Go', 'Rust', 'eBPF', 'Kafka', 'ClickHouse', 'React Admin'],
    softwareType: 'api',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'github_repository',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 6000,
    currentHighestBid: 8000,
    minimumBidIncrement: 200,
    reservePrice: 7500,
    buyNowPrice: 9500,
    startTime: new Date(Date.now() - 3600000 * 18),
    endTime: new Date(Date.now() + 3600000 * 60),
    demoUrl: 'https://demo-edr.cyberguard.example.com',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: false,
    bidCount: 8,
    viewsCount: 420
  },
  {
    _id: '60d0fe4f5311236168a109c5',
    title: 'FinPulse Algorithmic Engine',
    slug: 'finpulse-algorithmic-engine',
    description: 'C++ & Python high-frequency quantitative market data processing pipeline. Analyzes L2 order books across crypto and equities exchanges with sub-millisecond execution signals.',
    category: {
      _id: '60d0fe4f5311236168a109a5',
      name: 'APIs & Developer SDKs',
      slug: 'apis-developer-sdks'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['C++20', 'Python 3.12', 'ZeroMQ', 'TimescaleDB', 'Grafana'],
    softwareType: 'api',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'direct_download',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 2500,
    currentHighestBid: 3200,
    minimumBidIncrement: 100,
    reservePrice: 3000,
    buyNowPrice: 4000,
    startTime: new Date(Date.now() - 3600000 * 6),
    endTime: new Date(Date.now() + 3600000 * 24),
    demoUrl: 'https://finpulse.example.com',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: false,
    bidCount: 4,
    viewsCount: 195
  },
  {
    _id: '60d0fe4f5311236168a109c6',
    title: 'AeroDrone Flight Controller',
    slug: 'aerodrone-flight-controller',
    description: 'Autonomous multi-rotor waypoint navigation firmware and ground control station telemetry app. Implements obstacle avoidance algorithms and fail-safe return-to-home protocols.',
    category: {
      _id: '60d0fe4f5311236168a109a6',
      name: 'Desktop & System Utilities',
      slug: 'desktop-system-utilities'
    },
    seller: {
      _id: '60d0fe4f5311236168a109b1',
      username: 'techventures',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      isVerified: true
    },
    technologies: ['Embedded C', 'FreeRTOS', 'Flutter', 'MAVLink', 'OpenCV'],
    softwareType: 'desktop',
    sellingModel: 'exclusive_ownership',
    deliveryType: 'github_repository',
    sourceCodeIncluded: true,
    ownershipTransfer: true,
    startingPrice: 1200,
    currentHighestBid: 1800,
    minimumBidIncrement: 50,
    reservePrice: 1500,
    buyNowPrice: 2200,
    startTime: new Date(Date.now() - 3600000 * 30),
    endTime: new Date(Date.now() + 3600000 * 42),
    demoUrl: 'https://aerodrone.example.com',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80',
        isPrimary: true
      }
    ],
    status: 'active',
    featured: true,
    bidCount: 9,
    viewsCount: 380
  }
];
