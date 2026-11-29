import { z } from 'zod';

export const placeBidSchema = z.object({
  body: z.object({
    auctionId: z.string().min(1, 'Auction ID is required'),
    amount: z.coerce.number().positive('Bid amount must be greater than 0')
  })
});
