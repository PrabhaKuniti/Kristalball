import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          AssetManager
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mr: 3 }}>
          <Button 
            color={location.pathname === '/' ? "secondary" : "inherit"} 
            onClick={() => navigate('/')}
          >
            Dashboard
          </Button>
          {(user?.role === 'Admin' || user?.role === 'Base Commander' || user?.role === 'Logistics Officer') && (
            <>
              <Button color={location.pathname === '/purchases' ? "secondary" : "inherit"} onClick={() => navigate('/purchases')}>
                Purchases
              </Button>
              <Button color={location.pathname === '/transfers' ? "secondary" : "inherit"} onClick={() => navigate('/transfers')}>
                Transfers
              </Button>
            </>
          )}
          {(user?.role === 'Admin' || user?.role === 'Base Commander') && (
            <Button color={location.pathname === '/assignments' ? "secondary" : "inherit"} onClick={() => navigate('/assignments')}>
              Assignments
            </Button>
          )}
        </Box>
        <Typography variant="body2" sx={{ mr: 2, fontStyle: 'italic' }}>
          {user?.username} ({user?.role})
        </Typography>
        <Button color="error" variant="contained" onClick={onLogout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
