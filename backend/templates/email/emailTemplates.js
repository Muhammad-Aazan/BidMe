/**
 * Reusable HTML Email Templates for BidMe
 */

const baseEmailWrapper = (content, previewText = 'BidMe - Global Software Auction Marketplace') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BidMe</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0f172a; margin: 0; padding: 0; color: #e2e8f0; }
    .container { max-width: 600px; margin: 30px auto; background-color: #1e293b; border-radius: 12px; overflow: hidden; border: 1px solid #334155; }
    .header { background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 32px 24px; text-align: center; }
    .header h1 { margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; color: #e0e7ff; font-size: 14px; }
    .content { padding: 32px 28px; }
    .otp-box { background: #0f172a; border: 2px dashed #6366f1; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0; }
    .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #38bdf8; margin: 0; }
    .button { display: inline-block; background: #3b82f6; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 20px 0; }
    .footer { background-color: #0f172a; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #334155; }
    .info-card { background-color: #0f172a; border-radius: 8px; padding: 16px; margin: 16px 0; border: 1px solid #334155; }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${previewText}
  </div>
  <div class="container">
    <div class="header">
      <h1>BidMe</h1>
      <p>Global Software Auction Marketplace</p>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} BidMe Inc. All rights reserved.</p>
      <p>Secure global software auctions &bull; Source code &bull; Lifetime access &bull; Digital businesses</p>
    </div>
  </div>
</body>
</html>
`;

export const getOtpEmailTemplate = (name, otp, minutes = 10) => {
  const content = `
    <h2 style="color: #ffffff; margin-top: 0;">Verify Your Email</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Thank you for registering on BidMe! Please use the following One-Time Password (OTP) to verify your account:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
    </div>
    <p style="color: #94a3b8; font-size: 13px;">This code will expire in <strong>${minutes} minutes</strong>. If you did not create an account on BidMe, you can safely ignore this email.</p>
  `;
  return baseEmailWrapper(content, `Your BidMe verification code is ${otp}`);
};

export const getPasswordResetEmailTemplate = (name, otp, minutes = 10) => {
  const content = `
    <h2 style="color: #ffffff; margin-top: 0;">Password Reset Request</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>We received a request to reset your password for your BidMe account. Use the code below to set a new password:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
    </div>
    <p style="color: #94a3b8; font-size: 13px;">This code is valid for <strong>${minutes} minutes</strong>. If you did not request a password reset, please secure your account immediately.</p>
  `;
  return baseEmailWrapper(content, `Your BidMe password reset code is ${otp}`);
};

export const getOutbidEmailTemplate = (name, auctionTitle, newHighestBid, auctionUrl) => {
  const content = `
    <h2 style="color: #f87171; margin-top: 0;">You've Been Outbid!</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Another buyer has placed a higher bid on <strong>${auctionTitle}</strong>.</p>
    <div class="info-card">
      <p style="margin: 0; color: #94a3b8;">New Highest Bid:</p>
      <p style="margin: 4px 0 0; font-size: 24px; font-weight: 700; color: #38bdf8;">$${newHighestBid.toLocaleString()}</p>
    </div>
    <p>Don't lose out on acquiring this software. Jump back in before the auction concludes!</p>
    <div style="text-align: center;">
      <a href="${auctionUrl}" class="button">Place a Higher Bid</a>
    </div>
  `;
  return baseEmailWrapper(content, `Outbid alert: ${auctionTitle} is now at $${newHighestBid}`);
};

export const getAuctionWonEmailTemplate = (name, auctionTitle, finalBid, checkoutUrl) => {
  const content = `
    <h2 style="color: #34d399; margin-top: 0;">Congratulations! You Won the Auction!</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>You emerged as the winning bidder for <strong>${auctionTitle}</strong>!</p>
    <div class="info-card">
      <p style="margin: 0; color: #94a3b8;">Winning Bid Amount:</p>
      <p style="margin: 4px 0 0; font-size: 28px; font-weight: 800; color: #34d399;">$${finalBid.toLocaleString()}</p>
    </div>
    <p>Please proceed to complete the secure payment to initiate software delivery and ownership transfer:</p>
    <div style="text-align: center;">
      <a href="${checkoutUrl}" class="button" style="background: #10b981;">Complete Payment Now</a>
    </div>
  `;
  return baseEmailWrapper(content, `You won the auction for ${auctionTitle}!`);
};

export const getPaymentSuccessEmailTemplate = (name, auctionTitle, amount, transactionId) => {
  const content = `
    <h2 style="color: #34d399; margin-top: 0;">Payment Confirmed!</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Your payment for <strong>${auctionTitle}</strong> was successfully processed.</p>
    <div class="info-card">
      <p style="margin: 0; color: #94a3b8;">Amount Paid: <strong style="color: #ffffff;">$${amount.toLocaleString()}</strong></p>
      <p style="margin: 6px 0 0; color: #94a3b8;">Transaction ID: <span style="font-family: monospace; color: #93c5fd;">${transactionId}</span></p>
    </div>
    <p>The seller has been notified to provide software source code, access credentials, and delivery assets.</p>
  `;
  return baseEmailWrapper(content, `Payment confirmed for ${auctionTitle}`);
};

export const getListingStatusEmailTemplate = (name, auctionTitle, status, reason = null) => {
  const isApproved = status === 'approved' || status === 'active';
  const content = `
    <h2 style="color: ${isApproved ? '#34d399' : '#f87171'}; margin-top: 0;">
      Listing ${isApproved ? 'Approved!' : 'Update'}
    </h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Your software listing for <strong>${auctionTitle}</strong> has been <strong>${status.toUpperCase()}</strong> by the BidMe moderation team.</p>
    ${reason ? `<div class="info-card"><p style="margin: 0; color: #94a3b8;">Feedback from Admin:</p><p style="margin: 6px 0 0; color: #ffffff;">${reason}</p></div>` : ''}
    <p>${isApproved ? 'Your auction is now scheduled or live on the BidMe marketplace.' : 'You can review the feedback, update your listing, and resubmit for approval.'}</p>
  `;
  return baseEmailWrapper(content, `Listing ${status}: ${auctionTitle}`);
};
