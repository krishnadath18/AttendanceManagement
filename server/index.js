require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Route imports
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const facultyUploadRoutes = require('./routes/facultyUpload');
const studentRoutes = require('./routes/Student');
const AttendanceRoutes = require('./routes/AttendanceRoutes');

const app = express();

// ===========================================
// Security Middleware
// ===========================================

// Helmet for security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting - 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to auth routes (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // 20 login attempts per 15 minutes
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  }
});

app.use('/api/', limiter);
app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);

// Request logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ===========================================
// MongoDB Connection with Connection Pooling
// ===========================================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college';

mongoose.connect(MONGODB_URI, {
  // Connection pooling for 100+ concurrent users
  maxPoolSize: 50,
  minPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
  .then(() => {
    console.log("✅ Connected to MongoDB with connection pooling");
    // Start the server only after successful DB connection
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// ===========================================
// API Routes (15+ RESTful Endpoints)
// ===========================================

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Auth routes (5 endpoints)
// POST /auth/register, POST /auth/login, POST /auth/refresh, POST /auth/logout, GET /auth/profile
app.use('/auth', authRoutes);

// Admin routes (6 endpoints)
// GET /admin/dashboard, GET /admin/students, PUT /admin/students/:id, 
// DELETE /admin/students/:id, GET /admin/attendance/report, GET /admin/faculty
app.use('/admin', adminRoutes);

// Faculty routes (3 endpoints)
// POST /faculty/login-upload, GET /faculty/students, POST /faculty/attendance/mark
app.use('/faculty', facultyUploadRoutes);

// Student routes (2 endpoints)
// GET /student/:rollNumber, GET /student/:rollNumber/history
app.use('/student', studentRoutes);

// Legacy attendance routes (1 endpoint)
// POST /AttendanceRoutes/upload
app.use('/AttendanceRoutes', AttendanceRoutes);

// ===========================================
// Error Handling
// ===========================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 5MB.'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

module.exports = app;
