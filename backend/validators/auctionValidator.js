import { z } from 'zod';

export const createAuctionSchema = z.object({
  body: z.object({
    title: z.string().min(5, 'Title must be at least 5 characters').max(150),
    description: z.string().min(20, 'Description must be at least 20 characters').max(10000),
    category: z.string().min(1, 'Category ID is required'),
    technologies: z.array(z.string()).min(1, 'Please provide at least one technology/stack tag').or(z.string()),
    softwareType: z.enum([
      'saas_application',
      'web_application',
      'mobile_application',
      'ai_tool_agent',
      'desktop_application',
      'browser_extension',
      'script_automation',
      'software_business'
    ]),
    sellingModel: z.enum([
      'source_code_transfer',
      'lifetime_access',
      'complete_business'
    ]),
    deliveryType: z.enum(['instant_download', 'manual_transfer', 'service_credentials']),
    sourceCodeIncluded: z.boolean().or(z.string().transform((v) => v === 'true')).default(true),
    ownershipTransfer: z.boolean().or(z.string().transform((v) => v === 'true')).default(true),
    startingPrice: z.coerce.number().positive('Starting price must be greater than 0'),
    minimumBidIncrement: z.coerce.number().positive().default(10),
    reservePrice: z.coerce.number().min(0).default(0),
    buyNowPrice: z.coerce.number().positive().nullable().optional(),
    startTime: z.string().datetime().or(z.string().refine((val) => !isNaN(Date.parse(val)))),
    endTime: z.string().datetime().or(z.string().refine((val) => !isNaN(Date.parse(val)))),
    demoUrl: z.string().url().optional().or(z.literal('')),
    status: z.enum(['draft', 'pending_approval']).optional().default('draft')
  })
});

export const updateAuctionSchema = z.object({
  body: z.object({
    title: z.string().min(5).max(150).optional(),
    description: z.string().min(20).max(10000).optional(),
    category: z.string().optional(),
    technologies: z.array(z.string()).optional(),
    softwareType: z
      .enum([
        'saas_application',
        'web_application',
        'mobile_application',
        'ai_tool_agent',
        'desktop_application',
        'browser_extension',
        'script_automation',
        'software_business'
      ])
      .optional(),
    sellingModel: z
      .enum(['source_code_transfer', 'lifetime_access', 'complete_business'])
      .optional(),
    deliveryType: z.enum(['instant_download', 'manual_transfer', 'service_credentials']).optional(),
    sourceCodeIncluded: z.boolean().optional(),
    ownershipTransfer: z.boolean().optional(),
    startingPrice: z.coerce.number().positive().optional(),
    minimumBidIncrement: z.coerce.number().positive().optional(),
    reservePrice: z.coerce.number().min(0).optional(),
    buyNowPrice: z.coerce.number().positive().nullable().optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    demoUrl: z.string().url().optional().or(z.literal(''))
  })
});

export const categorySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(80),
    description: z.string().max(500).optional().default(''),
    isActive: z.boolean().optional().default(true),
    displayOrder: z.coerce.number().optional().default(0)
  })
});
