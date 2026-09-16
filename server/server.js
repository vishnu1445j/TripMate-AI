import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, getDBStatus } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import researchRoutes from './routes/researchRoutes.js';
import { requireDB } from './middleware/dbCheck.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = getDBStatus();

  res.json({
    status: 'ok',
    app: 'TripMate AI Backend',
    version: '1.0.0',
    database: dbStatus,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', requireDB, authRoutes);
app.use('/api/trips', requireDB, tripRoutes);
app.use('/api/expenses', requireDB, expenseRoutes);
app.use('/api/research', requireDB, researchRoutes);

// Root fallback
app.get('/', (req, res) => {
  res.send('TripMate AI MongoDB API Server is running. Visit /api/health for system status.');
});

// Global 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`[TripMate Server] Server running on http://localhost:${PORT}`);
  console.log(`[TripMate Server] Health check available at http://localhost:${PORT}/api/health`);
});
