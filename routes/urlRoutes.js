/**
 * URL Routes for AFFORDMED URL Shortener
 * Handles all URL shortening and statistics endpoints
 */

const express = require('express');
const router = express.Router();
const urlModel = require('../models/urlModel');
const { logger } = require('../middleware/logger');

// POST /shorturls - Create a new short URL
router.post('/shorturls', (req, res) => {
    try {
        const { url, validity = 30, shortcode } = req.body;

        logger.info('Create short URL request received', {
            url,
            validity,
            shortcode,
            ip: req.ip,
            userAgent: req.get('User-Agent')
        });

        // Validate required fields
        if (!url) {
            logger.warn('Missing URL in request', { body: req.body });
            return res.status(400).json({
                error: 'URL is required',
                message: 'Please provide a valid URL to shorten'
            });
        }

        // Validate URL format
        try {
            new URL(url);
        } catch (error) {
            logger.warn('Invalid URL format provided', { url, error: error.message });
            return res.status(400).json({
                error: 'Invalid URL format',
                message: 'Please provide a valid URL'
            });
        }

        // Validate validity parameter
        if (validity && (typeof validity !== 'number' || validity <= 0)) {
            logger.warn('Invalid validity parameter', { validity });
            return res.status(400).json({
                error: 'Invalid validity period',
                message: 'Validity must be a positive number representing minutes'
            });
        }

        // Create short URL
        const result = urlModel.createShortURL(url, validity, shortcode);

        logger.info('Short URL created successfully', {
            shortcode: result.shortLink.split('/').pop(),
            originalUrl: url,
            expiry: result.expiry
        });

        res.status(201).json(result);

    } catch (error) {
        logger.error('Error creating short URL', {
            error: error.message,
            body: req.body,
            stack: error.stack
        });

        if (error.message.includes('already exists')) {
            return res.status(409).json({
                error: 'Shortcode conflict',
                message: error.message
            });
        }

        if (error.message.includes('Invalid shortcode')) {
            return res.status(400).json({
                error: 'Invalid shortcode',
                message: error.message
            });
        }

        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to create short URL'
        });
    }
});

// GET /shorturls/:shortcode - Get statistics for a short URL
router.get('/shorturls/:shortcode', (req, res) => {
    try {
        const { shortcode } = req.params;

        logger.info('Get URL stats request received', {
            shortcode,
            ip: req.ip
        });

        const stats = urlModel.getURLStats(shortcode);

        if (!stats) {
            logger.warn('Shortcode not found for stats', { shortcode });
            return res.status(404).json({
                error: 'Shortcode not found',
                message: 'The requested shortcode does not exist or has expired'
            });
        }

        logger.info('URL stats retrieved successfully', {
            shortcode,
            clickCount: stats.clickCount
        });

        res.json(stats);

    } catch (error) {
        logger.error('Error retrieving URL stats', {
            shortcode: req.params.shortcode,
            error: error.message,
            stack: error.stack
        });

        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve URL statistics'
        });
    }
});

// GET /shorturls - Get all URLs (for frontend statistics page)
router.get('/shorturls', (req, res) => {
    try {
        logger.info('Get all URLs request received', {
            ip: req.ip
        });

        const allUrls = urlModel.getAllURLs().map((u) => ({
            ...u,
            shortLink: `${process.env.BASE_URL || 'http://localhost:3001'}/${u.shortcode}`,
            clicks: (urlModel.clicks && urlModel.clicks.get(u.shortcode)) || []
        }));

        logger.info('All URLs retrieved successfully', {
            count: allUrls.length
        });

        res.json({ urls: allUrls, count: allUrls.length });

    } catch (error) {
        logger.error('Error retrieving all URLs', {
            error: error.message,
            stack: error.stack
        });

        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve URLs'
        });
    }
});

module.exports = router;
