export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'BidMe — Global Software Auction Marketplace API',
    version: '1.0.0',
    description:
      'Production-grade RESTful API for BidMe: a software auction marketplace where developers, startups, and software companies can list their digital products, host live real-time auctions, receive bids, verify payments, and safely transfer source code and ownership.',
    contact: {
      name: 'BidMe Engineering Team',
      email: 'support@bidme.com'
    }
  },
  servers: [
    {
      url: '/api/v1',
      description: 'API v1'
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Provide your JWT access token in the Authorization header'
      }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Error message description' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        }
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '60d0fe4f5311236168a109ca' },
          name: { type: 'string', example: 'Alex Developer' },
          username: { type: 'string', example: 'alexdev' },
          email: { type: 'string', example: 'alex@example.com' },
          role: { type: 'string', enum: ['buyer', 'seller', 'admin'], example: 'seller' },
          isVerified: { type: 'boolean', example: true },
          isSuspended: { type: 'boolean', example: false },
          country: { type: 'string', example: 'United States' },
          avatar: {
            type: 'object',
            properties: {
              url: { type: 'string' },
              publicId: { type: 'string' }
            }
          },
          rating: {
            type: 'object',
            properties: {
              average: { type: 'number', example: 4.9 },
              count: { type: 'number', example: 15 }
            }
          },
          totalSales: { type: 'number', example: 12 }
        }
      },
      Auction: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '60d0fe4f5311236168a109cb' },
          title: { type: 'string', example: 'AI Resume Builder SaaS with 5k MRR' },
          slug: { type: 'string', example: 'ai-resume-builder-saas-with-5k-mrr' },
          description: { type: 'string', example: 'Fully automated AI resume generation tool with Next.js, Stripe, and OpenAI integration.' },
          softwareType: {
            type: 'string',
            enum: [
              'saas_application',
              'web_application',
              'mobile_application',
              'ai_tool_agent',
              'desktop_application',
              'browser_extension',
              'script_automation',
              'software_business'
            ],
            example: 'saas_application'
          },
          sellingModel: {
            type: 'string',
            enum: ['source_code_transfer', 'lifetime_access', 'complete_business'],
            example: 'source_code_transfer'
          },
          deliveryType: {
            type: 'string',
            enum: ['instant_download', 'manual_transfer', 'service_credentials'],
            example: 'manual_transfer'
          },
          startingPrice: { type: 'number', example: 1500 },
          currentHighestBid: { type: 'number', example: 2200 },
          minimumBidIncrement: { type: 'number', example: 50 },
          reservePrice: { type: 'number', example: 2000 },
          buyNowPrice: { type: 'number', example: 5000 },
          startTime: { type: 'string', format: 'date-time' },
          endTime: { type: 'string', format: 'date-time' },
          status: {
            type: 'string',
            enum: ['draft', 'pending_approval', 'approved', 'active', 'ended', 'sold', 'unsold', 'cancelled'],
            example: 'active'
          },
          totalBids: { type: 'number', example: 14 },
          featured: { type: 'boolean', example: true }
        }
      },
      Bid: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          auction: { type: 'string' },
          bidder: { $ref: '#/components/schemas/User' },
          amount: { type: 'number', example: 2200 },
          timestamp: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['active', 'outbid', 'winning', 'won', 'rejected'], example: 'winning' }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'username', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Alex Developer' },
                  username: { type: 'string', example: 'alexdev' },
                  email: { type: 'string', example: 'alex@example.com' },
                  password: { type: 'string', example: 'SecretP@ss123' },
                  role: { type: 'string', enum: ['buyer', 'seller'], example: 'seller' },
                  country: { type: 'string', example: 'United States' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User registered successfully. Verification OTP dispatched via email.' },
          400: { $ref: '#/components/schemas/ErrorResponse' },
          409: { description: 'Email or username already in use.' }
        }
      }
    },
    '/auth/verify-otp': {
      post: {
        tags: ['Authentication'],
        summary: 'Verify email with OTP code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'otp'],
                properties: {
                  email: { type: 'string', example: 'alex@example.com' },
                  otp: { type: 'string', example: '492816' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Email verified. Returns user and JWT tokens.' },
          400: { description: 'Invalid or expired OTP.' }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate with email/username and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['emailOrUsername', 'password'],
                properties: {
                  emailOrUsername: { type: 'string', example: 'alex@example.com' },
                  password: { type: 'string', example: 'SecretP@ss123' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Logged in successfully. Returns JWT access & refresh tokens.' },
          401: { description: 'Invalid credentials.' },
          403: { description: 'Account suspended.' }
        }
      }
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current authenticated user profile',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Current user profile.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/auctions': {
      get: {
        tags: ['Auctions'],
        summary: 'Query software auctions with search, filters, and pagination',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Text search keyword' },
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Category ID' },
          { name: 'softwareType', in: 'query', schema: { type: 'string' } },
          { name: 'sellingModel', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['ending_soonest', 'newest', 'price_asc', 'price_desc', 'most_bids'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } }
        ],
        responses: {
          200: { description: 'List of paginated auctions.' }
        }
      },
      post: {
        tags: ['Auctions'],
        summary: 'Create a new auction listing (Multipart/form-data with images/video)',
        security: [{ BearerAuth: [] }],
        responses: {
          201: { description: 'Auction created successfully.' },
          403: { description: 'Seller verification required.' }
        }
      }
    },
    '/auctions/{idOrSlug}': {
      get: {
        tags: ['Auctions'],
        summary: 'Get auction details by ID or Slug with recent bids',
        parameters: [
          { name: 'idOrSlug', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Auction details.' },
          404: { description: 'Auction not found.' }
        }
      }
    },
    '/bids': {
      post: {
        tags: ['Bidding'],
        summary: 'Place a bid on an active auction (Concurrency and anti-sniping protected)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['auctionId', 'amount'],
                properties: {
                  auctionId: { type: 'string' },
                  amount: { type: 'number', example: 2500 }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Bid placed successfully. Broadcasted to live room.' },
          400: { description: 'Bid too low, auction inactive, or seller bid on own listing.' },
          409: { description: 'Simultaneous bid conflict, retry.' }
        }
      }
    },
    '/bids/auction/{auctionId}': {
      get: {
        tags: ['Bidding'],
        summary: 'Get bid history for an auction',
        parameters: [
          { name: 'auctionId', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Bid history.' }
        }
      }
    },
    '/payments/create-checkout-session': {
      post: {
        tags: ['Payments'],
        summary: 'Create a checkout session for winning bidder or buy-now purchase',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['auctionId'],
                properties: {
                  auctionId: { type: 'string' },
                  returnUrl: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Checkout session created.' }
        }
      }
    },
    '/payments/verify': {
      post: {
        tags: ['Payments'],
        summary: 'Verify payment with provider and finalize transaction',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['paymentReference'],
                properties: {
                  paymentReference: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Payment verified and transaction recorded.' }
        }
      }
    },
    '/deliveries/{id}': {
      get: {
        tags: ['Deliveries'],
        summary: 'Get delivery details, private files, and instructions',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Delivery package details.' }
        }
      }
    },
    '/deliveries/download/{token}': {
      get: {
        tags: ['Deliveries'],
        summary: 'Download private source code / software deliverable with signed expiring token',
        parameters: [
          { name: 'token', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'File binary stream.' },
          401: { description: 'Invalid or expired token.' }
        }
      }
    },
    '/admin/dashboard-stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get platform high-level metrics and GMV financial statistics',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Dashboard stats.' },
          403: { description: 'Admin access required.' }
        }
      }
    }
  }
};
