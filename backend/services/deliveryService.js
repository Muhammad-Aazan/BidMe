import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Delivery } from '../models/Delivery.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../utils/apiError.js';
import { env } from '../config/env.js';
import { createNotification } from './notificationService.js';
import { logger } from '../config/logger.js';

export class DeliveryService {
  /**
   * Get delivery record by ID or transaction ID with permission check
   */
  static async getDelivery(identifier, userId, userRole) {
    const isObjectId = identifier.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId
      ? { $or: [{ _id: identifier }, { transaction: identifier }, { auction: identifier }] }
      : { _id: identifier };

    const delivery = await Delivery.findOne(query)
      .populate('auction', 'title slug softwareType sellingModel deliveryType')
      .populate('seller', 'name username email')
      .populate('buyer', 'name username email')
      .populate('transaction', 'amount paymentStatus paidAt');

    if (!delivery) {
      throw ApiError.notFound('Delivery record not found');
    }

    const isAuthorized =
      delivery.buyer._id.toString() === userId.toString() ||
      delivery.seller._id.toString() === userId.toString() ||
      userRole === 'admin';

    if (!isAuthorized) {
      throw ApiError.forbidden('You are not authorized to view this delivery');
    }

    // Strip internal disk storagePath before returning to API consumers
    const sanitized = delivery.toObject ? delivery.toObject() : { ...delivery };
    if (Array.isArray(sanitized.files)) {
      sanitized.files = sanitized.files.map(({ storagePath, ...safeFile }) => safeFile);
    }

    return sanitized;
  }

  /**
   * Seller fulfills delivery with files, links, or credentials
   */
  static async fulfillDelivery(deliveryId, sellerId, { files = [], downloadLinks = [], credentials = [], notes = '' }) {
    const delivery = await Delivery.findById(deliveryId).populate('transaction auction');
    if (!delivery) {
      throw ApiError.notFound('Delivery not found');
    }

    if (delivery.seller.toString() !== sellerId.toString()) {
      throw ApiError.forbidden('Only the seller can fulfill this delivery');
    }

    // Verify payment is completed first
    if (delivery.transaction.paymentStatus !== 'completed') {
      throw ApiError.badRequest('Cannot deliver software before payment is fully completed');
    }

    // Append private files
    if (files.length > 0) {
      files.forEach((file) => {
        delivery.files.push({
          fileId: uuidv4(),
          originalName: file.originalname,
          storagePath: file.path,
          fileSize: file.size,
          mimeType: file.mimetype
        });
      });
    }

    // Append download links
    if (downloadLinks.length > 0) {
      downloadLinks.forEach((link) => {
        delivery.downloadLinks.push({
          title: link.title,
          url: link.url,
          description: link.description || '',
          expiresAt: link.expiresAt ? new Date(link.expiresAt) : null
        });
      });
    }

    // Append credentials
    if (credentials.length > 0) {
      credentials.forEach((cred) => {
        delivery.credentials.push({
          service: cred.service,
          username: cred.username || '',
          secretInfo: cred.secretInfo,
          notes: cred.notes || ''
        });
      });
    }

    if (notes) {
      delivery.notes = notes;
    }

    delivery.deliveryStatus = 'delivered';
    delivery.deliveredAt = new Date();
    await delivery.save();

    // Notify buyer
    await createNotification({
      userId: delivery.buyer,
      title: 'Software Assets Delivered!',
      message: `The seller has uploaded software assets and access instructions for "${delivery.auction.title}". Please inspect and confirm receipt.`,
      type: 'delivery_update',
      relatedAuction: delivery.auction._id,
      data: { deliveryId: delivery._id }
    });

    return delivery;
  }

  /**
   * Generate an expiring secure download token for a private deliverable file
   */
  static async generateDownloadToken(deliveryId, fileId, userId, userRole) {
    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) {
      throw ApiError.notFound('Delivery not found');
    }

    const isAuthorized =
      delivery.buyer.toString() === userId.toString() ||
      delivery.seller.toString() === userId.toString() ||
      userRole === 'admin';

    if (!isAuthorized) {
      throw ApiError.forbidden('Not authorized to generate download tokens for this delivery');
    }

    const targetFile = delivery.files.find((f) => f.fileId === fileId);
    if (!targetFile) {
      throw ApiError.notFound('File not found in this delivery package');
    }

