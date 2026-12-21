import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB, getDBMode, getDBStatus } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import User from './models/User.js';
import Part from './models/Part.js';
import Supplier from './models/Supplier.js';
import RepairJob from './models/RepairJob.js';
import PurchaseRequest from './models/PurchaseRequest.js';
import StockMovement from './models/StockMovement.js';
import { seedDatabase } from './seed/seeder.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import partsRoutes from './routes/partsRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import repairJobsRoutes from './routes/repairJobsRoutes.js';
import purchaseRequestsRoutes from './routes/purchaseRequestsRoutes.js';
import suppliersRoutes from './routes/suppliersRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportsRoutes from './routes/reportsRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../../frontend/dist');

const app = express();
const PORT = process.env.PORT || 5001;
const STARTED_AT = Date.now();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/parts', partsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/repair-jobs', repairJobsRoutes);
app.use('/api/purchase-requests', purchaseRequestsRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);

// Health check endpoint (used by cloud uptime monitors and Render/Railway health checks)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    system: 'WorkshopParts Management API',
    version: '1.0.0',
    database: getDBStatus(),
    dbMode: getDBMode(),
    uptimeSeconds: Math.floor((Date.now() - STARTED_AT) / 1000),
    timestamp: new Date().toISOString(),
  });
});

// Public live system summary for portfolio architecture inspector
app.get('/api/system/info', async (req, res, next) => {
  try {
    const [parts, suppliers, repairJobs, purchaseRequests, stockMovements, users] = await Promise.all([
      Part.countDocuments({ isActive: true }),
      Supplier.countDocuments({ isActive: true }),
      RepairJob.countDocuments(),
      PurchaseRequest.countDocuments(),
      StockMovement.countDocuments(),
      User.countDocuments({ isActive: true }),
    ]);

    res.status(200).json({
      success: true,
      service: 'WorkshopParts API',
      version: '1.0.0',
      runtime: `Node.js ${process.version}`,
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: getDBStatus(),
        mode: getDBMode(),
      },
      uptimeSeconds: Math.floor((Date.now() - STARTED_AT) / 1000),
      counts: {
        parts,
        suppliers,
        repairJobs,
        purchaseRequests,
        stockMovements,
        users,
      },
      endpoints: [
        { method: 'POST', path: '/api/auth/login', role: 'Public' },
        { method: 'GET', path: '/api/dashboard/stats', role: 'Authenticated' },
        { method: 'GET', path: '/api/parts', role: 'Authenticated' },
        { method: 'GET', path: '/api/inventory/movements', role: 'Authenticated' },
        { method: 'POST', path: '/api/repair-jobs', role: 'Admin / Manager' },
        { method: 'POST', path: '/api/purchase-requests/:id/receive', role: 'Admin / Manager' },
        { method: 'GET', path: '/api/suppliers', role: 'Authenticated' },
        { method: 'GET', path: '/api/reports/valuation', role: 'Admin / Manager' },
      ],
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// Demo reset/re-seed endpoint
app.post('/api/seed/reset', async (req, res, next) => {
  try {
    await seedDatabase();
    res.status(200).json({ success: true, message: 'Database reset and seeded with fresh demo data' });
  } catch (error) {
    next(error);
  }
});

// Serve frontend static build if dist exists
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({
      status: 'running',
      message: 'WorkshopParts API is live. Build frontend/dist to serve the web UI.',
      health: '/api/health',
    });
  });
}

// Central error handler
app.use(errorHandler);

// Start server bound to 0.0.0.0 for cloud/container hosting compatibility
const startServer = async () => {
  try {
    await connectDB();

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Bootstrap] No existing users found. Auto-seeding initial demo data...');
      await seedDatabase();
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`=======================================================`);
      console.log(`WorkshopParts Backend API running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`System info:  http://localhost:${PORT}/api/system/info`);
      console.log(`Database mode: ${getDBMode()}`);
      console.log(`=======================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
