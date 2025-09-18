/**
 * Navigation Component for AFFORDMED URL Shortener
 * Provides navigation between URL Shortener and Statistics pages
 */

import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container
} from '@mui/material';
import {
  Link as LinkIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';

const Navigation = ({ currentPage, onPageChange }) => {
  return (
    <AppBar position="static" elevation={2}>
      <Container maxWidth="lg">
        <Toolbar>
          <LinkIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AFFORDMED URL Shortener
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              onClick={() => onPageChange('shortener')}
              variant={currentPage === 'shortener' ? 'outlined' : 'text'}
              startIcon={<LinkIcon />}
            >
              URL Shortener
            </Button>
            <Button
              color="inherit"
              onClick={() => onPageChange('statistics')}
              variant={currentPage === 'statistics' ? 'outlined' : 'text'}
              startIcon={<TrendingUpIcon />}
            >
              Statistics
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navigation;
