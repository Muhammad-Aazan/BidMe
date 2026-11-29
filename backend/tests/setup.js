import { beforeAll, afterAll, vi } from 'vitest';
import mongoose from 'mongoose';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { env } from '../config/env.js';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';

  // Prevent Mongoose buffering timeout for unmocked secondary logging/notification calls in tests
  vi.spyOn(Notification, 'create').mockResolvedValue({ _id: 'notif_mock_123' });
  vi.spyOn(AuditLog, 'create').mockResolvedValue({ _id: 'audit_mock_123' });
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
