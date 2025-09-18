/**
 * Application Footer
 * Displays developer signature across the app
 */

import React from 'react';
import { Box, Container, Typography, Link } from '@mui/material';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <Box component="footer" sx={{ bgcolor: 'grey.100', borderTop: 1, borderColor: 'divider', mt: 4 }}>
      <Container maxWidth="lg" sx={{ py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          © {year} AFFORDMED URL Shortener
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Developed by <strong>Kritika Kumari Mishra</strong>
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;


