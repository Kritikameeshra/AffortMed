/**
 * Redirect Routes for AFFORDMED URL Shortener
 * Handles short URL redirections and click tracking
 */

const express = require('express');
const router = express.Router();
const urlModel = require('../models/urlModel');
const { logger } = require('../middleware/logger');

// GET /:shortcode - Redirect to original URL
router.get('/:shortcode', (req, res) => {
    try {
        const { shortcode } = req.params;

        logger.info('Redirect request received', {
            shortcode,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            referrer: req.get('Referer')
        });

        // Get original URL
        const originalUrl = urlModel.getOriginalURL(shortcode);

        if (!originalUrl) {
            logger.warn('Shortcode not found or expired', { shortcode });
            return res.status(404).json({
                error: 'Short URL not found',
                message: 'The requested short URL does not exist or has expired'
            });
        }

        // Record click
        const clickRecorded = urlModel.recordClick(
            shortcode,
            req.get('Referer'),
            req.get('User-Agent')
        );

        if (clickRecorded) {
            logger.info('Click recorded and redirecting', {
                shortcode,
                originalUrl,
                referrer: req.get('Referer')
            });
        } else {
            logger.warn('Failed to record click', { shortcode });
        }

        // Redirect to original URL
        res.redirect(302, originalUrl);

    } catch (error) {
        logger.error('Error during redirect', {
            shortcode: req.params.shortcode,
            error: error.message,
            stack: error.stack
        });

        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to redirect to original URL'
        });
    }
});

module.exports = router;
