import app from '../backend/app.js';
import { connectDB } from '../backend/config/db.js';
import mongoose from 'mongoose';

// Lazy database connection middleware for Vercel serverless environment
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      console.error('Serverless MongoDB connection error:', err.message);
    }
  }
  next();
});

export default app;
