/**
 * Main App Component for AFFORDMED URL Shortener
 * Integrates all components and manages application state
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Typography } from '@mui/material';
import Navigation from './components/Navigation';
import UrlShortener from './components/UrlShortener';
import UrlStatistics from './components/UrlStatistics';
import Footer from './components/Footer';
import { urlService } from './services/api';

// Create Material UI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    success: {
      main: '#2e7d32',
    },
    error: {
      main: '#d32f2f',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
      },
    },
  },
});

function App() {
  const [currentPage, setCurrentPage] = useState('shortener');
  const [backendStatus, setBackendStatus] = useState('checking');

  // Check backend health on app start
  useEffect(() => {
    const checkBackendHealth = async () => {
      try {
        await urlService.checkHealth();
        setBackendStatus('connected');
        console.log('Backend service is healthy');
      } catch (error) {
        setBackendStatus('disconnected');
        console.error('Backend service is not available:', error);
      }
    };

    checkBackendHealth();
  }, []);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    console.log('Page changed to:', page);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'shortener':
        return <UrlShortener />;
      case 'statistics':
        return <UrlStatistics />;
      default:
        return <UrlShortener />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
        <Navigation 
          currentPage={currentPage} 
          onPageChange={handlePageChange}
        />
        
        <Box sx={{ 
          minHeight: 'calc(100vh - 64px)',
          bgcolor: 'grey.50',
          pt: backendStatus === 'disconnected' ? 2 : 0
        }}>
          {backendStatus === 'disconnected' && (
            <Box sx={{ 
              bgcolor: 'error.main', 
              color: 'white', 
              p: 2, 
              textAlign: 'center',
              position: 'sticky',
              top: 0,
              zIndex: 1000
            }}>
              <Typography variant="body2">
                ⚠️ Backend service is not available. Please ensure the backend server is running on port 3001.
              </Typography>
            </Box>
          )}
          
          {renderCurrentPage()}
        </Box>
        <Footer />
      </Box>
    </ThemeProvider>
  );
}

export default App;