import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper } from '@mui/material';
import api from '../api';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { username, password });
      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Paper elevation={10} sx={{ p: 4, width: '400px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h4" textAlign="center" fontWeight="bold">Military Assets</Typography>
        {error && <Typography color="error" textAlign="center">{error}</Typography>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <TextField 
            label="Username" 
            variant="outlined" 
            fullWidth 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
          <TextField 
            label="Password" 
            type="password" 
            variant="outlined" 
            fullWidth 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          <Button variant="contained" color="primary" type="submit" size="large">
            Login
          </Button>
        </form>
        <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="textSecondary">
              <b>Test Accounts:</b> <br/>
              Admin: admin / admin123 <br/>
              Commander: commander_a / commander123<br/>
              Logistics: logistics_a / logistics123
            </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
