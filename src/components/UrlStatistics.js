/**
 * URL Statistics Component for AFFORDMED URL Shortener
 * Displays statistics for all shortened URLs
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider,
  Grid
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ContentCopy as CopyIcon,
  Link as LinkIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  AccessTime as AccessTimeIcon,
  LocationOn as LocationIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { urlService } from '../services/api';
import { formatDate, getTimeRemaining, isExpired } from '../utils/validation';

const UrlStatistics = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all URLs
  const fetchUrls = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await urlService.getAllUrls();
      setUrls(response.urls || []);
      console.log('Fetched URLs:', response.urls);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching URLs:', err);
    } finally {
      setLoading(false);
    }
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

  // Load URLs on component mount
  useEffect(() => {
    fetchUrls();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ ml: 2 }}>
          Loading URL statistics...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Alert 
          severity="error" 
          action={
            <IconButton color="inherit" size="small" onClick={fetchUrls}>
              <RefreshIcon />
            </IconButton>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          <TrendingUpIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
          URL Statistics
        </Typography>
        <IconButton onClick={fetchUrls} color="primary">
          <RefreshIcon />
        </IconButton>
      </Box>

      {urls.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <LinkIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No URLs found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create some shortened URLs to see their statistics here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {urls.map((urlData) => (
            <Grid item xs={12} key={urlData.id}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {urlData.shortcode}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Original: {urlData.originalUrl}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Chip
                          icon={<ScheduleIcon />}
                          label={isExpired(urlData.expiry) ? 'Expired' : getTimeRemaining(urlData.expiry)}
                          color={isExpired(urlData.expiry) ? 'error' : 'success'}
                          size="small"
                        />
                        <Chip
                          icon={<TrendingUpIcon />}
                          label={`${urlData.clickCount} clicks`}
                          color="primary"
                          size="small"
                        />
                      </Box>
                    </Box>
                    <Tooltip title="Copy short URL">
                      <IconButton
                        onClick={() => copyToClipboard(urlData.shortLink || `${window.location.origin}/${urlData.shortcode}`)}
                        color="primary"
                      >
                        <CopyIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Created:</strong> {formatDate(urlData.createdAt)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Expires:</strong> {formatDate(urlData.expiry)}
                      </Typography>
                    </Grid>
                  </Grid>

                  {urlData.clickCount > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle2">
                          Click Details ({urlData.clickCount} clicks)
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <TableContainer component={Paper} variant="outlined">
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Timestamp</TableCell>
                                <TableCell>Source</TableCell>
                                <TableCell>User Agent</TableCell>
                                <TableCell>Location</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {urlData.clicks && urlData.clicks.length > 0 ? (
                                urlData.clicks.map((click, index) => (
                                  <TableRow key={index}>
                                    <TableCell>
                                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <AccessTimeIcon sx={{ mr: 1, fontSize: 16 }} />
                                        {formatDate(click.timestamp)}
                                      </Box>
                                    </TableCell>
                                    <TableCell>
                                      <Chip
                                        label={click.referrer || 'Direct'}
                                        size="small"
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {click.userAgent || 'Unknown'}
                                      </Typography>
                                    </TableCell>
                                    <TableCell>
                                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <LocationIcon sx={{ mr: 1, fontSize: 16 }} />
                                        {click.location || 'Unknown'}
                                      </Box>
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={4} align="center">
                                    <Typography variant="body2" color="text.secondary">
                                      No click data available
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </AccordionDetails>
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Total URLs: {urls.length} | Total Clicks: {urls.reduce((sum, url) => sum + url.clickCount, 0)}
        </Typography>
      </Box>
    </Box>
  );
};

export default UrlStatistics;
