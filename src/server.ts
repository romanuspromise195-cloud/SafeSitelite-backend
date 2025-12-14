// server.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import AppController from './controller/controller';
import { createRoutes } from './routes/routes';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());




// Health check endpoint
app.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'Server is running',
    message: 'Broadcast Notification Service',
    version: '1.0.0'
  });
});

const appController = new AppController();

app.use('/api', createRoutes(appController));


// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);

  // Background function to keep server active (runs every 5 minutes)
  const keepAliveInterval = setInterval(() => {
    const options = {
      hostname: 'https://safesite-backend-tk1d.onrender.com/api',
      port: PORT,
      path: '/',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      console.log(`✅ Keep-alive ping successful - Status: ${res.statusCode}`);
    });

    req.on('error', (error) => {
      console.error(`❌ Keep-alive ping failed: ${error.message}`);
    });

    req.on('timeout', () => {
      req.destroy();
      console.error('❌ Keep-alive ping timed out');
    });

    req.end();
  }, 5 * 60 * 1000); // 5 minutes in milliseconds

  // Clean up interval on process termination
  process.on('SIGTERM', () => {
    clearInterval(keepAliveInterval);
  });

  process.on('SIGINT', () => {
    clearInterval(keepAliveInterval);
  });
});