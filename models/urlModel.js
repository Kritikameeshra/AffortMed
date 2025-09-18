/**
 * URL Data Model and Storage
 * In-memory storage for URL shortener data
 */

const { v4: uuidv4 } = require('uuid');
const { logger } = require('../middleware/logger');

class URLModel {
    constructor() {
        // In-memory storage
        this.urls = new Map(); // shortcode -> URL data
        this.clicks = new Map(); // shortcode -> array of click data
        this.logger = logger;
        
        this.logger.info('URL Model initialized', { 
            storageType: 'in-memory',
            timestamp: new Date().toISOString()
        });
    }

    generateShortcode() {
        // Generate a 6-character alphanumeric shortcode
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        this.logger.debug('Generated shortcode', { shortcode: result });
        return result;
    }

    isValidShortcode(shortcode) {
        // Check if shortcode is alphanumeric and reasonable length
        const isValid = /^[a-zA-Z0-9]{1,20}$/.test(shortcode);
        this.logger.debug('Shortcode validation', { shortcode, isValid });
        return isValid;
    }

    isShortcodeUnique(shortcode) {
        const isUnique = !this.urls.has(shortcode);
        this.logger.debug('Shortcode uniqueness check', { shortcode, isUnique });
        return isUnique;
    }

    createShortURL(originalUrl, validity = 30, customShortcode = null) {
        try {
            // Validate URL format
            new URL(originalUrl);
            
            let shortcode = customShortcode;
            
            // If custom shortcode provided, validate it
            if (shortcode) {
                if (!this.isValidShortcode(shortcode)) {
                    this.logger.warn('Invalid custom shortcode provided', { shortcode });
                    throw new Error('Invalid shortcode format. Must be alphanumeric and 1-20 characters.');
                }
                
                if (!this.isShortcodeUnique(shortcode)) {
                    this.logger.warn('Custom shortcode already exists', { shortcode });
                    throw new Error('Shortcode already exists. Please choose a different one.');
                }
            } else {
                // Generate unique shortcode
                do {
                    shortcode = this.generateShortcode();
                } while (!this.isShortcodeUnique(shortcode));
            }

            const now = new Date();
            const expiry = new Date(now.getTime() + validity * 60000); // validity in minutes

            const urlData = {
                id: uuidv4(),
                originalUrl,
                shortcode,
                createdAt: now.toISOString(),
                expiry: expiry.toISOString(),
                validity: validity,
                clickCount: 0
            };

            this.urls.set(shortcode, urlData);
            this.clicks.set(shortcode, []);

            this.logger.info('Short URL created successfully', {
                shortcode,
                originalUrl,
                expiry: urlData.expiry,
                validity
            });

            return {
                shortLink: `${process.env.BASE_URL || 'http://localhost:3001'}/${shortcode}`,
                expiry: urlData.expiry
            };

        } catch (error) {
            this.logger.error('Failed to create short URL', {
                originalUrl,
                validity,
                customShortcode,
                error: error.message
            });
            throw error;
        }
    }

    getOriginalURL(shortcode) {
        const urlData = this.urls.get(shortcode);
        
        if (!urlData) {
            this.logger.warn('Shortcode not found', { shortcode });
            return null;
        }

        // Check if URL has expired
        const now = new Date();
        const expiry = new Date(urlData.expiry);
        
        if (now > expiry) {
            this.logger.warn('Short URL has expired', { 
                shortcode, 
                expiry: urlData.expiry,
                currentTime: now.toISOString()
            });
            return null;
        }

        this.logger.info('Original URL retrieved', { 
            shortcode, 
            originalUrl: urlData.originalUrl 
        });

        return urlData.originalUrl;
    }

    recordClick(shortcode, referrer = null, userAgent = null) {
        const urlData = this.urls.get(shortcode);
        
        if (!urlData) {
            this.logger.warn('Attempted to record click for non-existent shortcode', { shortcode });
            return false;
        }

        // Check if URL has expired
        const now = new Date();
        const expiry = new Date(urlData.expiry);
        
        if (now > expiry) {
            this.logger.warn('Attempted to record click for expired URL', { 
                shortcode, 
                expiry: urlData.expiry 
            });
            return false;
        }

        // Increment click count
        urlData.clickCount++;
        this.urls.set(shortcode, urlData);

        // Record click data
        const clickData = {
            timestamp: now.toISOString(),
            referrer: referrer || 'Direct',
            userAgent: userAgent || 'Unknown',
            ip: 'Unknown', // In a real app, this would come from req.ip
            location: 'Unknown' // In a real app, this would be determined by IP geolocation
        };

        const clicks = this.clicks.get(shortcode) || [];
        clicks.push(clickData);
        this.clicks.set(shortcode, clicks);

        this.logger.info('Click recorded', {
            shortcode,
            clickCount: urlData.clickCount,
            clickData
        });

        return true;
    }

    getURLStats(shortcode) {
        const urlData = this.urls.get(shortcode);
        
        if (!urlData) {
            this.logger.warn('Attempted to get stats for non-existent shortcode', { shortcode });
            return null;
        }

        const clicks = this.clicks.get(shortcode) || [];

        const stats = {
            shortcode,
            originalUrl: urlData.originalUrl,
            shortLink: `${process.env.BASE_URL || 'http://localhost:3001'}/${shortcode}`,
            createdAt: urlData.createdAt,
            expiry: urlData.expiry,
            clickCount: urlData.clickCount,
            clicks: clicks
        };

        this.logger.info('URL stats retrieved', {
            shortcode,
            clickCount: urlData.clickCount,
            totalClicks: clicks.length
        });

        return stats;
    }

    getAllURLs() {
        const allUrls = Array.from(this.urls.values());
        this.logger.info('All URLs retrieved', { count: allUrls.length });
        return allUrls;
    }

    cleanupExpiredURLs() {
        const now = new Date();
        let cleanedCount = 0;

        for (const [shortcode, urlData] of this.urls.entries()) {
            const expiry = new Date(urlData.expiry);
            if (now > expiry) {
                this.urls.delete(shortcode);
                this.clicks.delete(shortcode);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            this.logger.info('Expired URLs cleaned up', { cleanedCount });
        }

        return cleanedCount;
    }
}

// Create singleton instance
const urlModel = new URLModel();

// Cleanup expired URLs every 5 minutes
setInterval(() => {
    urlModel.cleanupExpiredURLs();
}, 5 * 60 * 1000);

module.exports = urlModel;
