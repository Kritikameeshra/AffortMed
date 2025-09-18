/**
 * AFFORDMED URL Shortener Microservice
 * Main application file with Express server setup
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

// Import custom logging middleware
const { logger, loggingMiddleware } = require('./middleware/logger');

// Import routes
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// Developer signature header for all responses
app.use((req, res, next) => {
    res.setHeader('X-Developed-By', 'Kritika Kumari Mishra');
    next();
});

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom logging middleware (MANDATORY as per requirements)
app.use(loggingMiddleware);

// Health check endpoint
app.get('/health', (req, res) => {
    logger.info('Health check requested', { ip: req.ip });
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'AFFORDMED URL Shortener',
        version: '1.0.0',
        developedBy: 'Kritika Kumari Mishra'
    });
});

// API routes
app.use('/api', urlRoutes);
app.use('/', redirectRoutes);

// 404 handler
app.use((req, res) => {
    logger.warn('404 - Route not found', {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip
    });
    
    res.status(404).json({
        error: 'Route not found',
        message: 'The requested endpoint does not exist',
        availableEndpoints: [
            'GET /health',
            'POST /api/shorturls',
            'GET /api/shorturls/:shortcode',
            'GET /api/shorturls',
            'GET /:shortcode (for redirection)'
        ]
    });
});

// Global error handler
app.use((error, req, res, next) => {
    logger.error('Unhandled error occurred', {
        error: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        ip: req.ip
    });

    res.status(500).json({
        error: 'Internal server error',
        message: 'An unexpected error occurred',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    logger.info('AFFORDMED URL Shortener server started', {
        port: PORT,
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
    });
    
    // Log available endpoints
    logger.info('Available endpoints', {
        endpoints: [
            'GET /health - Health check',
            'POST /api/shorturls - Create short URL',
            'GET /api/shorturls/:shortcode - Get URL statistics',
            'GET /api/shorturls - Get all URLs',
            'GET /:shortcode - Redirect to original URL'
        ]
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    process.exit(0);
});

module.exports = app;
