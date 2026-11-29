import app from '../backend/app.js';
import { connectDB } from '../backend/config/db.js';
import mongoose from 'mongoose';

let isConnecting = false;

// Non-blocking lazy database connection middleware for Vercel serverless environment
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    if (!isConnecting) {
      isConnecting = true;
      connectDB()
        .then(() => {
          isConnecting = false;
        })
        .catch((err) => {
          console.error('Serverless MongoDB connection error:', err.message);
          isConnecting = false;
        });
    }

    // Give connection up to 2 seconds on cold-start
    if (mongoose.connection.readyState !== 1) {
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 2000);
        const check = setInterval(() => {
          if (mongoose.connection.readyState === 1) {
            clearTimeout(timeout);
            clearInterval(check);
            resolve();
          }
        }, 100);
      });
    }
  }
  next();
});

export default app;
