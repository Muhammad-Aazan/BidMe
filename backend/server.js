import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initSocketIO } from './sockets/socketManager.js';
import { startAuctionScheduler, stopAuctionScheduler } from './services/schedulerService.js';

const server = http.createServer(app);

// Initialize real-time Socket.IO bidding and messaging engine
const io = initSocketIO(server);

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start background auction scheduler (every 5 seconds)
    startAuctionScheduler(5000);

    const port = env.PORT || 5000;
    server.listen(port, () => {
      logger.info(`====================================================`);
      logger.info(` BidMe Marketplace Backend running in [${env.NODE_ENV}] mode`);
      logger.info(` Server listening on port: ${port}`);
      logger.info(` API Documentation: http://localhost:${port}/api-docs`);
      logger.info(` Socket.IO Engine: Initialized`);
      logger.info(`====================================================`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown handling
const shutdown = async (signal) => {
  logger.info(`Received ${signal}. Gracefully shutting down...`);
  stopAuctionScheduler();

  server.close(async () => {
    logger.info('HTTP server closed.');
    await disconnectDB();
    logger.info('Process terminated gracefully.');
    process.exit(0);
  });

  // Force close after 10 seconds if hanging
  setTimeout(() => {
    logger.error('Forced shutdown due to timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}\n${error.stack}`);
  process.exit(1);
});

// Run server only when executed directly (not when imported in tests)
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { server, app };
