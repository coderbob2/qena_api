const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const logger = require('./utils/logger');
const swaggerSpec = require('./config/swagger.config');
const authMiddleware = require('./middleware/auth.middleware');

// Load environment variables
dotenv.config();

// Import routes
const customerRoutes = require('./routes/customer.routes');
const loanRoutes = require('./routes/loan.routes');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5454;

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'api-key']
})); // Enable CORS

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();

  // Log request details
  logger.info('Incoming request:', {
    method: req.method,
    url: req.url,
    path: req.path,
    query: req.query,
    headers: {
      'content-type': req.headers['content-type'],
      'authorization': req.headers['authorization'] ? 'Bearer [TOKEN]' : 'None',
      'user-agent': req.headers['user-agent']
    },
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // Capture response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - start;
    logger.info('Response sent:', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    });
    return originalSend.call(this, data);
  };

  next();
});

// Add CORS headers to all responses
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, api-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(express.json()); // Parse JSON bodies
app.use(express.text()); // Parse text bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } })); // HTTP request logging

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check if the API service is running and responsive. This endpoint does not require authentication.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy and running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 message:
 *                   type: string
 *                   example: "Qena API Service is running"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 */
app.get('/api/health', (req, res) => {
  logger.info('Health check endpoint called', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    headers: req.headers
  });

  const healthStatus = {
    status: 'OK',
    message: 'Qena API Service is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV,
    apiBaseUrl: process.env.QENA_BASE_URL
  };

  logger.debug('Health check response:', healthStatus);
  res.status(200).json(healthStatus);
});

// Swagger Documentation - No authentication required for documentation
app.use('/api-docs', (req, res, next) => {
  logger.info('Swagger UI access:', {
    method: req.method,
    url: req.url,
    path: req.path,
    query: req.query
  });
  next();
}, swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Qena API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansions: 'list',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true
  }
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, api-key');
  res.send(swaggerSpec);
});

// Handle CORS preflight for api-docs
app.options('/api-docs', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, api-key');
  res.sendStatus(200);
});

app.options('/api-docs.json', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, api-key');
  res.sendStatus(200);
});

// Apply authentication middleware to all API routes
app.use('/api/customers', authMiddleware.authenticate.bind(authMiddleware), customerRoutes);
app.use('/api/loans', authMiddleware.authenticate.bind(authMiddleware), loanRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Qena Third Party API Service',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      health: '/api/health',
      customers: '/api/customers',
      loans: '/api/loans',
      swagger: '/api-docs',
      swaggerJson: '/api-docs.json'
    },
    authentication: {
      type: 'Bearer Token',
      header: 'Authorization',
      format: 'Bearer <your-api-token>'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV}`);
  logger.info(`API Base URL: ${process.env.QENA_BASE_URL}`);
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  console.log(`🔐 Authentication: Bearer Token Required`);
  console.log(`📖 Swagger JSON: http://localhost:${PORT}/api-docs.json`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

module.exports = app;