    // 15-minute expiring token
    const token = jwt.sign(
      {
        deliveryId: delivery._id.toString(),
        fileId: targetFile.fileId,
        userId: userId.toString(),
        type: 'file_download'
      },
      env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    return {
      downloadUrl: `/api/v1/deliveries/download/${token}`,
      expiresIn: '15 minutes',
      fileName: targetFile.originalName,
      fileSize: targetFile.fileSize
    };
  }

  /**
   * Verify token and retrieve secure file stream
   */
  static async getFileStreamByToken(token, ipAddress = '') {
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
      if (decoded.type !== 'file_download') {
        throw new Error();
      }
    } catch {
      throw ApiError.unauthorized('Invalid or expired download token');
    }

    const delivery = await Delivery.findById(decoded.deliveryId);
    if (!delivery) {
      throw ApiError.notFound('Delivery package not found');
    }

    const targetFile = delivery.files.find((f) => f.fileId === decoded.fileId);
    if (!targetFile) {
      throw ApiError.notFound('File not found in delivery');
    }

    if (!fs.existsSync(targetFile.storagePath)) {
      throw ApiError.notFound('Physical file missing from storage');
    }

    // Log download event
    delivery.downloadLogs.push({
      user: decoded.userId,
      fileId: targetFile.fileId,
      ipAddress,
      downloadedAt: new Date()
    });
    await delivery.save();

    return {
      filePath: targetFile.storagePath,
      fileName: targetFile.originalName,
      mimeType: targetFile.mimeType,
      fileSize: targetFile.fileSize
    };
  }

  /**
   * Buyer confirms successful delivery
   */
  static async confirmDelivery(deliveryId, buyerId, feedback = '') {
    const delivery = await Delivery.findById(deliveryId).populate('transaction auction');
    if (!delivery) {
      throw ApiError.notFound('Delivery record not found');
    }

    if (delivery.buyer.toString() !== buyerId.toString()) {
      throw ApiError.forbidden('Only the buyer can confirm delivery');
    }

    delivery.deliveryStatus = 'confirmed';
    delivery.buyerConfirmation = {
      confirmed: true,
      confirmedAt: new Date(),
      feedback: feedback || 'Delivery confirmed by buyer'
    };
    await delivery.save();

    // Update transaction payout status to eligible
    await Transaction.findByIdAndUpdate(delivery.transaction._id, {
      payoutStatus: 'processing'
    });

    // Notify seller
    await createNotification({
      userId: delivery.seller,
      title: 'Delivery Confirmed by Buyer!',
      message: `Buyer has confirmed delivery of "${delivery.auction.title}". Seller payout is being processed.`,
      type: 'delivery_update',
      relatedAuction: delivery.auction._id
    });

    return delivery;
  }

  /**
   * Delete a private deliverable file (Seller before buyer confirms, or Admin)
   */
  static async deleteDeliveryFile(deliveryId, fileId, userId, userRole) {
    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) {
      throw ApiError.notFound('Delivery not found');
    }

    const isSeller = delivery.seller.toString() === userId.toString();
    if (!isSeller && userRole !== 'admin') {
      throw ApiError.forbidden('You do not have permission to delete files from this delivery');
    }

    if (delivery.deliveryStatus === 'confirmed' && userRole !== 'admin') {
      throw ApiError.badRequest('Cannot delete files after buyer has confirmed delivery');
    }

    const fileIndex = delivery.files.findIndex((f) => f.fileId === fileId);
    if (fileIndex === -1) {
      throw ApiError.notFound('File not found in delivery');
    }

    const [removed] = delivery.files.splice(fileIndex, 1);
    if (removed.storagePath && fs.existsSync(removed.storagePath)) {
      try {
        fs.unlinkSync(removed.storagePath);
      } catch (err) {
        logger.error(`Failed to unlink file ${removed.storagePath}: ${err.message}`);
      }
    }

    await delivery.save();
    return { message: 'Deliverable file deleted successfully' };
  }

  /**
   * Get download history for a delivery (authorized parties only)
   */
  static async getDownloadHistory(deliveryId, userId, userRole) {
    const delivery = await Delivery.findById(deliveryId).populate(
      'downloadLogs.user',
      'name username email'
    );
    if (!delivery) {
      throw ApiError.notFound('Delivery not found');
    }

    const isAuthorized =
      delivery.buyer.toString() === userId.toString() ||
      delivery.seller.toString() === userId.toString() ||
      userRole === 'admin';

    if (!isAuthorized) {
      throw ApiError.forbidden('Not authorized to view download history');
    }

    return delivery.downloadLogs;
  }
}
