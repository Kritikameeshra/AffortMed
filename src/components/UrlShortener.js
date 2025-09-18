/**
 * URL Shortener Component for AFFORDMED URL Shortener
 * Allows users to shorten up to 5 URLs concurrently
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Grid,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Divider,
  Paper
} from '@mui/material';
import {
  Add as AddIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Link as LinkIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { urlService } from '../services/api';
import { validateUrlForm, formatDate, getTimeRemaining } from '../utils/validation';

const UrlShortener = () => {
  const [urls, setUrls] = useState([
    { id: 1, url: '', validity: '', shortcode: '', result: null, loading: false, error: null }
  ]);
  const [globalError, setGlobalError] = useState('');

  // Add new URL form
  const addUrlForm = () => {
    if (urls.length < 5) {
      const newId = Math.max(...urls.map(u => u.id)) + 1;
      setUrls([...urls, {
        id: newId,
        url: '',
        validity: '',
        shortcode: '',
        result: null,
        loading: false,
        error: null
      }]);
    }
  };

  // Remove URL form
  const removeUrlForm = (id) => {
    if (urls.length > 1) {
      setUrls(urls.filter(u => u.id !== id));
    }
  };

  // Update URL form data
  const updateUrlForm = (id, field, value) => {
    setUrls(urls.map(u => 
      u.id === id 
        ? { ...u, [field]: value, error: null }
        : u
    ));
  };

  // Copy to clipboard
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      console.log('Copied to clipboard:', text);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Shorten single URL
  const shortenUrl = async (urlData) => {
    const validation = validateUrlForm(urlData);
    if (!validation.isValid) {
      return { error: Object.values(validation.errors)[0] };
    }

    try {
      const result = await urlService.createShortUrl({
        url: urlData.url,
        validity: urlData.validity ? parseInt(urlData.validity) : undefined,
        shortcode: urlData.shortcode || undefined
      });
      return { result };
    } catch (error) {
      return { error: error.message };
    }
  };

  // Shorten all URLs
  const shortenAllUrls = async () => {
    setGlobalError('');
    
    // Update all forms to loading state
    setUrls(urls.map(u => ({ ...u, loading: true, error: null, result: null })));

    // Process each URL
    for (let i = 0; i < urls.length; i++) {
      const urlData = urls[i];
      
      // Skip empty URLs
      if (!urlData.url.trim()) {
        setUrls(prev => prev.map((u, index) => 
          index === i 
            ? { ...u, loading: false, error: 'URL is required' }
            : u
        ));
        continue;
      }

      const result = await shortenUrl(urlData);
      
      setUrls(prev => prev.map((u, index) => 
        index === i 
          ? { 
              ...u, 
              loading: false, 
              result: result.result, 
              error: result.error 
            }
          : u
      ));
    }
  };

  // Shorten single URL
  const handleShortenSingle = async (id) => {
    const urlData = urls.find(u => u.id === id);
    if (!urlData) return;

    setUrls(urls.map(u => 
      u.id === id 
        ? { ...u, loading: true, error: null }
        : u
    ));

    const result = await shortenUrl(urlData);
    
    setUrls(urls.map(u => 
      u.id === id 
        ? { 
            ...u, 
            loading: false, 
            result: result.result, 
            error: result.error 
          }
        : u
    ));
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        <LinkIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        AFFORDMED URL Shortener
      </Typography>

      {globalError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {globalError}
        </Alert>
      )}

      <Card elevation={3}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Shorten URLs ({urls.length}/5)
            </Typography>
            <Box>
              <Button
                variant="contained"
                color="primary"
                onClick={shortenAllUrls}
                disabled={urls.every(u => !u.url.trim())}
                sx={{ mr: 2 }}
              >
                Shorten All
              </Button>
              {urls.length < 5 && (
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addUrlForm}
                >
                  Add URL
                </Button>
              )}
            </Box>
          </Box>

          <Grid container spacing={3}>
            {urls.map((urlData, index) => (
              <Grid item xs={12} key={urlData.id}>
                <Paper elevation={1} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1" color="primary">
                      URL #{index + 1}
                    </Typography>
                    {urls.length > 1 && (
                      <IconButton
                        color="error"
                        onClick={() => removeUrlForm(urlData.id)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Original URL *"
                        value={urlData.url}
                        onChange={(e) => updateUrlForm(urlData.id, 'url', e.target.value)}
                        error={!!urlData.error && urlData.error.includes('URL')}
                        helperText={urlData.error && urlData.error.includes('URL') ? urlData.error : 'Enter the URL you want to shorten'}
                        placeholder="https://example.com/very-long-url"
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Validity (minutes)"
                        type="number"
                        value={urlData.validity}
                        onChange={(e) => updateUrlForm(urlData.id, 'validity', e.target.value)}
                        error={!!urlData.error && urlData.error.includes('Validity')}
                        helperText={urlData.error && urlData.error.includes('Validity') ? urlData.error : 'Default: 30 minutes'}
                        inputProps={{ min: 1 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Custom Shortcode"
                        value={urlData.shortcode}
                        onChange={(e) => updateUrlForm(urlData.id, 'shortcode', e.target.value)}
                        error={!!urlData.error && urlData.error.includes('Shortcode')}
                        helperText={urlData.error && urlData.error.includes('Shortcode') ? urlData.error : 'Optional custom code'}
                        placeholder="mycode123"
                      />
                    </Grid>
                  </Grid>

                  {urlData.error && !urlData.error.includes('URL') && !urlData.error.includes('Validity') && !urlData.error.includes('Shortcode') && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {urlData.error}
                    </Alert>
                  )}

                  {urlData.result && (
                    <Box sx={{ mt: 3 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle2" gutterBottom>
                        Shortened URL Created:
                      </Typography>
                      <Paper elevation={1} sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box>
                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                              {urlData.result.shortLink}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                              <ScheduleIcon sx={{ mr: 1, fontSize: 16 }} />
                              <Typography variant="body2">
                                Expires: {formatDate(urlData.result.expiry)}
                              </Typography>
                            </Box>
                          </Box>
                          <Tooltip title="Copy to clipboard">
                            <IconButton
                              onClick={() => copyToClipboard(urlData.result.shortLink)}
                              sx={{ color: 'inherit' }}
                            >
                              <CopyIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Paper>
                    </Box>
                  )}

                  <Box sx={{ mt: 2, textAlign: 'right' }}>
                    <Button
                      variant="outlined"
                      onClick={() => handleShortenSingle(urlData.id)}
                      disabled={!urlData.url.trim() || urlData.loading}
                      loading={urlData.loading}
                    >
                      {urlData.loading ? 'Shortening...' : 'Shorten This URL'}
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UrlShortener;
