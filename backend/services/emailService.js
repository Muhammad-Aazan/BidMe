import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import {
  getOtpEmailTemplate,
  getPasswordResetEmailTemplate,
  getOutbidEmailTemplate,
  getAuctionWonEmailTemplate,
  getPaymentSuccessEmailTemplate,
  getListingStatusEmailTemplate
} from '../templates/email/emailTemplates.js';

let transporter = null;

const createTransporter = () => {
  if (transporter) return transporter;

  if (process.env.NODE_ENV !== 'test' && env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.SMTP_USER !== 'test_smtp_user') {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      }
    });
  } else {
    // Fallback stream / json transporter for local test/dev without failing
    transporter = {
      sendMail: async (options) => {
        logger.info(`[EMAIL MOCK/LOG] To: ${options.to} | Subject: ${options.subject}`);
        if (options.text) logger.debug(`[EMAIL BODY]: ${options.text}`);
        return { messageId: `mock-${Date.now()}` };
      }
    };
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const client = createTransporter();
    const info = await client.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      html,
      text: text || subject
    });
    logger.info(`Email sent to ${to}: ${subject} (Message ID: ${info.messageId || 'mock'})`);
    return info;
  } catch (error) {
    logger.error(`Error sending email to ${to}: ${error.message}`);
    // Don't crash caller if email fails in staging/dev
    return null;
  }
};

export const sendOtpEmail = async (email, name, otp) => {
  const html = getOtpEmailTemplate(name, otp);
  return sendEmail({
    to: email,
    subject: `Your BidMe Verification Code: ${otp}`,
    html,
    text: `Hello ${name}, your verification OTP code is: ${otp}. It will expire in 10 minutes.`
  });
};

export const sendPasswordResetEmail = async (email, name, otp) => {
  const html = getPasswordResetEmailTemplate(name, otp);
  return sendEmail({
    to: email,
    subject: `Reset Your BidMe Password: ${otp}`,
    html,
    text: `Hello ${name}, your password reset OTP code is: ${otp}. It will expire in 10 minutes.`
  });
};

export const sendOutbidNotificationEmail = async (email, name, auctionTitle, newHighestBid, auctionSlug) => {
  const url = `${env.CLIENT_URL}/auctions/${auctionSlug}`;
  const html = getOutbidEmailTemplate(name, auctionTitle, newHighestBid, url);
  return sendEmail({
    to: email,
    subject: `Outbid Alert: ${auctionTitle}`,
    html,
    text: `Hello ${name}, you were outbid on ${auctionTitle}. The new highest bid is $${newHighestBid}.`
  });
};

export const sendAuctionWonEmail = async (email, name, auctionTitle, winningBid, auctionId) => {
  const checkoutUrl = `${env.CLIENT_URL}/checkout/${auctionId}`;
  const html = getAuctionWonEmailTemplate(name, auctionTitle, winningBid, checkoutUrl);
  return sendEmail({
    to: email,
    subject: `You Won the Auction: ${auctionTitle}!`,
    html,
    text: `Congratulations ${name}! You won the auction for ${auctionTitle} at $${winningBid}. Please proceed to checkout: ${checkoutUrl}`
  });
};

export const sendPaymentSuccessEmail = async (email, name, auctionTitle, amount, transactionId) => {
  const html = getPaymentSuccessEmailTemplate(name, auctionTitle, amount, transactionId);
  return sendEmail({
    to: email,
    subject: `Payment Confirmed: ${auctionTitle}`,
    html,
    text: `Hello ${name}, your payment of $${amount} for ${auctionTitle} is confirmed. Transaction ID: ${transactionId}`
  });
};

export const sendListingStatusEmail = async (email, name, auctionTitle, status, reason = null) => {
  const html = getListingStatusEmailTemplate(name, auctionTitle, status, reason);
  return sendEmail({
    to: email,
    subject: `Auction Listing ${status.toUpperCase()}: ${auctionTitle}`,
    html,
    text: `Hello ${name}, your auction listing for ${auctionTitle} was marked as ${status}.`
  });
};
